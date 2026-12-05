import { z } from 'zod';

/** Camada biológica: valores internos em inglês; rótulos em PT ficam na UI. */

export const undertoneSchema = z.enum(['warm', 'cool', 'neutral']);
/** Saturação natural (croma): suave/acinzentada ou viva/limpa. */
export const chromaSchema = z.enum(['muted', 'bright']);
/** Profundidade (valor): clara ou profunda. */
export const depthSchema = z.enum(['light', 'deep']);
export const contrastSchema = z.enum(['low', 'medium', 'high']);

/** Sistema de 12 estações da coloração pessoal. */
export const seasonSchema = z.enum([
  'light-spring',
  'true-spring',
  'bright-spring',
  'light-summer',
  'true-summer',
  'soft-summer',
  'soft-autumn',
  'true-autumn',
  'deep-autumn',
  'deep-winter',
  'true-winter',
  'bright-winter',
]);

export const faceShapeSchema = z.enum(['oval', 'round', 'square', 'heart', 'oblong', 'diamond']);

/** Silhueta em termos geométricos, sem linguagem de gênero. */
export const bodyShapeSchema = z.enum([
  'hourglass',
  'triangle',
  'inverted-triangle',
  'rectangle',
  'oval',
]);

export type Undertone = z.infer<typeof undertoneSchema>;
export type Season = z.infer<typeof seasonSchema>;
export type FaceShape = z.infer<typeof faceShapeSchema>;
export type BodyShape = z.infer<typeof bodyShapeSchema>;
