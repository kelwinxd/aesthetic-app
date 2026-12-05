import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { AESTHETICS } from '../src/aesthetics/catalog';
import { buildAestheticsSeedSql } from '../src/aesthetics/seed-sql';
import { aestheticDefinitionSchema } from '../src/schemas/aesthetic';

AESTHETICS.forEach((a) => aestheticDefinitionSchema.parse(a));

const target = fileURLToPath(new URL('../../../supabase/seed.sql', import.meta.url));
writeFileSync(target, buildAestheticsSeedSql(AESTHETICS));
console.log(`seed.sql gerado com ${AESTHETICS.length} aesthetics → ${target}`);
