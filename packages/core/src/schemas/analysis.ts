import { z } from 'zod';

import { aestheticSlugSchema } from '../app';
import {
  bodyShapeSchema,
  chromaSchema,
  contrastSchema,
  depthSchema,
  faceShapeSchema,
  seasonSchema,
  undertoneSchema,
} from './biology';
import { hexColorSchema } from './common';

const confidenceSchema = z.number().min(0).max(1);

export const aestheticMatchSchema = z.object({
  slug: aestheticSlugSchema,
  /** Aderência de 0 a 1. */
  score: confidenceSchema,
  /** Por que combina, citando rosto/coloração/silhueta e respostas do quiz. */
  reason: z.string().min(1),
});

/**
 * Contrato da resposta da IA no teste de aesthetic (coluna `analyses.result`).
 * A Edge Function valida a saída do modelo com este schema antes de salvar.
 */
export const analysisResultSchema = z.object({
  biology: z.object({
    coloring: z.object({
      undertone: undertoneSchema,
      chroma: chromaSchema,
      depth: depthSchema,
      contrast: contrastSchema,
      season: seasonSchema,
      /** Cores que favorecem. */
      palette: z.array(hexColorSchema).min(4).max(12),
      /** Cores a evitar perto do rosto. */
      avoid: z.array(hexColorSchema).max(8),
    }),
    faceShape: faceShapeSchema,
    body: z.object({
      shape: bodyShapeSchema,
      tips: z.array(z.string().min(1)).min(1).max(5),
    }),
    confidence: confidenceSchema,
  }),
  aesthetics: z
    .object({
      primary: aestheticMatchSchema,
      secondary: z.array(aestheticMatchSchema).length(2),
    })
    .refine(
      ({ primary, secondary }) =>
        new Set([primary.slug, ...secondary.map((s) => s.slug)]).size === 3,
      'aesthetic principal e secundárias devem ser diferentes',
    ),
  references: z.object({
    celebrities: z.array(z.string().min(1)).max(5),
    music: z.array(z.string().min(1)).max(10),
  }),
  tips: z.array(z.string().min(1)).min(1).max(6),
});

export type AestheticMatch = z.infer<typeof aestheticMatchSchema>;
export type AnalysisResult = z.infer<typeof analysisResultSchema>;
