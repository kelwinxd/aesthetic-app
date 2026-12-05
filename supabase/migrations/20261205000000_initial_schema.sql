-- =============================================================================
-- Aesthetic Finder — schema inicial do MVP
-- Tabelas: profiles, consents, aesthetics, analyses, wardrobe_items, outfits,
--          affiliate_clicks. Eventos e feed entram na v1.1.
--
-- Regras gerais:
--   * RLS ligado em todas as tabelas; cada usuário só enxerga as próprias linhas.
--   * O que a IA produz (analyses, outfits) e o plano do usuário só são gravados
--     pelas Edge Functions com a service role, que ignora RLS. O app não consegue
--     forjar resultado nem se dar premium.
--   * Os limites do plano grátis espelham FREE_LIMITS de @aesthetic/core.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Utilitários
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles: 1:1 com auth.users, criado automaticamente no cadastro
-- -----------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  birth_date date,
  city text check (char_length(city) <= 120),
  plan text not null default 'free' check (plan in ('free', 'premium')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.profiles.birth_date is
  'Preenchida no onboarding. Precisa indicar 18+ (trigger enforce_adult_birth_date).';
comment on column public.profiles.plan is
  'Só a service role altera (webhook do RevenueCat). O app não tem permissão de UPDATE nesta coluna.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 18+ (decisão do plan.md). Trigger em vez de CHECK porque depende da data atual.
create or replace function public.enforce_adult_birth_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.birth_date is not null and new.birth_date > (current_date - interval '18 years')::date then
    raise exception 'É preciso ter 18 anos ou mais para usar o app.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger profiles_enforce_adult
  before insert or update of birth_date on public.profiles
  for each row execute function public.enforce_adult_birth_date();

-- Cria o perfil quando alguém se cadastra pelo Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

create policy "profiles: ler o próprio"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: atualizar o próprio"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Insert vem do trigger; delete vem da exclusão do usuário em auth.users (cascade).
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (display_name, birth_date, city) on public.profiles to authenticated;

-- -----------------------------------------------------------------------------
-- consents: histórico de consentimentos LGPD (só inserção, nunca edita)
-- -----------------------------------------------------------------------------

create table public.consents (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('photos', 'ai_processing', 'notifications', 'marketing')),
  granted boolean not null,
  -- Versão do texto do termo que a pessoa viu.
  terms_version text not null check (char_length(terms_version) between 1 and 40),
  created_at timestamptz not null default now()
);

create index consents_user_kind_idx on public.consents (user_id, kind, created_at desc);

alter table public.consents enable row level security;

create policy "consents: ler os próprios"
  on public.consents for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "consents: registrar os próprios"
  on public.consents for insert to authenticated
  with check ((select auth.uid()) = user_id);

revoke update, delete on public.consents from anon, authenticated;

-- Último estado de cada consentimento. security_invoker para respeitar a RLS de consents.
create view public.current_consents
with (security_invoker = true) as
select distinct on (user_id, kind)
  user_id, kind, granted, terms_version, created_at
from public.consents
order by user_id, kind, created_at desc, id desc;

create or replace function public.has_consent(p_user_id uuid, p_kind text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select c.granted
       from public.consents c
      where c.user_id = p_user_id and c.kind = p_kind
      order by c.created_at desc, c.id desc
      limit 1),
    false
  );
$$;

revoke execute on function public.has_consent(uuid, text) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- aesthetics: catálogo público (seed gerado de @aesthetic/core)
-- -----------------------------------------------------------------------------

create table public.aesthetics (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null,
  palette text[] not null,
  key_pieces text[] not null,
  style_references jsonb not null default '{}'::jsonb,
  keywords text[] not null default '{}',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger aesthetics_set_updated_at
  before update on public.aesthetics
  for each row execute function public.set_updated_at();

alter table public.aesthetics enable row level security;

-- Público (inclusive o teste na web sem login). Escrita só pela service role / seed.
create policy "aesthetics: leitura pública dos ativos"
  on public.aesthetics for select to anon, authenticated
  using (active);

revoke insert, update, delete on public.aesthetics from anon, authenticated;

-- -----------------------------------------------------------------------------
-- analyses: resultado do teste de aesthetic (gravado pela Edge Function)
-- -----------------------------------------------------------------------------

create table public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'done', 'failed')),
  -- Caminhos no bucket analysis-photos. Esvaziado quando as fotos são apagadas (retenção LGPD).
  photo_paths text[] not null default '{}',
  answers jsonb not null default '{}'::jsonb,
  -- Valida com analysisResultSchema de @aesthetic/core antes de gravar.
  result jsonb,
  primary_aesthetic text references public.aesthetics (slug),
  prompt_version text not null,
  model text not null,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint analyses_done_has_result check (status <> 'done' or result is not null)
);

create index analyses_user_created_idx on public.analyses (user_id, created_at desc);

create trigger analyses_set_updated_at
  before update on public.analyses
  for each row execute function public.set_updated_at();

alter table public.analyses enable row level security;

create policy "analyses: ler as próprias"
  on public.analyses for select to authenticated
  using ((select auth.uid()) = user_id);

-- Apagar o próprio resultado (direito de exclusão). Insert/update só pela Edge Function.
create policy "analyses: apagar as próprias"
  on public.analyses for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke insert, update on public.analyses from anon, authenticated;

-- Limite do plano grátis: conta análises que não falharam.
create or replace function public.enforce_analysis_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan text;
  v_count integer;
begin
  select plan into v_plan from public.profiles where id = new.user_id;
  if coalesce(v_plan, 'free') = 'free' then
    select count(*) into v_count
      from public.analyses
     where user_id = new.user_id and status <> 'failed';
    if v_count >= 1 then
      raise exception 'Limite do plano grátis: 1 análise. Assine o premium para fazer mais.'
        using errcode = 'P0001', hint = 'free_limit_analyses';
    end if;
  end if;
  return new;
end;
$$;

create trigger analyses_enforce_limit
  before insert on public.analyses
  for each row execute function public.enforce_analysis_limit();

-- -----------------------------------------------------------------------------
-- wardrobe_items: guarda-roupa digital
-- -----------------------------------------------------------------------------

create table public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'processing' check (status in ('processing', 'ready', 'failed')),
  -- Caminhos no bucket wardrobe.
  original_path text not null,
  cutout_path text,
  -- Valida com wardrobeItemAttributesSchema de @aesthetic/core.
  attributes jsonb,
  category text check (category in ('top', 'bottom', 'dress', 'outerwear', 'shoes', 'bag', 'accessory')),
  name text check (char_length(name) <= 120),
  price_cents integer check (price_cents >= 0),
  times_worn integer not null default 0 check (times_worn >= 0),
  last_worn_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index wardrobe_items_user_category_idx on public.wardrobe_items (user_id, category);

create trigger wardrobe_items_set_updated_at
  before update on public.wardrobe_items
  for each row execute function public.set_updated_at();

alter table public.wardrobe_items enable row level security;

create policy "wardrobe: ler as próprias peças"
  on public.wardrobe_items for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "wardrobe: adicionar peças"
  on public.wardrobe_items for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "wardrobe: editar as próprias peças"
  on public.wardrobe_items for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "wardrobe: apagar as próprias peças"
  on public.wardrobe_items for delete to authenticated
  using ((select auth.uid()) = user_id);

-- O app cria a peça (foto original) e edita dados manuais; recorte, atributos e status
-- vêm da Edge Function.
revoke insert, update on public.wardrobe_items from anon, authenticated;
grant insert (user_id, original_path, name, price_cents) on public.wardrobe_items to authenticated;
grant update (name, category, price_cents, times_worn, last_worn_on) on public.wardrobe_items to authenticated;

-- Limite do plano grátis: 30 peças.
create or replace function public.enforce_wardrobe_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan text;
  v_count integer;
begin
  select plan into v_plan from public.profiles where id = new.user_id;
  if coalesce(v_plan, 'free') = 'free' then
    -- Trava por usuário para dois inserts simultâneos não passarem do limite.
    perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
    select count(*) into v_count from public.wardrobe_items where user_id = new.user_id;
    if v_count >= 30 then
      raise exception 'Limite do plano grátis: 30 peças. Assine o premium para adicionar mais.'
        using errcode = 'P0001', hint = 'free_limit_wardrobe';
    end if;
  end if;
  return new;
end;
$$;

create trigger wardrobe_items_enforce_limit
  before insert on public.wardrobe_items
  for each row execute function public.enforce_wardrobe_limit();

-- -----------------------------------------------------------------------------
-- outfits: sugestões do outfit do dia (geradas pela Edge Function)
-- -----------------------------------------------------------------------------

create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  for_date date not null,
  -- Peças do guarda-roupa usadas no look (ids de wardrobe_items).
  item_ids uuid[] not null default '{}',
  -- Peças sugeridas para comprar (links de afiliado).
  suggested_products jsonb not null default '[]'::jsonb,
  -- Clima, ocasião, agenda usados na sugestão.
  context jsonb not null default '{}'::jsonb,
  rationale text,
  position smallint not null default 0,
  feedback text check (feedback in ('worn', 'disliked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index outfits_user_date_idx on public.outfits (user_id, for_date desc);

create trigger outfits_set_updated_at
  before update on public.outfits
  for each row execute function public.set_updated_at();

alter table public.outfits enable row level security;

create policy "outfits: ler os próprios"
  on public.outfits for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "outfits: dar feedback nos próprios"
  on public.outfits for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke insert, update, delete on public.outfits from anon, authenticated;
grant update (feedback) on public.outfits to authenticated;

-- -----------------------------------------------------------------------------
-- affiliate_clicks: rastreio de cliques em links de afiliado
-- -----------------------------------------------------------------------------

create table public.affiliate_clicks (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  network text not null check (network in ('amazon', 'awin', 'lomadee', 'rakuten', 'direct')),
  product_url text not null check (product_url ~ '^https://'),
  -- De onde veio o clique: outfit, analysis, event, feed.
  source text not null check (source in ('outfit', 'analysis', 'event', 'feed')),
  source_id uuid,
  created_at timestamptz not null default now()
);

create index affiliate_clicks_created_idx on public.affiliate_clicks (created_at desc);

alter table public.affiliate_clicks enable row level security;

-- Só registra; leitura fica para análise interna (service role).
create policy "affiliate_clicks: registrar os próprios"
  on public.affiliate_clicks for insert to authenticated
  with check ((select auth.uid()) = user_id);

revoke select, update, delete on public.affiliate_clicks from anon, authenticated;

-- -----------------------------------------------------------------------------
-- Storage: buckets privados, um diretório por usuário (<user_id>/arquivo)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('analysis-photos', 'analysis-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('wardrobe', 'wardrobe', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic'])
on conflict (id) do nothing;

create policy "storage: enviar para a própria pasta"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('analysis-photos', 'wardrobe')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "storage: ler a própria pasta"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('analysis-photos', 'wardrobe')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "storage: apagar da própria pasta"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('analysis-photos', 'wardrobe')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
