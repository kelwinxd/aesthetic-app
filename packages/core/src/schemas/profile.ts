import { z } from 'zod';

import { isoDateSchema } from './common';

/** Idade mínima do app (decisão do plan.md: 18+ no MVP). */
export const MIN_AGE = 18;

export const planSchema = z.enum(['free', 'premium']);
export type Plan = z.infer<typeof planSchema>;

/** Limites do plano grátis. O banco aplica os mesmos valores (ver migration). */
export const FREE_LIMITS = {
  analyses: 1,
  wardrobeItems: 30,
} as const;

/** Tipos de consentimento LGPD registrados em `consents`. */
export const consentKindSchema = z.enum(['photos', 'ai_processing', 'notifications', 'marketing']);
export type ConsentKind = z.infer<typeof consentKindSchema>;

/** Consentimentos sem os quais o teste de aesthetic não pode rodar. */
export const REQUIRED_CONSENTS: readonly ConsentKind[] = ['photos', 'ai_processing'];

/** Idade completa em `today` (UTC) para uma data de nascimento YYYY-MM-DD. */
export function ageOn(birthDate: string, today: Date = new Date()): number {
  const [year, month, day] = birthDate.split('-').map(Number) as [number, number, number];
  let age = today.getUTCFullYear() - year;
  const beforeBirthday =
    today.getUTCMonth() + 1 < month ||
    (today.getUTCMonth() + 1 === month && today.getUTCDate() < day);
  if (beforeBirthday) age -= 1;
  return age;
}

export function isAdult(birthDate: string, today: Date = new Date()): boolean {
  return ageOn(birthDate, today) >= MIN_AGE;
}

export const birthDateSchema = isoDateSchema.refine(
  (value) => isAdult(value),
  `é preciso ter ${MIN_AGE} anos ou mais`,
);
