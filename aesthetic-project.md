# Aesthetic Finder — Conceito, Features e Stack Técnica
 
## 1. Conceito
 
App mobile de descoberta e manutenção de identidade estética (aesthetic) pessoal, usando IA para triangular três camadas:
 
1. **Camada biológica** (fixa): coloração pessoal, formato de rosto, silhueta corporal → define o que *favorece* a pessoa
2. **Camada cultural** (escolhida): aesthetic de internet (softboy, coquette, clean girl, dark academia, cottagecore, Y2K, whimsigothic, etc.) → define a *linguagem visual* que a pessoa quer falar
3. **Camada contextual** (variável): clima, ocasião, guarda-roupa disponível, orçamento → define o *que é viável agora*
A promessa única do produto: nenhum concorrente casa essas três camadas. Os apps existentes fazem *ou* análise biológica tradicional (linguagem de consultoria de imagem dos anos 2000), *ou* conteúdo de aesthetic no TikTok sem personalização. Este app diz "você é softboy *para o seu rosto, coloração e silhueta específicos*".
 
## 2. Objetivo
 
- **Curto prazo (6-12 meses):** validar hipótese de viralidade do teste de aesthetic como lead magnet + validar retenção via guarda-roupa digital + outfit do dia + eventos
- **Médio prazo (12-24 meses):** chegar a 100k usuários ativos mensais, R$ 100-150k MRR entre assinaturas (R$ 19,90/mês) e comissão de afiliados
- **Longo prazo:** ser o SO de identidade estética da Gen Z brasileira, expandir para camada B2B (API para e-commerces) ou vertical específica
## 3. Público-alvo
 
- Gen Z e millennials jovens (16-30 anos)
- Interessados em moda, autoexpressão e cultura de internet
- Já familiarizados com linguagem de aesthetics do TikTok/Pinterest
- Brasil como mercado inicial (depois expansão LATAM e global)
## 4. Modelo de monetização
 
Híbrido de três camadas:
 
- **Assinatura premium** (R$ 14,90-29,90/mês): análises ilimitadas, try-on virtual, guarda-roupa sem limite, eventos ilimitados, lembretes
- **Comissão de afiliados**: links em peças sugeridas via Amazon Afiliados, Awin, Rakuten, Lomadee, LTK-style para creators, deals diretos com marcas DTC
- **B2B futuro**: dados agregados anônimos vendidos para marcas de moda
Freemium: 1 análise de aesthetic gratuita, 1 evento planejado por mês, sem try-on, sem lembretes.
 
## 5. Features do MVP (v1)
 
1. **Teste de aesthetic (onboarding viral)**
   - 2-3 fotos (rosto, corpo inteiro, opcional ambiente)
   - 5-6 perguntas rápidas (gosto musical, vibe, referências)
   - Resultado em 30-60s: aesthetic principal + 2 secundárias + card shareável (paleta, celebridades-referência, playlist Spotify)
   - Marca d'água discreta no card para viralização via story
2. **Análise biológica**
   - Coloração pessoal: subtom (quente/frio/neutro), intensidade, contraste, paleta sazonal
   - Formato de rosto: oval, redondo, quadrado, coração, longo, diamante
   - Silhueta corporal: proporções e onde equilibrar volume
3. **Guarda-roupa digital**
   - Foto de peça → remoção de fundo + categorização automática via IA
   - Import opcional via histórico de compras no email (Shein, Amazon, Mercado Livre) para alimentar rápido
   - "Custo por uso" de cada peça (quantas vezes usou × preço)
4. **Outfit do dia**
   - Clima (API) + agenda (Google Calendar opcional) + guarda-roupa → 2-3 sugestões
   - Usa peças que a pessoa já tem como prioridade
   - Se faltar peça, sugere compra com link afiliado
   - Push notification às 7h
5. **Planejamento de eventos**
   - Tipo, data, local, dress code, orçamento, observações
   - 3 opções de look completo com justificativa
   - Marcação do que já tem (✓) vs. o que precisa comprar
   - Lista de compras consolidada
   - Contagem regressiva + lembretes
6. **Feed de descoberta com afiliados**
   - Rola estilo TikTok, cada item é um look (foto + peças com tags clicáveis)
   - Mistura creators reais, produtos de parceiros, looks gerados
   - "Salvar no moodboard" e "ver em mim" (try-on, v2)
## 6. Roadmap pós-MVP
 
**v2 (mês 6-9):**
- Try-on virtual (geração de imagem da pessoa vestindo a peça)
- Modo creator/afiliados estilo LTK
- Check-in trimestral de evolução da aesthetic
**v3 (mês 10+):**
- Deals diretos com marcas DTC brasileiras
- Comunidade/moodboards compartilháveis
- Expansão B2B (API para e-commerces)
## 7. Features cortadas do MVP (por escopo, não por falta de valor)
 
- Análise de saúde da pele (acne, rugas) — foge do escopo, é skincare, dado sensível
- Comunidade/chat entre usuários — moderação é inferno na v1
- Chatbot de moda genérico — todo app tem, diferencia pouco
- Try-on virtual na v1 — adiciona custo de GPU e latência antes de validar retenção
## 8. Stack técnica
 
### Plataforma
 
- **App mobile nativo via Expo + React Native** (iOS + Android com um código só)
- **Site enxuto** complementar: landing do teste viral (sem precisar instalar) + páginas SEO por aesthetic ("o que é softboy", "guia clean girl")
### Versões e ferramentas essenciais (v1)
 
| Camada | Serviço | Versão / Plano | Função |
|---|---|---|---|
| App framework | Expo SDK | 54+ (nov 2026) | Managed workflow, hot reload |
| Linguagem | TypeScript | 5.6+ | Tipagem |
| UI | React Native | 0.76+ (New Architecture) | Componentes mobile |
| Build e deploy | EAS (Expo Application Services) | Plano Free | Geração .ipa e .aab na nuvem |
| Backend (banco, auth, storage, functions) | Supabase | Plano Free inicial, Pro US$ 25/mês após ~5-10k MAU | Postgres + Auth + Storage + Edge Functions |
| IA de análise e texto | Claude API (Anthropic) | claude-sonnet-5-5 (padrão) | Análise de aesthetic, coloração, rosto, categorização, recomendações |
| Pagamento/assinatura | RevenueCat | Grátis até US$ 2,5k MRR | Abstrai App Store + Play Store + Stripe |
| Analytics de produto | PostHog | Grátis até 1M eventos/mês | Funil, retenção, A/B test |
| Monitoramento de erros | Sentry | Grátis até 5k erros/mês | Crash reports |
| Push notifications | Expo Notifications | Grátis | Alertas do outfit do dia e lembretes |
| Afiliados | Amazon Afiliados, Awin, Lomadee, Rakuten | Pay-per-sale | Comissão em compras |
| Clima | OpenWeather ou Climatempo API | Free tier | Input do outfit do dia |
 
### Ferramentas especializadas opcionais (v2+)
 
Quando feature específica justificar o custo e complexidade adicionais:
 
| Ferramenta | Função | Quando adicionar |
|---|---|---|
| **OpenAI gpt-image-1** | Geração de imagem para try-on virtual, moodboards | Quando try-on virtual for prioridade (v2) |
| **Replicate** (IDM-VTON, CatVTON, OOTDiffusion) | Try-on virtual especializado, mais fiel que gpt-image-1 | Se gpt-image-1 for insuficiente em preservação de peça |
| **Google Vision API / AWS Rekognition** | Detecção específica de formato de rosto, landmarks faciais | Se precisão do Claude não bastar |
| **Remove.bg API** | Remoção de fundo dedicada e rápida | Se a remoção via Claude ficar lenta/cara no guarda-roupa |
| **Segment Anything (SAM) via Replicate** | Segmentação precisa de peças em fotos | Se o catálogo visual precisar recortes perfeitos |
| **Inngest ou Trigger.dev** | Orquestração de jobs serverless (fila de processamento) | Quando pipelines longas (import em massa de guarda-roupa) estourarem o limite das Edge Functions |
| **pgvector (via Supabase)** | Busca vetorial semântica para "ache looks parecidos" | Quando feed precisar de recomendação mais sofisticada |
| **Convex** | Alternativa a Supabase com realtime nativo mais robusto | Se Supabase virar gargalo de realtime no feed |
| **ElevenLabs** | Voz sintética para conteúdo narrado (reels, tutoriais) | Se decidir entrar em conteúdo em vídeo |
| **Mux ou Cloudflare Stream** | Hospedagem e streaming de vídeo | Se o feed evoluir para vídeo (looks em movimento) |
 
### Custo estimado pra operar
 
- **Pré-usuários (dev):** R$ 500-1000/mês em ferramentas de dev (Cursor, Claude Pro, Figma, etc.)
- **Até 5k usuários ativos mensais:** R$ 200-2000/mês dependendo do uso de IA
- **5k-50k usuários ativos:** R$ 2000-15000/mês (Supabase Pro + aumento de chamadas IA + try-on se ativo)
### Prazo de desenvolvimento do MVP
 
- **Solo founder codando com IA (Cursor, Claude):** 4-5 meses
- **Freelancer sênior React Native contratado:** 3-4 meses, R$ 25-40k pelo MVP + R$ 5-10k/mês manutenção
- **Agência pequena:** 2-3 meses, R$ 80-150k pelo MVP
## 9. Principais riscos
 
- **Retenção após o teste viral.** Mitigação: features de uso diário (outfit do dia) e de alto valor pontual (eventos).
- **Custo de IA escalando antes da receita.** Mitigação: limites generosos no free + conversão clara para premium.
- **Concorrência de players maiores** (Styllo, Style DNA, Acloset, GoStyle). Mitigação: linguagem de aesthetics da Gen Z + camada biológica, combinação que nenhum deles faz.
- **Privacidade de fotos de rosto** (dado sensível pela LGPD). Mitigação: termo de uso claro, RLS no Supabase, política de retenção e deleção por solicitação.
- **Mudança de trends** (aesthetic que dominou hoje some em 2 anos). Mitigação: sistema é agnóstico ao trend, basta atualizar o catálogo de aesthetics.
## 10. Próximos passos
 
1. Validar interesse com teste manual: fazer 20 análises de aesthetic manualmente via Claude pra amigos/network e medir engajamento
2. Protótipo em Figma do fluxo de onboarding + resultado
3. Decidir modelo de execução: solo + IA, freelancer, agência
4. Setup inicial: criar contas de Supabase, RevenueCat, Anthropic, PostHog, EAS
5. Desenvolver MVP seguindo o escopo acima
6. Soft launch com beta fechado (TestFlight + Play Store Internal Testing) para 100-500 usuários
7. Iterar baseado em métricas de retenção (DAU/MAU) e conversão para premium
 