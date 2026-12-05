// Testa a migration + seed + RLS num Postgres 17 em WASM (PGlite), sem Docker.
// auth.users, auth.uid(), storage.* e as roles são stubs mínimos que imitam o Supabase:
// cobrem as regras deste repo, não substituem um teste contra o Supabase real.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const supabaseDir = fileURLToPath(new URL('..', import.meta.url));
const migrationFiles = readdirSync(`${supabaseDir}migrations`)
  .filter((f) => f.endsWith('.sql'))
  .sort();
const seed = readFileSync(`${supabaseDir}seed.sql`, 'utf8');

const db = new PGlite();

await db.exec(`
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create schema storage;
grant usage on schema public, auth, storage to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb not null default '{}');
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant execute on function auth.uid() to anon, authenticated, service_role;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
grant all on storage.objects to authenticated, service_role;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
grant execute on function storage.foldername(text) to authenticated, service_role;
`);

for (const file of migrationFiles) {
  await db.exec(readFileSync(`${supabaseDir}migrations/${file}`, 'utf8'));
}
await db.exec(seed);
await db.exec(seed); // idempotente

const U1 = '11111111-1111-1111-1111-111111111111';
const U2 = '22222222-2222-2222-2222-222222222222';
await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values
  ('${U1}', 'a@test.local', '{"full_name":"Ana"}'), ('${U2}', 'b@test.local', '{}');`);

let failures = 0;
let passes = 0;

async function as(role, uid, sql) {
  await db.exec('begin');
  try {
    await db.exec(
      `set local role ${role}; select set_config('request.jwt.claim.sub', '${uid ?? ''}', true);`,
    );
    const res = await db.query(sql);
    await db.exec('commit');
    return res;
  } catch (e) {
    await db.exec('rollback');
    throw e;
  }
}

async function ok(name, fn) {
  try {
    await fn();
    passes++;
    console.log(`  ok   ${name}`);
  } catch (e) {
    failures++;
    console.log(`  FAIL ${name}: ${e.message}`);
  }
}

async function fails(name, fn, pattern) {
  try {
    await fn();
    failures++;
    console.log(`  FAIL ${name}: deveria ter falhado`);
  } catch (e) {
    if (pattern && !pattern.test(e.message)) {
      failures++;
      console.log(`  FAIL ${name}: erro inesperado: ${e.message}`);
    } else {
      passes++;
      console.log(`  ok   ${name} (${e.message})`);
    }
  }
}

function expectEq(actual, expected, label = '') {
  if (actual !== expected) throw new Error(`${label} esperado ${expected}, veio ${actual}`);
}

console.log('catálogo');
await ok('anon lê 20 aesthetics', async () => {
  const r = await as('anon', null, 'select count(*)::int n from public.aesthetics');
  expectEq(r.rows[0].n, 20);
});
await fails(
  'authenticated não escreve no catálogo',
  () => as('authenticated', U1, `update public.aesthetics set name = 'x'`),
  /permission denied/,
);

console.log('profiles');
await ok('trigger criou perfis com nome do metadata', async () => {
  const r = await db.query(`select display_name from public.profiles where id = '${U1}'`);
  expectEq(r.rows[0].display_name, 'Ana');
});
await ok('usuário só vê o próprio perfil', async () => {
  const r = await as('authenticated', U1, 'select count(*)::int n from public.profiles');
  expectEq(r.rows[0].n, 1);
});
await ok('atualiza o próprio nome', () =>
  as('authenticated', U1, `update public.profiles set display_name = 'Ana B' where id = '${U1}'`),
);
await fails(
  'não consegue se dar premium',
  () => as('authenticated', U1, `update public.profiles set plan = 'premium' where id = '${U1}'`),
  /permission denied/,
);
await fails(
  'bloqueia menor de 18',
  () =>
    as(
      'authenticated',
      U1,
      `update public.profiles set birth_date = current_date - interval '17 years' where id = '${U1}'`,
    ),
  /18 anos/,
);
await ok('aceita 18 anos completos hoje', () =>
  as(
    'authenticated',
    U1,
    `update public.profiles set birth_date = (current_date - interval '18 years')::date where id = '${U1}'`,
  ),
);
await ok('não altera perfil de outra pessoa', async () => {
  const r = await as(
    'authenticated',
    U1,
    `update public.profiles set display_name = 'hack' where id = '${U2}' returning id`,
  );
  expectEq(r.rows.length, 0);
});

console.log('consents');
await ok('registra consentimento próprio', () =>
  as(
    'authenticated',
    U1,
    `insert into public.consents (user_id, kind, granted, terms_version) values ('${U1}', 'photos', true, 'v1'), ('${U1}', 'photos', false, 'v1'), ('${U1}', 'ai_processing', true, 'v1')`,
  ),
);
await fails(
  'não registra por outra pessoa',
  () =>
    as(
      'authenticated',
      U1,
      `insert into public.consents (user_id, kind, granted, terms_version) values ('${U2}', 'photos', true, 'v1')`,
    ),
  /row-level security/,
);
await fails(
  'não edita histórico',
  () => as('authenticated', U1, `update public.consents set granted = true`),
  /permission denied/,
);
await ok('current_consents mostra o último estado', async () => {
  const r = await as(
    'authenticated',
    U1,
    `select kind, granted from public.current_consents order by kind`,
  );
  expectEq(
    JSON.stringify(r.rows),
    JSON.stringify([
      { kind: 'ai_processing', granted: true },
      { kind: 'photos', granted: false },
    ]),
  );
});
await ok('has_consent (service role)', async () => {
  const r = await as(
    'service_role',
    null,
    `select public.has_consent('${U1}', 'photos') p, public.has_consent('${U1}', 'ai_processing') a`,
  );
  expectEq(r.rows[0].p, false, 'photos');
  expectEq(r.rows[0].a, true, 'ai');
});
await fails(
  'has_consent bloqueado para o app',
  () => as('authenticated', U1, `select public.has_consent('${U2}', 'photos')`),
  /permission denied/,
);

console.log('analyses');
await fails(
  'app não grava análise direto',
  () =>
    as(
      'authenticated',
      U1,
      `insert into public.analyses (user_id, prompt_version, model) values ('${U1}', 'v1', 'm')`,
    ),
  /permission denied/,
);
await ok('Edge Function grava análise', () =>
  as(
    'service_role',
    null,
    `insert into public.analyses (user_id, prompt_version, model, status, result, primary_aesthetic) values ('${U1}', 'v1', 'm', 'done', '{}', 'softboy')`,
  ),
);
await fails(
  'done sem result é rejeitado',
  () =>
    as(
      'service_role',
      null,
      `insert into public.analyses (user_id, prompt_version, model, status) values ('${U2}', 'v1', 'm', 'done')`,
    ),
  /analyses_done_has_result/,
);
await fails(
  'limite grátis: 2ª análise',
  () =>
    as(
      'service_role',
      null,
      `insert into public.analyses (user_id, prompt_version, model) values ('${U1}', 'v1', 'm')`,
    ),
  /Limite do plano grátis: 1 análise/,
);
await ok('outra pessoa não vê a análise', async () => {
  const r = await as('authenticated', U2, 'select count(*)::int n from public.analyses');
  expectEq(r.rows[0].n, 0);
});

console.log('wardrobe');
await ok('adiciona 30 peças', () =>
  as(
    'authenticated',
    U1,
    `insert into public.wardrobe_items (user_id, original_path) select '${U1}', '${U1}/p' || g || '.jpg' from generate_series(1, 30) g`,
  ),
);
await fails(
  'limite grátis: 31ª peça',
  () =>
    as(
      'authenticated',
      U1,
      `insert into public.wardrobe_items (user_id, original_path) values ('${U1}', '${U1}/p31.jpg')`,
    ),
  /30 peças/,
);
await fails(
  'app não grava atributos da IA',
  () => as('authenticated', U1, `update public.wardrobe_items set attributes = '{}'`),
  /permission denied/,
);
await ok('app marca uso da peça', () =>
  as(
    'authenticated',
    U1,
    `update public.wardrobe_items set times_worn = times_worn + 1, last_worn_on = current_date`,
  ),
);
await fails(
  'não adiciona peça em nome de outra pessoa',
  () =>
    as(
      'authenticated',
      U1,
      `insert into public.wardrobe_items (user_id, original_path) values ('${U2}', 'x.jpg')`,
    ),
  /row-level security/,
);
await ok('premium passa do limite', async () => {
  await db.exec(`update public.profiles set plan = 'premium' where id = '${U1}'`);
  await as(
    'authenticated',
    U1,
    `insert into public.wardrobe_items (user_id, original_path) values ('${U1}', '${U1}/p31.jpg')`,
  );
});

console.log('outfits');
await ok('Edge Function grava outfit e app dá feedback', async () => {
  await as(
    'service_role',
    null,
    `insert into public.outfits (user_id, for_date) values ('${U1}', current_date)`,
  );
  await as('authenticated', U1, `update public.outfits set feedback = 'worn'`);
});
await fails(
  'app não altera o look',
  () => as('authenticated', U1, `update public.outfits set rationale = 'x'`),
  /permission denied/,
);
await fails(
  'feedback inválido',
  () => as('authenticated', U1, `update public.outfits set feedback = 'meh'`),
  /check/,
);

console.log('affiliate_clicks');
await ok('registra clique', () =>
  as(
    'authenticated',
    U1,
    `insert into public.affiliate_clicks (user_id, network, product_url, source) values ('${U1}', 'amazon', 'https://amzn.to/x', 'outfit')`,
  ),
);
await fails(
  'não lê cliques',
  () => as('authenticated', U1, 'select * from public.affiliate_clicks'),
  /permission denied/,
);

console.log('storage');
await ok('buckets privados criados', async () => {
  const r = await db.query(`select count(*)::int n from storage.buckets where public = false`);
  expectEq(r.rows[0].n, 2);
});
await ok('envia para a própria pasta', () =>
  as(
    'authenticated',
    U1,
    `insert into storage.objects (bucket_id, name) values ('wardrobe', '${U1}/a.jpg')`,
  ),
);
await fails(
  'não envia para pasta de outra pessoa',
  () =>
    as(
      'authenticated',
      U1,
      `insert into storage.objects (bucket_id, name) values ('wardrobe', '${U2}/a.jpg')`,
    ),
  /row-level security/,
);
await ok('outra pessoa não vê o arquivo', async () => {
  const r = await as('authenticated', U2, 'select count(*)::int n from storage.objects');
  expectEq(r.rows[0].n, 0);
});

console.log('exclusão de conta');
await ok('apagar o usuário apaga tudo em cascata', async () => {
  await db.exec(`delete from auth.users where id = '${U1}'`);
  const r = await db.query(`select
    (select count(*) from public.profiles where id = '${U1}')
    + (select count(*) from public.analyses where user_id = '${U1}')
    + (select count(*) from public.wardrobe_items where user_id = '${U1}')
    + (select count(*) from public.consents where user_id = '${U1}')
    + (select count(*) from public.outfits where user_id = '${U1}') as n`);
  expectEq(Number(r.rows[0].n), 0);
});

console.log(`\n${passes} ok, ${failures} falhas`);
process.exit(failures ? 1 : 0);
