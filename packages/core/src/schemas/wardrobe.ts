import { z } from 'zod';

import { aestheticSlugSchema } from '../app';
import { hexColorSchema } from './common';

export const wardrobeCategorySchema = z.enum([
  'top',
  'bottom',
  'dress',
  'outerwear',
  'shoes',
  'bag',
  'accessory',
]);

export const patternSchema = z.enum(['solid', 'striped', 'plaid', 'floral', 'print', 'other']);

/** Para que clima a peça serve (input do outfit do dia). */
export const warmthSchema = z.enum(['hot', 'mild', 'cold']);

/** Atributos que a IA extrai da foto (coluna `wardrobe_items.attributes`). */
export const wardrobeItemAttributesSchema = z.object({
  category: wardrobeCategorySchema,
  /** Ex.: "camiseta", "calça wide leg", "tênis". */
  subcategory: z.string().min(1),
  colors: z.array(hexColorSchema).min(1).max(4),
  pattern: patternSchema,
  warmth: z.array(warmthSchema).min(1),
  /** 1 = casual de casa, 5 = black tie. */
  formality: z.number().int().min(1).max(5),
  aesthetics: z.array(aestheticSlugSchema).max(3),
});

export type WardrobeCategory = z.infer<typeof wardrobeCategorySchema>;
export type WardrobeItemAttributes = z.infer<typeof wardrobeItemAttributesSchema>;
