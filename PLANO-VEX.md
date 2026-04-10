# Projeto Vex — Plano de Ação

**Sistema de vendas automatizadas inteligente via WhatsApp para o Dvelo**

> Documento vivo. Criado em 2026-04-10. Owner: Jhemyson.
> Este arquivo consolida todas as decisões discutidas em sessão de planejamento com Claude.
> Deve ser revisitado e atualizado ao final de cada fase.

---

## 0. Sumário executivo

O **Projeto Vex** é um novo módulo do ecossistema Dvelo cujo objetivo é **automatizar o ciclo completo de vendas via WhatsApp** — do primeiro contato com o lead até a geração do contrato — operando com um agente de IA que **aprende continuamente** com suas próprias conversas, por meio de reforço estruturado (revisão humana, RAG sobre conversas vencedoras, evals automáticos), sem depender de fine-tuning.

O sistema é desenhado como um **módulo robusto** seguindo as seis camadas canônicas (domínio, skills, integrações, dados, rotinas, observabilidade) e se integra ao stack existente Dvelo (agentes, scheduler, Evolution API, HubSpot, DocuSign, etc.) via **contratos event-driven**, não chamadas diretas entre agentes.

**Horizonte de entrega:** MVP conversando com leads reais em ~8 semanas. Funil completo em ~16 semanas. Loop de aprendizado contínuo daí em diante.

**Canal inicial:** WhatsApp via Evolution API (ativo hoje).
**Canais futuros:** Instagram DM, e-mail, web chat (fora do escopo da v1).

---

## 1. Mapeamento da conversa — o que já foi decidido

Esta seção documenta o contexto acumulado, pra não perdermos nada quando o contexto do modelo estourar.

### 1.1 Contexto do stack Dvelo atual

- **16 agentes** com domínios isolados: Clawdia, Flux, Atlas, Kai, Pulse, Sage, Pixel, Nex, Mentor, Oracle, Mako, Aria, Zara, Lex, Nova, Dex.
- **~112 skills** prefixadas por domínio (`mkt-`, `nex-`, `fin-`, etc.).
- **Rotinas automatizadas** via `make scheduler` (diárias, semanais, mensais), com dashboard consolidado.
- **Integrações ativas:** Google Calendar/Gmail (MCP), Linear, GitHub, Canva, Notion, Telegram, Computer Use, Discord, WhatsApp via **Evolution API**, Fathom, Todoist, Stripe, Omie, YouTube, Instagram, LinkedIn, Figma, HubSpot, DocuSign, Amplitude, Intercom.
- **CLAUDE.md** e `.claude/rules/` com integrations, routines, skills e agents bem estruturados.
- **Idioma de trabalho:** pt-BR. **Timezone:** America/Sao_Paulo.

### 1.2 Princípios arquiteturais estabelecidos

Um módulo robusto no Dvelo tem **seis camadas obrigatórias**. Se alguma falta, o módulo é frágil:

1. **Domínio (agente)** — um único owner conceitual, sem sobreposição.
2. **Skills** — verbos atômicos, prefixados, testáveis isoladamente.
3. **Integrações** — MCPs/APIs com credenciais, healthcheck, rate-limit e fallback.
4. **Dados (state)** — banco real, não memory de agente, pra estado operacional.
5. **Rotinas (triggers)** — por tempo, evento, comando ou outro agente.
6. **Observabilidade + guardrails** — logs, métricas, alertas, checkpoints humanos em ações irreversíveis.

**Três regras inegociáveis** pra escalar sem virar espaguete:

- **Contratos entre módulos, não chamadas diretas.** Agentes se comunicam via tabelas de estado (event-driven), nunca invocando skills internas uns dos outros.
- **Fonte única de verdade por entidade.** Lead mora num lugar só. Contrato mora num lugar só. Conversa mora num lugar só.
- **Idempotência em tudo que envolve dinheiro, mensagem ou contrato.** Toda ação externa tem chave de idempotência.

### 1.3 Decisões já tomadas em sessões anteriores

| Tema | Decisão | Motivo |
|---|---|---|
| **Separação de agentes** | Criar novo agente **Vex** (operador de conversa) além do **Nex** (orquestrador de pipeline) | Vex executa conversas; Nex planeja pipeline e forecast. Separação por função. |
| **"Treinamento" do modelo** | NÃO é fine-tuning. É **RAG + prompt evolution + evals + revisão humana** | Fine-tuning de Claude não é aberto, é caro, e envelhece. RAG sobre conversas vencedoras é superior pra este caso. |
| **State machine do funil** | Explícita no banco, não no prompt | Previsibilidade, debug, métricas por etapa. |
| **Tool use do Vex** | Conjunto pequeno e auditado de tools, sem nada irreversível sem aprovação | Segurança e controle de blast radius. |
| **Contratos** | Nunca enviados sem aprovação humana | Risco legal/financeiro. |
| **Cérebro de conhecimento** | Padrão **LLM Wiki** (Markdown linkado) em repositório **Git privado** como fonte de verdade; Obsidian desktop/mobile como viewer opcional em cima de um clone local; Obsidian Sync opcional pra conveniência pessoal | Robustez multi-agente + audit trail + CI/lint + zero lock-in, sem abrir mão da experiência humana de navegação. |
| **Cérebros** | Três cérebros separados: pessoal (Kai), operacional Dvelo (multi-agente) e comercial/vendas (Vex + Nex + Mako). Vex usa o cérebro comercial. | Separação por privacidade e escopo de leitura/escrita. |
| **TurboQuant (Google)** | **Fora de escopo.** Radar tecnológico. | Otimização de inferência só importa quando LLM roda por conta própria. Vex v1 usa Claude via API. |

### 1.4 Pendências em aberto (pra decidir antes de começar)

Estas perguntas precisam de resposta sua antes do início da Fase 0:

1. **Quem implementa?** Você sozinho com Claude Code, dev interno do Dvelo, ou freelancer?
2. **Budget de infra mensal** estimado. (Determina escolha entre managed DB vs self-hosted.)
3. **Volume esperado de leads/mês** nos primeiros 3 meses. (Dimensiona banco e custo de inferência.)
4. **Produto que o Vex vai vender primeiro.** (Vex precisa de um produto concreto pra treinar o prompt e a KB. Sugestão: começar por **Evolution API enterprise / suporte pago** ou o **produto com maior LTV**.)
5. **ICP (perfil de cliente ideal)** do produto escolhido — segmento, porte, dor primária. Vai virar critério de qualificação.
6. **Há histórico de conversas WhatsApp de vendas** que possam ser usadas como seed da KB comercial? (Se sim, é ouro. Acelera muito a Fase 3.)

---

## 2. Objetivo e escopo

### 2.1 O que o Vex deve fazer na v1

- **Receber leads** de múltiplas fontes (ads, formulários, indicação, inbound orgânico) via webhook único.
- **Enriquecer e qualificar** cada lead contra o ICP.
- **Fazer o primeiro contato** via WhatsApp (Evolution API) dentro de minutos, não horas.
- **Conduzir a conversa** pelo funil completo: descoberta → qualificação → proposta → negociação → fechamento.
- **Gerar e enviar proposta** em PDF profissional (skill `pdf`/`docx`).
- **Agendar reuniões** via Google Calendar quando necessário (handoff pra humano em casos de alto valor).
- **Preparar contrato** via Lex + DocuSign, sempre com aprovação humana antes do envio.
- **Atualizar HubSpot** como CRM canônico em cada transição de estágio.
- **Escalonar pra humano** quando detectar sinais de risco, confusão ou oportunidade de alto valor.
- **Registrar tudo** (mensagens, transições, decisões, tools invocadas) pra auditoria e aprendizado.
- **Aprender continuamente** via loop de revisão humana + RAG + evals.

### 2.2 O que NÃO está no escopo da v1

- Captação ativa e gestão de tráfego em tempo real (isso é o módulo do Mako — Fase 4, depende da v1 estar rodando).
- Geração automática de criativos (Fase 5).
- Canais fora do WhatsApp (Instagram DM, e-mail, chat web).
- Voz/áudio (Vex v1 é texto puro; se o lead mandar áudio, transcreve e responde texto).
- Venda de produtos complexos com muitas variações (começar por um produto claro).
- Cobrança automática (o Vex prepara o pagamento via Stripe link; a cobrança em si é Stripe).
- Fine-tuning de modelo próprio.
- Multi-idioma (v1 é pt-BR only; en-US quando houver ICP que justifique).

---

## 3. Arquitetura proposta

### 3.1 Visão geral (fluxo mental)

```
  [Fontes de lead]
   │ Ads (Meta/Google/TikTok)
   │ Formulários site
   │ Indicação/Inbound
   │ WhatsApp direto
   ▼
  [Webhook Receiver] ──► grava em tabela `leads` (status=new)
   │
   ▼
  [Worker de enriquecimento] ──► status=qualified | disqualified
   │ (Clearbit/Apollo/scrape leve)
   ▼
  [Vex — Agente de Conversa]
   │ lê Conversation state
   │ lê KB comercial (cérebro wiki)
   │ lê few-shot de conversas vencedoras (RAG)
   │ tool use disciplinado
   ▼
  ├─► [Evolution API] ──► WhatsApp do lead
  ├─► [HubSpot MCP] ──► sincroniza deal em cada transição
  ├─► [Google Calendar MCP] ──► agenda reunião quando aplicável
  ├─► [skill docx/pdf] ──► gera proposta
  ├─► [Stripe API] ──► gera payment link
  └─► [request_human] ──► Telegram do Jhemyson (escalação)
   │
   ▼
  [Deal fechado]
   │
   ▼
  [Lex + DocuSign] ──► contrato preparado, aguarda aprovação humana
   │
   ▼
  [Aria/Zara] ──► handoff pra onboarding/CS
   │
   ▼
  [Revisão humana + RAG update] ──► alimenta aprendizado do Vex
```

**Ponto crítico:** nenhum bloco acima chama outro diretamente por dentro. Tudo passa por estado no banco (`leads`, `conversations`, `deals`, `contracts`) + eventos. Isso é o que permite trocar o Vex v2 amanhã sem quebrar nada.

### 3.2 Componentes

| # | Componente | Tipo | Responsabilidade |
|---|---|---|---|
| 1 | **Webhook Receiver** | Serviço HTTP (FastAPI ou Node) | Recebe leads de qualquer origem, valida, deduplica, grava no banco com estado `new`. |
| 2 | **Banco operacional** | Postgres (Supabase ou Neon) | Fonte de verdade operacional. Tabelas: `leads`, `conversations`, `messages`, `deals`, `contracts`, `events`. |
| 3 | **Worker de enriquecimento** | Cron + skill `nex-enrich` | Processa leads `new`, classifica vs ICP, atualiza status. |
| 4 | **Vex — agente conversacional** | Novo agente Dvelo (`.claude/agents/vex.md`) | Operador de conversa. Lê state, compõe resposta, usa tools. |
| 5 | **Worker de mensageria** | Fila simples (pg LISTEN/NOTIFY ou Redis) | Processa mensagens WhatsApp uma por uma, roteia pro Vex, garante ordem. |
| 6 | **Cérebro comercial (wiki)** | Repo Git privado + Obsidian viewer | KB de produto, objeções, playbooks, casos vencedores, ICPs. |
| 7 | **RAG sobre conversas vencedoras** | pgvector + embeddings | Dada uma pergunta/objeção, busca respostas historicamente vencedoras. |
| 8 | **Evals harness** | Skill `skill-creator` + conjunto de 50 conversas-teste | Roda antes de cada mudança de prompt pra pegar regressão. |
| 9 | **Dashboard de operação** | HTML (templates Evolution existentes) | Leads ativos, pipeline, taxa de resposta, conversões por etapa, fila de review. |
| 10 | **Canal de escalação** | Telegram bot (já existe) | Pra `request_human`, aprovação de contrato, alertas de risco. |

### 3.3 Entidades e estado (schema inicial)

**`leads`**
- `id` (uuid)
- `phone` (único, canonical)
- `name`, `email`, `company`
- `source` (ad_meta, ad_google, form_site, referral, inbound_wa, ...)
- `source_metadata` (jsonb — campanha, criativo, UTMs)
- `icp_fit` (high | medium | low | unknown)
- `icp_reasons` (text)
- `status` (new | enriched | qualified | disqualified | in_conversation | won | lost)
- `funnel_stage` (discovery | qualifying | proposing | negotiating | closing | won | lost)
- `assigned_agent` (vex | human:@jhemyson | ...)
- `created_at`, `updated_at`, `last_interaction_at`
- `hubspot_id` (referência cross-system)

**`conversations`**
- `id`, `lead_id`
- `channel` (whatsapp | calendar_meeting | email)
- `started_at`, `last_message_at`
- `summary` (atualizada periodicamente pelo Vex)
- `outcome` (null | won | lost | escalated | stalled)
- `outcome_reason`

**`messages`**
- `id`, `conversation_id`
- `direction` (inbound | outbound)
- `sender` (lead | vex | human:@jhemyson)
- `content`, `content_type` (text | image | audio_transcribed | doc)
- `raw_payload` (jsonb)
- `created_at`
- `llm_metadata` (jsonb — tools usadas, tokens, latência, modelo)

**`deals`**
- `id`, `lead_id`, `hubspot_id`
- `product`, `amount`, `currency`
- `stage`, `probability`
- `proposal_url` (PDF gerado)
- `payment_link` (Stripe)
- `created_at`, `closed_at`
- `outcome` (won | lost), `outcome_reason`

**`contracts`**
- `id`, `deal_id`
- `docusign_envelope_id`
- `status` (draft | awaiting_human_approval | sent | signed | rejected)
- `approved_by` (human username)
- `drafted_at`, `sent_at`, `signed_at`

**`events`** (append-only, log auditável)
- `id`, `entity_type`, `entity_id`
- `actor` (vex | human:X | system)
- `event_type`, `payload` (jsonb)
- `created_at`

Toda transição de estado grava um evento. Isso é a base da observabilidade e do debug.

---

## 4. State machine do funil

### 4.1 Estágios explícitos

| Estágio | Objetivo do Vex | Skills correspondentes | Transição de saída |
|---|---|---|---|
| **discovery** | Entender quem é o lead, qualificar interesse, mapear dor | `sell-discovery`, `sell-qualify` | → qualifying (se demonstra interesse e fit) |
| **qualifying** | Confirmar ICP fit, budget, decisor, timing (BANT leve) | `sell-qualify` | → proposing (se qualificado) ou → lost (se desqualifica) |
| **proposing** | Apresentar proposta adequada ao caso | `sell-propose`, `pdf:create-proposal` | → negotiating (se há interesse) ou → lost |
| **negotiating** | Lidar com objeções, ajustar proposta, fechar | `sell-negotiate`, `sell-handle-objection` | → closing (se aceito) ou → lost |
| **closing** | Confirmar fechamento, gerar pagamento, iniciar contrato | `sell-close`, `stripe-create-link` | → won (se pago/contrato iniciado) |
| **won** | Handoff pra onboarding | `sell-handoff-cs` | (terminal) |
| **lost** | Registrar motivo, possível nurturing futuro | `sell-register-loss` | (terminal, mas pode voltar pra discovery após X meses) |

Cada transição **é explícita** e decidida pelo Vex via tool `transition_funnel_stage(new_stage, reason)`. **Nada de inferir estágio a partir do prompt.** Isso dá previsibilidade e métrica por etapa.

### 4.2 Guardrails por estágio

- **discovery/qualifying**: sem compromisso, sem preço, sem proposta. Se lead pedir preço cedo, responder com descoberta primeiro.
- **proposing**: preço mínimo configurável por produto. Vex não pode oferecer desconto acima de X% sem escalar.
- **negotiating**: escalada automática pra humano se desconto > X%, se cliente mencionar competidor específico importante, ou se conversa passa de N mensagens sem avanço.
- **closing**: contrato **nunca** é enviado sem aprovação humana. Sempre.
- **qualquer estágio**: detecção de palavras-chave sensíveis (reclamação, ameaça de processo, reembolso) → escalação imediata.

---

## 5. Loop de aprendizado (reforço + autocorreção)

Esta é a parte que torna o Vex melhor com o tempo. Detalhada porque foi o pedido explícito do Jhemyson.

### 5.1 Por que não é fine-tuning

Já decidido em conversa anterior, recapitulando por clareza:

- Fine-tuning do Claude não está aberto universalmente, custa caro, envelhece a cada release de modelo base.
- O que entrega 90% do benefício com 10% do custo é: **RAG + prompt evolution + evals + feedback humano**.
- Fine-tuning só entra em consideração se/quando houver um componente de **classificação de alto volume** (ex: roteador de intenção) em modelo aberto. Mesmo assim, é Fase 7+.

### 5.2 Coleta estruturada de outcomes

Toda conversa encerrada (won, lost, escalated, stalled) gera um **registro de outcome**:

- Resultado (won/lost/escalated/stalled)
- Motivo (texto curto, categorizado: price | fit | timing | competitor | unresponsive | confusion | other)
- Ponto de falha (se perdeu, em qual estágio caiu)
- Aprendizado candidato (texto livre, o que a conversa ensina)

O Vex propõe o registro ao final da conversa; humano revisa em fila semanal.

### 5.3 RAG sobre conversas vencedoras

- Cada mensagem de conversa **won** é indexada por embedding (OpenAI `text-embedding-3-large` ou equivalente) + metadata (estágio do funil, objeção tratada, produto, ICP).
- Quando o Vex recebe uma pergunta/objeção nova, o worker busca as 5 respostas semanticamente mais próximas de conversas vencedoras **no mesmo estágio e ICP**.
- Essas respostas entram no prompt como exemplos "o que funcionou antes em casos parecidos".
- **Isso é atualização contínua sem re-treinar nada.** Cada nova venda fechada enriquece a base na mesma hora.

### 5.4 Revisão humana (o coração do reforço)

- **Fila diária de review**: toda conversa `lost` + amostra de conversas `won` aparece num painel.
- Humano marca: "aqui o Vex errou por X" ou "aqui o Vex acertou por Y".
- Correções viram uma de três coisas:
 1. **Regra explícita no prompt** — se é universal (ex: "nunca prometer prazo menor que 5 dias úteis").
 2. **Exemplo negativo no few-shot** — se é situacional (ex: "quando cliente pergunta X, não responder Y").
 3. **Atualização da KB no cérebro comercial** — se é informação de produto faltando.
- Meta: ≤15min/dia de revisão humana. Se passar disso, algo está errado (prompt ruim, KB incompleta, product-market fit).

### 5.5 Evals automáticos

- Conjunto-base de **~50 conversas-teste** com respostas esperadas (não literais, mas com critérios verificáveis).
- Critérios cobrem: qualificação correta, objeção tratada, tom apropriado, tool certa invocada, transição de estágio correta, guardrails respeitados.
- **Rodar antes de qualquer mudança de prompt do Vex**. Mudança só sobe se não regrediu em nenhum teste crítico.
- Rodar diariamente em produção como healthcheck (detecta drift de modelo base).
- Skill base: `skill-creator` já tem infra de evals; estender pro caso Vex.

### 5.6 Métricas de aprendizado

- **Taxa de escalação pra humano** (deve cair com o tempo; se sobe, Vex está pior)
- **Conversão por estágio** (onde o funil está vazando)
- **Tempo médio até `won`** (eficiência do ciclo)
- **CSAT implícito** (cliente responde rápido? abandona? pede humano?)
- **Drift de evals** (a nota agregada dos 50 testes ao longo do tempo)

---

## 6. Stack técnica recomendada

### 6.1 Decisões de tecnologia

| Camada | Tecnologia | Justificativa |
|---|---|---|
| LLM do Vex | **Claude via API** (Sonnet 4.6 ou Opus 4.6 pra casos complexos) | Qualidade de conversa em pt-BR, tool use robusto, já é o stack do workspace |
| Linguagem do runtime | **Python** (FastAPI + asyncio) ou **Node/TypeScript** | Escolha do time. Python se prioriza integração rápida com data/ML; Node se prioriza unificação com outros serviços |
| Banco | **Postgres** (via Supabase ou Neon) + `pgvector` pra embeddings | Gratuito até volume, managed, backup automático, pgvector elimina infra extra pra RAG |
| Fila de mensagens | **Postgres LISTEN/NOTIFY** (v1) → Redis Streams (quando volume exigir) | Simples no início, escalável depois |
| Canal WhatsApp | **Evolution API** (já existe, é produto Dvelo) | Controle total, zero custo adicional |
| CRM canônico | **HubSpot** (MCP ativo) | Já conectado, é o sistema canônico de pipeline |
| Agendamento | **Google Calendar** (MCP ativo) | Já conectado |
| Documentos | **Skills `docx` / `pdf`** (oficiais Anthropic) | Qualidade profissional validada |
| Contratos | **DocuSign** (MCP ativo) | Já conectado |
| Pagamento | **Stripe** (API ativa) | Já conectado |
| Embeddings | **OpenAI text-embedding-3-large** ou **Voyage AI** | Custo baixo, qualidade boa pra pt-BR |
| Knowledge base | **Repositório Git privado** + Obsidian viewer | Decisão da Fase Wiki (sessão anterior) |
| Observabilidade | **Grafana + Loki/Prometheus** ou **Axiom** ou **Baselime** | A definir por budget; pra v1 basta log estruturado em arquivo + dashboard HTML |
| CI/CD | **GitHub Actions** (repo já na Evolution) | Consistente com o resto do Dvelo |
| Deploy do receiver/workers | **Fly.io** ou **Railway** ou VPS próprio | A definir por budget |
| Escalação | **Telegram bot Dvelo** (já existe) | Zero custo adicional |

### 6.2 Integrações que precisam ser configuradas (novas ou ajustadas)

- Webhook Evolution API → Receiver Vex (bi-direcional)
- HubSpot MCP → sincronização bidirecional de deal
- pgvector no Postgres escolhido
- Telegram bot → novo comando `/vex` pra aprovar contratos e responder escalações
- Evolution Dashboard (HTML) → novo widget "Vex Pipeline"

---

## 7. Roadmap por fases

Cada fase tem **entrada clara, saída clara, critério de conclusão e owner**. Se alguma fase não passar no critério, não avança pra próxima.

### 🟦 Fase 0 — Fundação (2 semanas)

**Objetivo:** tirar as decisões em aberto, preparar o terreno.

**Entregas:**
1. **ADR formal** (skill `engineering:architecture`) documentando: separação Vex/Nex, Claude API como LLM, Postgres como state store, Git como wiki, state machine do funil, política de guardrails. ~3-5 páginas.
2. **System design doc** (skill `engineering:system-design`) com diagramas, schema completo do banco, contratos entre módulos, fluxo de mensageria. ~10-15 páginas.
3. **Respostas às pendências abertas** (ver seção 1.4): implementador, budget, volume esperado, produto inicial, ICP, histórico.
4. **Schema v1 do cérebro comercial** (`wiki.md`): convenções, templates de página, política de ownership, formato do log, workflow de ingest. Seed manual de ~10 páginas-âncora.
5. **Repositório Git criado** (`dvelo-brain` ou nome equivalente) com estrutura inicial do wiki.
6. **Novo agente Vex**: arquivo `.claude/agents/vex.md` com personalidade, domínio, anti-patterns, memory path. Command `/vex`.
7. **Skill base `sell-*`**: esqueletos vazios pras skills do funil (`sell-discovery`, `sell-qualify`, `sell-propose`, `sell-negotiate`, `sell-close`, `sell-handle-objection`, `sell-register-loss`, `sell-handoff-cs`).

**Critério de conclusão:** Jhemyson revisou e aprovou ADR + system design. Repo criado. Agente Vex declarado. Todas as decisões pendentes respondidas.

**Sem esta fase concluída, Fase 1 NÃO começa.**

---

### 🟦 Fase 1 — MVP do Vex (4 semanas)

**Objetivo:** primeiro lead real conversando com o Vex via WhatsApp, cobrindo **só os estágios discovery + qualifying**. O resto do funil ainda é humano.

**Entregas:**
1. **Banco Postgres provisionado** com schema das 6 tabelas.
2. **Webhook Receiver** em FastAPI/Node, rodando em produção (Fly.io/Railway).
 - Endpoint `POST /leads` aceitando payload canônico.
 - Dedupe por telefone.
 - Grava `status=new` e dispara worker.
3. **Worker de enriquecimento** (v1 simples): classifica ICP via skill `nex-enrich` (primeiro sem Clearbit/Apollo — usa só o que veio no payload + regras).
4. **Integração Evolution API bidirecional**:
 - Inbound: webhook do Evolution → tabela `messages` → fila.
 - Outbound: worker consome fila → chama Evolution pra enviar.
5. **Vex v0 rodando** com skills `sell-discovery` e `sell-qualify` funcionais.
 - Prompt base escrito pelo Jhemyson + Claude, revisado.
 - Tool use: `transition_funnel_stage`, `request_human`, `send_message`, `update_lead`.
 - Sem RAG ainda (isso é Fase 3).
6. **Escalação pra Telegram** funcionando — `request_human` cai no canal Dvelo com contexto completo.
7. **Dashboard v0** (HTML): pipeline atual, conversas ativas, fila de review, últimos eventos.
8. **Testes manuais**: Jhemyson (ou alvo de teste) fingindo ser lead, fazendo 10+ conversas end-to-end, documentando quebras e aprendizados.

**Critério de conclusão:** pelo menos **5 leads reais** conversaram com o Vex sem intervenção humana nos estágios discovery+qualifying. Nenhum bug crítico aberto. Escalação funciona.

**Guardrail importante:** nesta fase o Vex **não envia proposta**, **não gera contrato**, **não promete preço**. Ao chegar em `proposing`, escala pra humano. Isso limita risco enquanto aprendemos.

---

### 🟦 Fase 2 — Funil completo (4-6 semanas)

**Objetivo:** Vex cobre o funil inteiro até closing, com handoff humano para aprovação final do contrato.

**Entregas:**
1. Skills `sell-propose`, `sell-negotiate`, `sell-close`, `sell-handle-objection` funcionais.
2. **Geração de proposta em PDF** via skill `pdf` — template Dvelo com dados do deal.
3. **Integração HubSpot**: cada transição de estágio sincroniza um deal no HubSpot. HubSpot continua sendo o CRM canônico.
4. **Agendamento de reuniões** via Google Calendar quando Vex detecta alto valor ou dúvida complexa.
5. **Geração de link Stripe** pra fechamento.
6. **Handoff pro Lex**: ao chegar em `won`, Lex prepara contrato via DocuSign (ver Fase 6). Sempre aguarda aprovação humana.
7. **Guardrails de preço** implementados (desconto máximo, escalação automática).
8. **Dashboard v1**: conversões por estágio, deal size médio, tempo médio por etapa.

**Critério de conclusão:** pelo menos **10 deals fechados** (won) com Vex operando 100% do funil até aprovação humana do contrato. Taxa de escalação desnecessária abaixo de 30%. Zero envio de contrato sem aprovação humana.

---

### 🟦 Fase 3 — Loop de aprendizado (contínuo, começa na Fase 2)

**Objetivo:** Vex fica mensuravelmente melhor com o tempo.

**Entregas:**
1. **pgvector habilitado** no Postgres.
2. **Worker de embedding**: toda mensagem de conversa `won` vira embedding indexado.
3. **Retrieval em runtime**: antes de responder, Vex busca top-5 respostas vencedoras similares e injeta como few-shot.
4. **Fila de revisão humana** no dashboard: todas as `lost` + amostra de `won`. Interface pra marcar "acerto/erro + por quê".
5. **Sistema de evals**: 50 conversas-teste cadastradas. Harness roda em CI antes de mudanças de prompt. Nota agregada publicada diariamente no dashboard.
6. **Rotina semanal `make vex-review`**: gera relatório de aprendizado da semana. Sugere mudanças de prompt/KB baseadas em padrões de falha.
7. **KB comercial (cérebro wiki)** sendo atualizado automaticamente: conversas vencedoras viram páginas "caso de sucesso"; objeções recorrentes viram páginas de playbook.

**Critério de conclusão:** ciclo fechado — mudanças de prompt passam por evals; conversas `lost` viram aprendizado revisável; métricas de conversão por estágio sobem mês a mês.

---

### 🟦 Fase 4 — Captação (integração com Mako) (4 semanas)

**Objetivo:** leads entram sozinhos no funil via ads pagos gerenciados com IA.

**Entregas:**
1. **Integrações novas**: Meta Ads API, Google Ads API, TikTok Ads API (gap hoje).
2. Skills Mako: `mkt-campaign-plan`, `mkt-audience-define`, `mkt-campaign-launch`, `mkt-campaign-optimize`.
3. **Rotina de otimização**: a cada 15-30min, Mako lê métricas de campanhas, ajusta bid/budget/criativos dentro de guardrails.
4. **Guardrails de orçamento enforced no código** (não no prompt): limite diário/semanal por campanha, hard stop se ROAS < X.
5. **Conexão captação → Vex**: formulário de lead do Meta/Google Ads vira webhook → `POST /leads` do receiver Vex.
6. **Dashboard v2**: funil completo — do clique até o contrato assinado, com CAC/LTV por origem.

**Critério de conclusão:** CAC mensurável e previsível por canal. Lead de ad cai no Vex dentro de 1min. Mako opera campanhas sem intervenção humana em ações de baixo risco.

---

### 🟦 Fase 5 — Criativos automatizados (2-4 semanas)

**Objetivo:** Mako + Pixel geram criativos (copy + imagem) pras campanhas sem intervenção humana, com review obrigatório antes de subir.

**Entregas:**
1. Skills `mkt-creative-generate`, `mkt-creative-variant`, `mkt-creative-review` funcionais.
2. Integração de geração de imagem (Midjourney/SDXL/Nano Banana — decidido por budget e estética desejada).
3. Integração Canva/Figma pra finalização e templates de marca.
4. **Review obrigatório**: nenhum criativo sobe pro ar sem passar por `mkt-creative-review` — verifica brand guidelines, compliance, match com brief. **Esse checkpoint não é negociável.**
5. A/B test automatizado: Mako gera N variações, roda, escolhe vencedor, mata perdedores.

**Critério de conclusão:** Mako gera criativos aprovados automaticamente em >70% dos casos. ROAS médio mantém ou melhora vs criativos manuais.

---

### 🟦 Fase 6 — Contratos automatizados (Lex) (2 semanas)

**Objetivo:** geração de contrato é automática; envio **sempre** passa por aprovação humana.

**Entregas:**
1. Skill `legal-contract-draft` (provavelmente já existe em Lex): preenche template a partir de dados do deal.
2. Skill `legal-contract-review`: checagem de consistência, cláusulas sensíveis, valores corretos.
3. Integração DocuSign: cria envelope, **estado `awaiting_human_approval`**.
4. Notificação Telegram pro Jhemyson: "Contrato pronto pra revisão, link X. Responda /approve ou /reject."
5. Só após approve humano: DocuSign envia ao cliente.
6. Rastreamento até assinatura.

**Critério de conclusão:** ciclo fechado. Zero contratos enviados sem aprovação. Tempo médio entre deal `won` e contrato aprovado cai de horas pra minutos.

---

### 🟦 Fase 7 — Observabilidade, escala e radar (contínuo)

**Objetivo:** sistema maduro operando sem surpresas, com visibilidade total.

**Entregas contínuas:**
1. **Dashboard consolidado Vex** integrado ao `make dashboard` existente.
2. **Healthcheck de cada componente** rodando, alertando no Telegram.
3. **Custo por lead / custo por deal** tracking contínuo.
4. **Eval drift detection**: se média dos evals cai X% em 7 dias, alerta automático.
5. **Radar tecnológico**: página no wiki listando coisas tipo TurboQuant, novos modelos, novas técnicas de RAG. Revisada mensalmente.
6. **Revisão trimestral do scorecard de maturidade** do próprio Vex (usar o scorecard proposto em sessão anterior).

**Indicadores de que dá pra escalar outros canais (Instagram DM, email, web chat):** volume WhatsApp acima da capacidade atual e métricas estáveis no WhatsApp por 3 meses.

---

## 8. Riscos e mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Vex promete algo que Dvelo não entrega | Médio | Alto | Guardrails no prompt + lista de "nunca prometer X" auditada; revisão humana obrigatória em closing |
| Lead reclama de "falar com robô" | Alto | Médio | Ser transparente ("sou assistente IA do time Dvelo, posso te conectar com humano a qualquer momento"). Escalação imediata quando pedido. |
| Custo de token explode | Médio | Alto | Cache de respostas frequentes, resumos de contexto em vez de full history, escolher Sonnet vs Opus por estágio do funil |
| Evolution API cai | Baixo | Alto | É seu produto — você controla. Mas ter fallback pra notificação ao humano quando cair. |
| LGPD — dados de lead em múltiplos sistemas | Médio | Alto | Lex faz review da arquitetura de dados. Direito ao esquecimento via tool dedicada. Criptografia at-rest no Postgres. |
| Contrato enviado errado | Baixo | Crítico | Aprovação humana obrigatória. Dupla checagem de valores via skill `legal-contract-review`. |
| Modelo base (Claude) muda de comportamento em release | Médio | Alto | Evals rodando diariamente pegam drift. Prompt versionado no Git, rollback imediato. |
| Concorrência no banco (múltiplas msgs do mesmo lead ao mesmo tempo) | Alto | Médio | Fila por `lead_id` (serialização). Lock otimista no banco. |
| Vex entra em loop respondendo a si mesmo | Baixo | Alto | Limite de N mensagens outbound seguidas sem inbound. Healthcheck pega isso. |
| Handoff pra humano falha (ninguém vê) | Médio | Alto | Escalação dupla: Telegram + e-mail se não houver ack em X minutos. SLA de resposta interno. |

---

## 9. Métricas de sucesso

### 9.1 Métricas operacionais (diárias)

- **Leads recebidos** (total e por fonte)
- **Taxa de first-touch dentro de 5min** (alvo: >95%)
- **Conversas ativas** no momento
- **Mensagens processadas / hora**
- **Latência média de resposta do Vex** (alvo: <30s)
- **Taxa de escalação pra humano** (alvo inicial: <40%; meta 6 meses: <20%)
- **Uptime dos componentes**

### 9.2 Métricas de funil (semanais)

- **Conversão por estágio** (discovery→qualifying→proposing→negotiating→closing→won)
- **Tempo médio por estágio**
- **Deal size médio**
- **Win rate global**
- **Taxa de desqualificação precoce** (sinal de ICP correto)
- **Motivos de loss** (categorizados)

### 9.3 Métricas de aprendizado (mensais)

- **Nota agregada dos evals** (tendência)
- **% de correções humanas que viraram regra/exemplo/KB**
- **Crescimento da KB comercial** (páginas adicionadas)
- **Redução na taxa de objeções repetidas não resolvidas**

### 9.4 Métricas de negócio

- **CAC por canal** (quando Fase 4 estiver ativa)
- **LTV:CAC** (Flux já tem infra pra isso)
- **Receita atribuída ao Vex**
- **Horas humanas economizadas/semana** (estimativa baseada em tempo médio por conversa manual pré-Vex)

---

## 10. Próximos passos imediatos (esta semana)

Em ordem de dependência. Não faça o passo N+1 sem o N pronto.

1. **Ler este documento inteiro** e marcar pontos discordantes ou dúvidas. Este é o pacto.
2. **Responder as 6 pendências** da seção 1.4 (implementador, budget, volume, produto inicial, ICP, histórico).
3. **Agendar 90min de foco** pra Claude escrever a **ADR formal** (skill `engineering:architecture`) baseada neste plano.
4. **Criar o repo `dvelo-brain`** no GitHub privado, vazio, pra receber o wiki comercial.
5. **Rascunhar 3-5 páginas-âncora** manualmente do wiki comercial: `index.md`, `produto-[nome].md`, `icp.md`, `objecoes-comuns.md`, `log.md`. Não precisa ter conteúdo profundo — só estrutura.
6. **Criar `.claude/agents/vex.md`** com persona, domínio, anti-patterns e tool list inicial (mesmo que vazia). Command `/vex` no `.claude/commands/`.
7. **Provisionar Postgres** (Supabase grátis resolve pra MVP): criar instância, rodar migration inicial com as 6 tabelas.
8. **Começar Fase 1** oficialmente, com data de início registrada no log.

---

## 11. Perguntas em aberto que não consigo responder sozinho

Preciso da sua resposta nestas antes de avançar pra Fase 0 com tudo:

1. Quem vai implementar o webhook receiver e workers? (você solo, dev interno, freelancer?)
2. Qual stack de runtime prefere — Python ou Node?
3. Qual é o **produto** que o Vex vai vender primeiro? (Evolution enterprise? Suporte? EVO-METHOD? Consultoria?)
4. Existe histórico de conversas WhatsApp de vendas que eu possa usar como seed?
5. Qual o budget de infra mensal aceitável? (define Supabase free vs Neon paid vs self-hosted)
6. Preferência de hosting pros serviços? (Fly.io, Railway, VPS próprio, AWS?)
7. Você quer que eu já comece escrevendo a **ADR** e o **system design doc** na próxima sessão, ou prefere alinhar por cima antes?

---

## 12. Histórico de revisões

| Data | Autor | Mudança |
|---|---|---|
| 2026-04-10 | Jhemyson + Claude | Criação inicial, consolidando 10+ turnos de conversa de planejamento |

---

> **Como este documento deve ser usado:**
> Este é um documento vivo. Ao fim de cada fase, atualize o histórico de revisões, marque a fase como concluída, ajuste o que aprendeu. Quando o contexto do Claude estourar em sessões futuras, **este arquivo é o ponto de sincronização** — começar qualquer nova conversa com "leia `PLANO-VEX.md`" reestabelece todo o contexto necessário.
