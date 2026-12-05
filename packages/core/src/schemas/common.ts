import { z } from 'zod';

/** Cor em hex maiúsculo, formato #RRGGBB. */
export const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-F]{6}$/, 'cor deve ser hex maiúsculo #RRGGBB');

export type HexColor = z.infer<typeof hexColorSchema>;

/** Data ISO (YYYY-MM-DD) que existe no calendário. */
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'data deve estar no formato YYYY-MM-DD')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  }, 'data inválida');
