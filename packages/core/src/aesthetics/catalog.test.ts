import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { aestheticDefinitionSchema } from '../schemas/aesthetic';
import { AESTHETICS, getAesthetic, isKnownAesthetic } from './catalog';
import { buildAestheticsSeedSql } from './seed-sql';

describe('catálogo de aesthetics', () => {
  it('tem entre 15 e 25 aesthetics (meta da Fase 0)', () => {
    expect(AESTHETICS.length).toBeGreaterThanOrEqual(15);
    expect(AESTHETICS.length).toBeLessThanOrEqual(25);
  });

  it.each(AESTHETICS.map((a) => [a.slug, a] as const))('%s é válida', (_slug, aesthetic) => {
    expect(() => aestheticDefinitionSchema.parse(aesthetic)).not.toThrow();
  });

  it('não repete slug nem nome', () => {
    expect(new Set(AESTHETICS.map((a) => a.slug)).size).toBe(AESTHETICS.length);
    expect(new Set(AESTHETICS.map((a) => a.name)).size).toBe(AESTHETICS.length);
  });

  it('busca por slug', () => {
    expect(getAesthetic('softboy')?.name).toBe('Softboy');
    expect(isKnownAesthetic('softboy')).toBe(true);
    expect(isKnownAesthetic('nao-existe')).toBe(false);
  });
});

describe('seed.sql', () => {
  it('escapa aspas simples', () => {
    const [first] = AESTHETICS;
    const sql = buildAestheticsSeedSql([{ ...first!, name: "D'Ávila" }]);
    expect(sql).toContain("'D''Ávila'");
  });

  it('está em dia com o catálogo (rode `pnpm --filter @aesthetic/core db:seed`)', () => {
    const file = readFileSync(new URL('../../../../supabase/seed.sql', import.meta.url), 'utf8');
    expect(file).toBe(buildAestheticsSeedSql(AESTHETICS));
  });
});
