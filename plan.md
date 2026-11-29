# Aesthetic Finder — Plano de Execução

> Baseado em `aesthetic-project.md`. Premissa: **solo founder codando com IA**, MVP enxuto em **~13 semanas** (cerca de 3 meses), com a validação rodando em paralelo à fundação. Feed e eventos ficam para a v1.1, logo após o beta.
> Data de referência: 28/11/2026.

---

## 0. Resumo executivo

| Fase | Semanas | Objetivo | Saída principal |
|---|---|---|---|
| 0. Validação *(em paralelo)* | S1–S3 | Provar que o teste de aesthetic gera engajamento e compartilhamento | 20+ análises manuais, prompt v1, decisão go/no-go |
| 1. Fundação *(em paralelo)* | S1–S2 | Infra, contas, design system, esqueleto do app | Repo, app rodando no Expo, Supabase com auth |
| 2. Teste viral + Análise biológica | S3–S6 | Feature de aquisição (onboarding → resultado → card) | Fluxo completo do teste, web + app |
| 3. Guarda-roupa digital | S7–S9 | Base de retenção | Cadastro e categorização de peças |
| 4. Outfit do dia | S10–S11 | Feature de uso diário | Sugestões diárias + push às 7h |
| 5. Assinatura + Hardening | S12 | Receita e qualidade | Paywall RevenueCat, LGPD, segurança, testes |
| 6. Lojas + Beta | S13 | Publicação | Beta fechado 100–500 usuários |
| **— MVP no beta —** | | | |
| 7. v1.1: Eventos + Feed | S14–S17 | Valor pontual e afiliados | Planejador de eventos, feed com afiliados |
| 8. Iteração e launch público | S18–S22 | Retenção e conversão | Ajustes guiados por métricas, launch nas lojas |

**O que o beta mede:** se teste viral + guarda-roupa + outfit do dia bastam para reter (D7, D30). Eventos e feed entram na v1.1 já com dados reais de uso.

**Caminho crítico:** prompt de análise validado (Fase 0) → teste viral (Fase 2) → guarda-roupa (Fase 3) → outfit do dia (Fase 4).

**Como o paralelismo funciona:** nas semanas 1–2 o foco do dia a dia é a fundação técnica; as análises manuais da validação rodam à noite/fim de semana (são ~30 min por pessoa com o prompt pronto). A decisão go/no-go sai no fim da S3; se for "não", pausa a Fase 2 e itera prompt/posicionamento — o que foi construído na fundação é reaproveitado de qualquer forma.

**Riscos de comprimir:** 1 semana só para hardening é apertado — por isso testes e instrumentação entram desde a Fase 1, não no fim. Revisão inicial da App Store pode levar alguns dias: submeter o build de TestFlight já na S12.

---

## 1. Decisões tomadas

| # | Tema | Decisão |
|---|---|---|
| 1 | Imagem (remoção de fundo e afins) | **OpenAI `gpt-image-1`** (edição com `background: "transparent"`) para remoção de fundo e tarefas de imagem. **Claude** continua para análise (aesthetic, coloração, rosto, categorização, recomendações). |
| 2 | Preço | **R$ 14,90/mês** (anual a definir; sugestão R$ 119,90/ano). |
| 3 | Import de compras via e-mail | **v2** — escopo restrito do Gmail exige avaliação de segurança (CASA) paga e demorada. No MVP: foto + seleção múltipla da galeria. |
| 4 | Google Calendar | **Opcional** no MVP, atrás de feature flag (verificação do Google pode levar semanas; o app lança sem depender dela). |
| 5 | Idade mínima | **18+** no MVP (evita consentimento de responsável, LGPD art. 14). |
| 6 | Fotos de rosto/corpo | Dado sensível pela LGPD: consentimento específico, política de retenção, encarregado nomeado. Requisito da Fase 1. |
| 7 | Playlist Spotify no card | Lista de músicas/artistas em texto + link de busca no Spotify. Integração com a Web API só se validar. |

**Atenção sobre o `gpt-image-1` na remoção de fundo:** ele *regenera* a imagem em vez de recortar, então pode alterar detalhes da peça (estampa, logo, textura), é mais lento (~10–30s) e mais caro (~US$ 0,02–0,07 por imagem) que um recorte dedicado. Mitigação: validar com 50 peças reais na Fase 3; se a fidelidade não bastar, cair para Remove.bg/Replicate só nessa etapa.

---

## 2. Fase 0 — Validação (S1–S3, em paralelo à Fundação)

**Objetivo:** confirmar a hipótese central antes de investir 4 meses.

- [ ] Montar catálogo inicial de aesthetics (15–25): nome, descrição, paleta, peças-chave, referências de celebridades, músicas. Guardar em JSON/planilha — vira seed do banco.
- [ ] Escrever prompt v1 de análise (Claude, `claude-sonnet-5-5`) com saída em **JSON estruturado**: subtom, contraste, estação, formato de rosto, silhueta, aesthetic principal + 2 secundárias, justificativas.
- [ ] Rodar 20–30 análises manuais com amigos/network (fotos + 6 perguntas via formulário).
- [ ] Entregar resultado num card feito manualmente (Figma/Canva) e medir:
  - % que compartilha em story sem ser pedido (meta: **≥30%**)
  - % que concorda com o resultado (nota ≥4/5, meta: **≥70%**)
  - % que pede "e agora, o que eu visto?" (sinal de retenção)
- [ ] Medir consistência: mesma pessoa, fotos diferentes → resultado igual? Ajustar prompt.
- [ ] Protótipo Figma do onboarding + resultado + card.
- [ ] Landing simples com lista de espera (meta: 300+ e-mails).

**Go/No-go:** se compartilhamento <15% ou concordância <50%, iterar prompt/posicionamento antes da Fase 1.

---

## 3. Fase 1 — Fundação (S1–S2)

### Contas e infraestrutura
- [ ] Supabase (projeto dev + prod), Anthropic, OpenAI, EAS, RevenueCat, PostHog, Sentry, OpenWeather, Apple Developer (US$ 99/ano), Google Play Console (US$ 25).
- [ ] Repositório monorepo (pnpm/turborepo):
  ```
  apps/mobile     → Expo SDK 54+, TypeScript, Expo Router
  apps/web        → Next.js (landing do teste + páginas SEO)
  packages/core   → tipos, schemas zod, catálogo de aesthetics, prompts
  supabase/       → migrations, edge functions, seed
  ```
- [ ] CI (GitHub Actions): lint, typecheck, testes; EAS Build em preview.
- [ ] Ambientes e secrets: chaves Anthropic e OpenAI **somente** em Edge Functions, nunca no app.

### Modelo de dados (v1)
| Tabela | Campos-chave |
|---|---|
| `profiles` | id, nome, data_nasc, cidade, plano, consentimentos (timestamp por tipo) |
| `analyses` | user_id, fotos (paths), respostas, resultado_json, versão_prompt, created_at |
| `aesthetics` | slug, nome, descrição, paleta, peças-chave, referências |
| `wardrobe_items` | user_id, foto_original, foto_recortada, categoria, cor, estação, preço, usos |
| `outfits` | user_id, data, itens[], contexto (clima/ocasião), feedback |
| `events` | user_id, tipo, data, local, dress_code, orçamento, looks_json |
| `feed_items` | tipo (creator/parceiro/gerado), imagem, aesthetics[], produtos[] |
| `affiliate_clicks` | user_id, produto, rede, timestamp |

- [ ] RLS em todas as tabelas com dados de usuário; buckets de Storage privados com URLs assinadas.
- [ ] Rate limit por usuário nas Edge Functions de IA (controle de custo).

### App base
- [ ] Design system (cores, tipografia, componentes) a partir do Figma.
- [ ] Auth: Apple, Google e e-mail (magic link), com confirmação de idade **18+** (data de nascimento no cadastro, bloqueio abaixo de 18).
- [ ] Navegação (MVP): Início (outfit do dia) · Guarda-roupa · Meu aesthetic · Perfil. Abas Feed e Eventos entram na v1.1.
- [ ] Testes automatizados e CI desde já (reduz o hardening final para 1 semana).
- [ ] Telas de consentimento LGPD (fotos, análise por IA, notificações) e de exclusão de conta/dados.
- [ ] PostHog + Sentry instrumentados desde o primeiro build.

---

## 4. Fase 2 — Teste de aesthetic + Análise biológica (S3–S6)

**É a feature de aquisição: precisa estar impecável.**

- [ ] Fluxo de captura: 2–3 fotos com guias (luz natural, sem filtro, rosto centralizado) + validação básica (rosto detectado, iluminação).
- [ ] Questionário de 5–6 perguntas com UI rápida (cards deslizáveis).
- [ ] Edge Function `analyze`: upload → Claude (visão) → JSON validado com zod → salva em `analyses`.
  - Separar em 2 chamadas se necessário: biológica (fotos) e cultural (respostas + biológica).
  - Meta de latência: **<45s**, com tela de loading animada contando etapas.
  - Versionar prompts (`versão_prompt`) para comparar resultados.
- [ ] Tela de resultado: aesthetic principal + 2 secundárias, paleta pessoal, formato de rosto, silhueta, dicas.
- [ ] **Card shareável**: gerado como imagem (react-native-view-shot ou render server-side), formato 9:16 para story, marca d'água discreta + link/QR.
- [ ] Versão web do teste (sem instalar) em `apps/web`, reaproveitando a mesma Edge Function; ao final, CTA para baixar o app e salvar o resultado.
- [ ] 5–10 páginas SEO por aesthetic geradas do catálogo.
- [ ] Eventos de funil no PostHog: início → fotos → perguntas → resultado → compartilhou → criou conta.

**Critério de pronto:** 10 testers completam o fluxo sem ajuda, conversão início→resultado ≥60%.

---

## 5. Fase 3 — Guarda-roupa digital (S7–S9)

- [ ] Adicionar peça: câmera ou galeria (seleção múltipla).
- [ ] Pipeline: upload → remoção de fundo (OpenAI `gpt-image-1`, fundo transparente) → Claude categoriza (tipo, cor, padronagem, estação, formalidade, aesthetics compatíveis) → usuário confirma/edita.
- [ ] Processamento assíncrono com status ("processando…") para lote de peças; se estourar limite de Edge Function, avaliar Inngest/Trigger.dev.
- [ ] Validar a remoção de fundo com 50 peças reais (fidelidade de estampa/logo, tempo, custo) antes de fechar a feature.
- [ ] Grid filtrável (categoria, cor, aesthetic).
- [ ] Preço opcional + contador de usos → **custo por uso**.
- [ ] Limite free (ex.: 30 peças) vs. ilimitado premium.

**Critério de pronto:** cadastrar 20 peças em <10 min.

---

## 6. Fase 4 — Outfit do dia (S10–S11)

- [ ] Integração OpenWeather (cidade do perfil ou localização).
- [ ] Edge Function `daily-outfit`: perfil + aesthetic + clima + guarda-roupa → 2–3 looks usando peças existentes; se faltar peça, sugere produto afiliado.
- [ ] Geração antecipada por cron (Supabase scheduled functions) de madrugada → push às 7h (horário local) via Expo Notifications.
- [ ] Feedback: "usei este" (incrementa usos), "não gostei" (melhora próximas sugestões).
- [ ] Google Calendar opcional, atrás de feature flag (ver item 1.4).
- [ ] Links afiliados simples nas sugestões de compra, com rastreamento (`affiliate_clicks`) — iniciar cadastro em Amazon Afiliados, Awin e Lomadee **já na S1**, pois aprovação demora.

---

## 7. Fase 5 — Assinatura + Hardening (S12)

### Assinatura
- [ ] RevenueCat: plano mensal **R$ 14,90** (+ anual) nas duas lojas, trial de 7 dias.
- [ ] Paywall nos pontos de valor: 2ª análise, peça 31 do guarda-roupa, lembretes/push personalizados.
- [ ] Entitlements checados no app e no backend (Edge Functions validam plano antes de chamar IA).

### Hardening
- [ ] Testes E2E dos fluxos críticos (Maestro): teste viral, cadastro de peça, outfit do dia, assinatura.
- [ ] Revisão de custo de IA por usuário (meta: < R$ 2/MAU free); cache de respostas, compressão de imagens antes do envio.
- [ ] LGPD: política de privacidade, termos, retenção de fotos (ex.: fotos originais de rosto apagadas após análise, salvo opt-in), exportação e exclusão de dados.
- [ ] Revisão de segurança: RLS, buckets privados, nenhuma chave no bundle.
- [ ] Submeter primeiro build ao TestFlight / Play Internal Testing ainda nesta semana.

---

## 8. Fase 6 — Lojas + Beta fechado (S13)

- [ ] Assets de loja: screenshots, descrição, classificação etária (18+), formulários de privacidade (App Privacy / Data Safety).
- [ ] Beta: TestFlight + Play Internal Testing, 100–500 usuários da lista de espera.
- [ ] Canal de feedback in-app + grupo (WhatsApp/Discord) com beta testers.

---

## 9. Fase 7 — v1.1: Eventos + Feed (S14–S17)

Desenvolvido enquanto o beta roda; prioridade entre os dois definida pelos dados das primeiras semanas.

### Eventos (S14–S15)
- [ ] Formulário: tipo, data, local, dress code, orçamento, observações.
- [ ] 3 looks completos com justificativa; marcação ✓ do que já tem vs. comprar.
- [ ] Lista de compras consolidada com links afiliados.
- [ ] Contagem regressiva + lembretes agendados (7 dias, 2 dias, véspera).
- [ ] Limite free: 1 evento/mês (2º evento entra no paywall).

### Feed de descoberta (S16–S17)
- [ ] Feed vertical estilo TikTok com looks (imagem + tags clicáveis de peças).
- [ ] Conteúdo inicial curado manualmente (100–300 looks) filtrado pela aesthetic do usuário; creators reais só com autorização de uso de imagem.
- [ ] Salvar em moodboard.

---

## 10. Fase 8 — Iteração e launch público (S18–S22)

- [ ] Revisão semanal de métricas e priorização.
- [ ] Ajustar prompts com base em feedback de "não concordo".
- [ ] Testes A/B de paywall e preço.
- [ ] Launch público nas lojas + campanha com micro-creators de moda/aesthetic.
- [ ] Planejar v2 (try-on, import por e-mail, modo creator) somente se metas de retenção forem atingidas.

---

## 11. Métricas e metas

| Métrica | Meta beta | Meta 6 meses pós-launch |
|---|---|---|
| Conversão início → resultado do teste | ≥60% | ≥70% |
| Taxa de compartilhamento do card | ≥25% | ≥30% |
| K-factor (convites por usuário) | ≥0,3 | ≥0,5 |
| Retenção D7 / D30 | 25% / 12% | 30% / 15% |
| DAU/MAU | ≥15% | ≥20% |
| Conversão free → premium | ≥2% | 3–5% |
| Custo de IA por MAU | < R$ 2 | < R$ 1,50 |
| CTR em links afiliados | ≥3% | ≥5% |

---

## 12. Orçamento estimado (primeiros 6 meses)

| Item | Custo |
|---|---|
| Ferramentas de dev (Cursor, Claude Pro, Figma) | R$ 500–1.000/mês |
| Apple Developer + Google Play | ~R$ 650 (único/ano) |
| Claude API (validação + dev + beta) | R$ 300–1.500/mês |
| OpenAI `gpt-image-1` (remoção de fundo) | R$ 100–600/mês |
| Supabase / PostHog / Sentry / RevenueCat / EAS | R$ 0 (free tiers) até o beta |
| Jurídico (termos + política LGPD) | R$ 2.000–5.000 (único) |
| Marketing de lançamento (micro-creators) | R$ 3.000–10.000 |
| **Total estimado** | **~R$ 15–35 mil em 6 meses** |

---

## 13. Riscos e mitigação no cronograma

| Risco | Gatilho | Ação |
|---|---|---|
| Análise de IA inconsistente | Concordância <60% na Fase 0 | Mais iterações de prompt; avaliar Google Vision para landmarks faciais |
| Atraso no cronograma | Fase 2 passa de S6 | Lançar o teste viral só na web primeiro; levar o card shareável nativo para depois do beta |
| Go/no-go negativo na S3 | Validação reprova | Pausar Fase 2, iterar prompt/posicionamento; fundação já feita é reaproveitada |
| Custo de IA alto | > R$ 3/MAU no beta | Reduzir resolução de imagem, cachear, apertar limites free, usar modelo menor para categorização |
| Rejeição nas lojas | Review negado | Reforçar consentimento de fotos, link de exclusão de conta, descrição clara do uso de IA |
| `gpt-image-1` altera as peças | Estampa/logo diferente em >10% das peças testadas | Trocar só a remoção de fundo por Remove.bg/Replicate |
| Aprovação de afiliados lenta | Sem aprovação até S10 | Lançar com links simples e ativar comissão depois |
| Retenção baixa pós-teste | D7 <15% | Priorizar outfit do dia e notificações; testar onboarding que já cadastra 5 peças |

---

## 14. Próximas ações (esta semana)

1. Montar o catálogo de 15–25 aesthetics em planilha/JSON.
2. Escrever e testar o prompt v1 com 3–5 pessoas.
3. Recrutar 20–30 pessoas para o teste manual.
4. Criar contas: Anthropic, OpenAI, Supabase, Apple Developer, Google Play; solicitar cadastro nos programas de afiliados.
5. Definir o preço do plano anual.
