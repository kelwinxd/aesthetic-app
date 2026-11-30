import { describe, expect, it } from 'vitest';

import { aestheticSlugSchema } from './app';

describe('aestheticSlugSchema', () => {
  it.each(['coquette', 'dark-academia', 'y2k'])('aceita slug kebab-case: %s', (slug) => {
    expect(aestheticSlugSchema.safeParse(slug).success).toBe(true);
  });

  it.each(['', 'Dark-Academia', 'dark_academia', '-y2k', 'y2k-', 'dark--academia'])(
    'rejeita slug inválido: "%s"',
    (slug) => {
      expect(aestheticSlugSchema.safeParse(slug).success).toBe(false);
    },
  );
});
