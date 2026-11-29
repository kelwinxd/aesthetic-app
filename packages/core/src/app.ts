import { z } from 'zod';

export const APP_NAME = 'Aesthetic Finder';

export const aestheticSlugSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug deve ser kebab-case');

export type AestheticSlug = z.infer<typeof aestheticSlugSchema>;
