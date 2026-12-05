import { describe, expect, it } from 'vitest';

import { analysisResultSchema, type AnalysisResult } from './analysis';
import { hexColorSchema, isoDateSchema } from './common';
import { ageOn, birthDateSchema, isAdult } from './profile';
import { wardrobeItemAttributesSchema } from './wardrobe';

const validAnalysis: AnalysisResult = {
  biology: {
    coloring: {
      undertone: 'warm',
      chroma: 'muted',
      depth: 'deep',
      contrast: 'medium',
      season: 'deep-autumn',
      palette: ['#8B4513', '#556B2F', '#B8860B', '#800020'],
      avoid: ['#FF69B4'],
    },
    faceShape: 'oval',
    body: { shape: 'rectangle', tips: ['Cintura marcada com cinto cria curva.'] },
    confidence: 0.8,
  },
  aesthetics: {
    primary: { slug: 'softboy', score: 0.9, reason: 'Tons terrosos combinam com o subtom quente.' },
    secondary: [
      { slug: 'dark-academia', score: 0.7, reason: 'Contraste médio e gosto por leitura.' },
      { slug: 'indie-sleaze', score: 0.5, reason: 'Respostas de música indie.' },
    ],
  },
  references: { celebrities: ['Timothée Chalamet'], music: ['Steve Lacy'] },
  tips: ['Prefira dourado a prateado perto do rosto.'],
};

describe('analysisResultSchema', () => {
  it('aceita um resultado completo', () => {
    expect(analysisResultSchema.safeParse(validAnalysis).success).toBe(true);
  });

  it('rejeita aesthetic repetida entre principal e secundárias', () => {
    const repeated = structuredClone(validAnalysis);
    repeated.aesthetics.secondary[0]!.slug = 'softboy';
    expect(analysisResultSchema.safeParse(repeated).success).toBe(false);
  });

  it('exige exatamente 2 secundárias', () => {
    const one = structuredClone(validAnalysis);
    one.aesthetics.secondary.pop();
    expect(analysisResultSchema.safeParse(one).success).toBe(false);
  });

  it('rejeita estação fora do sistema de 12', () => {
    const bad = structuredClone(validAnalysis) as unknown as {
      biology: { coloring: { season: string } };
    };
    bad.biology.coloring.season = 'winter';
    expect(analysisResultSchema.safeParse(bad).success).toBe(false);
  });
});

describe('wardrobeItemAttributesSchema', () => {
  it('aceita atributos válidos e rejeita formalidade fora de 1–5', () => {
    const attrs = {
      category: 'top',
      subcategory: 'camiseta',
      colors: ['#FFFFFF'],
      pattern: 'solid',
      warmth: ['hot', 'mild'],
      formality: 2,
      aesthetics: ['clean-girl'],
    };
    expect(wardrobeItemAttributesSchema.safeParse(attrs).success).toBe(true);
    expect(wardrobeItemAttributesSchema.safeParse({ ...attrs, formality: 6 }).success).toBe(false);
  });
});

describe('comuns', () => {
  it('hex só em maiúsculo #RRGGBB', () => {
    expect(hexColorSchema.safeParse('#A1B2C3').success).toBe(true);
    expect(hexColorSchema.safeParse('#a1b2c3').success).toBe(false);
    expect(hexColorSchema.safeParse('#FFF').success).toBe(false);
  });

  it('data ISO precisa existir', () => {
    expect(isoDateSchema.safeParse('2000-02-29').success).toBe(true);
    expect(isoDateSchema.safeParse('2001-02-29').success).toBe(false);
    expect(isoDateSchema.safeParse('01/02/2000').success).toBe(false);
  });
});

describe('idade mínima (18+)', () => {
  const today = new Date('2026-12-05T12:00:00Z');

  it('calcula idade considerando o aniversário', () => {
    expect(ageOn('2008-12-05', today)).toBe(18);
    expect(ageOn('2008-12-06', today)).toBe(17);
    expect(ageOn('1990-01-01', today)).toBe(36);
  });

  it('isAdult na véspera e no dia dos 18', () => {
    expect(isAdult('2008-12-06', today)).toBe(false);
    expect(isAdult('2008-12-05', today)).toBe(true);
  });

  it('birthDateSchema rejeita menor de idade e data inválida', () => {
    expect(birthDateSchema.safeParse('1995-06-15').success).toBe(true);
    expect(birthDateSchema.safeParse('2020-01-01').success).toBe(false);
    expect(birthDateSchema.safeParse('1995-13-01').success).toBe(false);
  });
});
