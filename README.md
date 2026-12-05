# Aesthetic Finder

Monorepo do app (Expo) e do site (Next.js), gerenciado com **pnpm workspaces** + **Turborepo**.
Contexto do produto: [`aesthetic-project.md`](./aesthetic-project.md) · plano de execução: [`plan.md`](./plan.md).

## Estrutura

```
apps/
  mobile/              Expo SDK 58, TypeScript, Expo Router (src/app)
  web/                 Next.js 15 App Router, TypeScript (src/app)
packages/
  core/                TS puro + zod (tipos, schemas, catálogo, prompts)
  tsconfig/            tsconfigs compartilhados (base, library, nextjs, expo)
  eslint-config/       ESLint flat config compartilhado (base, next, expo)
  prettier-config/     Prettier compartilhado (usado na raiz)
supabase/              Supabase CLI: migrations/, seed.sql (gerado do core), tests/ (RLS via PGlite)
```

Pacotes internos são consumidos direto do código-fonte (`workspace:*`), sem etapa de build:
o Metro resolve `@aesthetic/core` automaticamente e o Next usa `transpilePackages`.

## Pré-requisitos

- Node.js **22.13+, 24.3+ ou 26+** (exigência do Expo SDK 58; recomendado 24, ver `.nvmrc`)
- pnpm **12** (`corepack enable` usa a versão de `packageManager` no `package.json`)
- Mobile: app **Expo Go** no celular, ou emulador Android / simulador iOS
- Supabase local (opcional por enquanto): Docker rodando

## Setup

```bash
pnpm install
pnpm dev
```

`pnpm dev` sobe em paralelo:

- **web** → http://localhost:3000
- **mobile** → Metro em http://localhost:8081 (escaneie o QR code com o Expo Go)

> O Turborepo roda os dois processos sem TTY interativo, então os atalhos do Expo CLI
> (`a`, `i`, `r`…) não funcionam aqui. Para usá-los, rode `pnpm dev:mobile` (chama o
> Expo direto, sem Turbo) em outro terminal.

## Comandos

| Comando             | O que faz                                           |
| ------------------- | --------------------------------------------------- |
| `pnpm dev`          | mobile + web em paralelo                            |
| `pnpm dev:mobile`   | só o app Expo (interativo, sem Turbo)               |
| `pnpm dev:web`      | só o site Next.js                                   |
| `pnpm build`        | build de produção (web)                             |
| `pnpm lint`         | ESLint em todos os pacotes                          |
| `pnpm typecheck`    | `tsc --noEmit` em todos os pacotes                  |
| `pnpm test`         | testes (Vitest no core, Jest + jest-expo no mobile) |
| `pnpm format`       | Prettier em todo o repo (`format:check` só valida)  |
| `pnpm db:start`     | sobe o Supabase local (Docker)                      |
| `pnpm db:stop`      | derruba o Supabase local                            |
| `pnpm supabase ...` | qualquer comando do Supabase CLI                    |

Para rodar algo num pacote só: `pnpm --filter <nome> <script>`
(ex.: `pnpm --filter @aesthetic/mobile android`).

## Dependências

- Adicione dependências no pacote que as usa: `pnpm --filter @aesthetic/web add <pkg>`.
- No mobile, use `pnpm --filter @aesthetic/mobile exec expo install <pkg>` para pegar versões
  compatíveis com o SDK.
- Versões compartilhadas (TypeScript, ESLint, Prettier, zod) ficam no `catalog` do
  `pnpm-workspace.yaml`.

## Testes

- `packages/core`: **Vitest** (`*.test.ts` ao lado do código).
- `apps/mobile`: **Jest + jest-expo + React Native Testing Library** (arquivos `*-test.tsx`
  em `__tests__/`), conforme o guia oficial do Expo.
- `supabase`: `tests/rls.test.mjs` aplica todas as migrations e o seed num Postgres em WASM
  (PGlite, sem Docker) e testa RLS, permissões por coluna, limites do plano grátis e storage.
  Usa stubs mínimos de `auth`/`storage`; não substitui testar no Supabase de verdade.

## Banco de dados (Supabase)

- Schema em `supabase/migrations/`. Toda tabela tem RLS; o que a IA gera (`analyses`,
  `outfits`) e o plano do usuário (`profiles.plan`) só são gravados pelas Edge Functions com a
  service role.
- Limites do plano grátis (1 análise, 30 peças) ficam em triggers no banco e espelham
  `FREE_LIMITS` de `@aesthetic/core`.
- Catálogo de aesthetics: edite `packages/core/src/aesthetics/catalog.ts` e rode
  `pnpm --filter @aesthetic/core db:seed` para regenerar `supabase/seed.sql`. Um teste falha se
  o seed estiver desatualizado.
- Variáveis de ambiente: copie os `.env.example` (`apps/mobile`, `apps/web`, `supabase`). Chaves
  de IA (Anthropic, OpenAI) ficam **só** em `supabase/.env` / secrets das Edge Functions.

## CI (GitHub Actions)

- **`CI`** (`.github/workflows/ci.yml`): em todo PR e push na `main`, roda
  `format:check`, `lint`, `typecheck`, `test` e `build`.
- **`EAS Build (preview)`** (`.github/workflows/eas-preview.yml`): dispara um build
  `preview` (distribuição interna) no EAS. **Não roda em todo push**, para não gastar a cota
  do plano grátis. Dispara de dois jeitos:
  - **Manual:** Actions → _EAS Build (preview)_ → _Run workflow_, escolhendo `android`
    (padrão), `ios` ou `all`.
  - **Etiqueta no PR:** adicionar a etiqueta `eas-preview` num PR (builda só Android).

  iOS exige conta Apple Developer e aparelhos cadastrados no EAS; até lá, use só `android`.
  Fica **desligado** (o job passa sem fazer nada) até configurar:
  1. Criar a conta Expo e rodar uma vez, localmente, em `apps/mobile`:
     `npx eas-cli@latest init` e `npx eas-cli@latest build --profile preview --platform android`
     (gera o `projectId`, `android.package` e as credenciais; repita com `ios` quando tiver a
     conta Apple). Faça commit das mudanças no `app.json`.
  2. Criar um [personal access token](https://expo.dev/settings/access-tokens) e salvar
     como secret `EXPO_TOKEN` no repositório (Settings → Secrets and variables → Actions).
