import { z } from 'zod';

import { aestheticSlugSchema } from '../app';
import { hexColorSchema } from './common';

/** Uma aesthetic do catálogo (camada cultural). Fonte do seed da tabela `aesthetics`. */
export const aestheticDefinitionSchema = z.object({
  slug: aestheticSlugSchema,
  name: z.string().min(1),
  description: z.string().min(20),
  palette: z.array(hexColorSchema).min(4).max(8),
  keyPieces: z.array(z.string().min(1)).min(4),
  references: z.object({
    celebrities: z.array(z.string().min(1)).min(1),
    music: z.array(z.string().min(1)).min(1),
  }),
  keywords: z.array(z.string().min(1)).min(3),
});

export type AestheticDefinition = z.infer<typeof aestheticDefinitionSchema>;
