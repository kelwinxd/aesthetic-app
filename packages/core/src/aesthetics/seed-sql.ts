import type { AestheticDefinition } from '../schemas/aesthetic';

function quote(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function textArray(values: readonly string[]): string {
  return `array[${values.map(quote).join(', ')}]::text[]`;
}

/**
 * Gera o `supabase/seed.sql` a partir do catálogo. Idempotente (upsert por slug), então
 * também serve para atualizar o catálogo em produção.
 */
export function buildAestheticsSeedSql(catalog: readonly AestheticDefinition[]): string {
  const rows = catalog.map((a, index) =>
    [
      '  (',
      [
        quote(a.slug),
        quote(a.name),
        quote(a.description),
        textArray(a.palette),
        textArray(a.keyPieces),
        `${quote(JSON.stringify(a.references))}::jsonb`,
        textArray(a.keywords),
        String(index),
      ].join(', '),
      ')',
    ].join(''),
  );

  return [
    '-- ARQUIVO GERADO por `pnpm --filter @aesthetic/core db:seed`. Não edite à mão:',
    '-- edite packages/core/src/aesthetics/catalog.ts e rode o comando de novo.',
    '',
    'insert into public.aesthetics',
    '  (slug, name, description, palette, key_pieces, style_references, keywords, sort_order)',
    'values',
    rows.join(',\n'),
    'on conflict (slug) do update set',
    '  name = excluded.name,',
    '  description = excluded.description,',
    '  palette = excluded.palette,',
    '  key_pieces = excluded.key_pieces,',
    '  style_references = excluded.style_references,',
    '  keywords = excluded.keywords,',
    '  sort_order = excluded.sort_order,',
    '  active = true;',
    '',
  ].join('\n');
}
