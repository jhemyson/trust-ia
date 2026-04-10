# Visão Geral dos Agentes

Os agentes são o núcleo do Dvelo IA. Cada agente é uma persona de IA especializada com domínio próprio, system prompt, skills e memória persistente.

## O Que é um Agente?

Um agente é um arquivo markdown em `.claude/agents/` que contém:

- **Frontmatter** com metadados (nome, descrição, modelo, cor, escopo de memória)
- **System prompt** que define a identidade, as responsabilidades, o tom e o comportamento do agente

Quando invocado, o Claude Code carrega o system prompt do agente e opera dentro dessa persona durante a tarefa.

## Como Invocar um Agente

### Slash commands

Cada agente tem um comando correspondente em `.claude/commands/`:

```
/clawdia    — Hub operacional: agenda, e-mails, tarefas, decisões
/flux       — Finanças: Stripe, ERP, fluxo de caixa, relatórios
/atlas      — Projetos: Linear, GitHub, sprints, milestones
/pulse      — Comunidade: Discord, WhatsApp, sentimento, FAQ
/pixel      — Redes sociais: conteúdo, calendário, analytics
/sage       — Estratégia: OKRs, roadmap, análise competitiva
/nex        — Vendas: pipeline, propostas, qualificação
/mentor     — Cursos: trilhas de aprendizado, módulos
/kai        — Pessoal: saúde, hábitos, rotina
/oracle     — Conhecimento do workspace: docs, how-to, configuração
/mako       — Marketing: campanhas, SEO, e-mail, marca
/aria       — RH / People: recrutamento, onboarding, performance
/zara       — Customer Success: triagem, escalação, KB
/lex        — Jurídico / Compliance: contratos, NDA, LGPD
/nova       — Produto: specs, roadmaps, métricas, pesquisa
/dex        — Dados / BI: análise, SQL, dashboards
```

Uso no Claude Code:

```
/clawdia verificar meus e-mails
/flux qual o status financeiro da empresa?
/pulse como está a comunidade?
```

### Roteamento automático

Você não precisa escolher manualmente o agente correto. Basta descrever o que precisa e o Claude faz o roteamento para o agente correto com base no campo `description` do frontmatter de cada agente.

Exemplos:

| Você diz | Agente ativado |
|---------|----------------|
| "bom dia" | Clawdia |
| "fechamento mensal" | Flux |
| "verificar PRs do github" | Atlas |
| "sentimento da comunidade" | Pulse |
| "escrever um post para o LinkedIn" | Pixel |
| "devemos priorizar X ou Y?" | Sage |
| "preparar uma proposta para o cliente Z" | Nex |
| "criar um módulo de curso" | Mentor |
| "como está meu progresso de saúde?" | Kai |

A lógica de roteamento usa exemplos de interação no campo `description` de cada agente para identificar a intenção do usuário.

## Memória do Agente

Todo agente tem memória persistente baseada em arquivos em:

```
.claude/agent-memory/<agent-name>/
```

A memória é organizada por tipo:

| Tipo | Propósito |
|------|---------|
| `user` | Quem é o usuário, seu papel, preferências |
| `feedback` | Correções e abordagens confirmadas |
| `project` | Trabalhos em andamento, prazos, decisões |
| `reference` | Ponteiros para sistemas externos |

Cada arquivo de memória usa frontmatter (`name`, `description`, `type`) e um arquivo índice `MEMORY.md` que lista todas as entradas. Os agentes leem a memória no início de cada sessão e a atualizam conforme aprendem.

## Agentes Customizados

Você pode criar seus próprios agentes com o prefixo `custom-`. Agentes customizados ficam no gitignore (pessoais ao seu workspace) e aparecem no dashboard com um selo cinza "custom".

Para criar um agente customizado, use a skill `create-agent` ou veja [Criando Agentes](creating-agents.md).

```
.claude/agents/custom-devops.md      # Prompt do agente
.claude/commands/custom-devops.md    # Slash command
.claude/agent-memory/custom-devops/  # Memória persistente
```

## Todos os 16 Agentes Core

| Agente | Comando | Domínio | Cor |
|-------|---------|--------|-------|
| [**Clawdia**](clawdia.md) | `/clawdia` | Ops: agenda, e-mails, tarefas, reuniões, decisões | cyan |
| [**Flux**](flux.md) | `/flux` | Finanças: Stripe, Omie, fluxo de caixa, fechamento mensal | orange |
| [**Atlas**](atlas.md) | `/atlas` | Projetos: Linear, GitHub, sprints, licensing | green |
| [**Pulse**](pulse.md) | `/pulse` | Comunidade: Discord, WhatsApp, sentimento, FAQ | blue |
| [**Pixel**](pixel.md) | `/pixel` | Social: conteúdo, calendário, analytics multiplataforma | yellow |
| [**Sage**](sage.md) | `/sage` | Estratégia: OKRs, roadmap, análise competitiva | orange |
| [**Nex**](nex.md) | `/nex` | Vendas: pipeline, propostas, qualificação | red |
| [**Mentor**](mentor.md) | `/mentor` | Cursos: trilhas de aprendizado, módulos, academy | purple |
| [**Kai**](kai.md) | `/kai` | Pessoal: saúde, hábitos, rotina (isolado) | blue |
| [**Oracle**](oracle.md) | `/oracle` | Conhecimento do workspace: docs, how-to, configuração | amber |
| [**Mako**](mako.md) | `/mako` | Marketing: campanhas, SEO, sequências de e-mail, marca | orange |
| [**Aria**](aria.md) | `/aria` | RH / People: recrutamento, onboarding, performance | pink |
| [**Zara**](zara.md) | `/zara` | Customer Success: triagem, escalação, health scores | cyan |
| [**Lex**](lex.md) | `/lex` | Jurídico / Compliance: contratos, NDA, LGPD, risco | purple |
| [**Nova**](nova.md) | `/nova` | Produto: specs, roadmaps, métricas, pesquisa | blue |
| [**Dex**](dex.md) | `/dex` | Dados / BI: análise, SQL, dashboards, visualizações | yellow |

### Papéis dos Agentes em Detalhes

**Clawdia** é o agente padrão e o hub operacional. Briefings matinais, triagem de e-mails, gestão de tarefas, resumos de reuniões e consolidação de fim de dia passam todos pela Clawdia.

**Flux** atua como um CFO virtual. Consulta a Stripe para MRR/churn e a Omie para pagáveis/recebíveis, gera relatórios financeiros e gerencia o processo de fechamento mensal.

**Atlas** acompanha o trabalho de desenvolvimento no Linear e GitHub. Status de sprint, revisões de PR, acompanhamento de issues e telemetria de licenciamento open source são seu domínio.

**Pulse** monitora a saúde da comunidade no Discord e WhatsApp. Gera relatórios de pulso diários/semanais/mensais, acompanha sentimento, identifica perguntas recorrentes e mantém o FAQ.

**Pixel** gerencia redes sociais no YouTube, Instagram e LinkedIn. Criação de conteúdo, planejamento de calendário, analytics multiplataforma e acompanhamento de engajamento.

**Sage** cuida da estratégia de alto nível. Revisões de OKR, análise competitiva, digests de estratégia e frameworks de decisão.

**Nex** gerencia o pipeline de vendas. Qualificação de leads, propostas e fluxos comerciais.

**Mentor** cuida da plataforma de cursos (Evo Academy). Trilhas de aprendizado, criação de módulos e conteúdo educacional.

**Kai** é o assistente pessoal com domínio isolado. Acompanhamento de saúde, hábitos, compromissos pessoais e rotinas. Não lida com assuntos profissionais.

**Oracle** é o agente de conhecimento do workspace. Responde perguntas sobre como o Dvelo IA funciona — agentes, skills, rotinas, integrações, dashboard, configuração e arquitetura — lendo a documentação real antes de responder. Sem necessidade de RAG ou banco vetorial.

**Mako** cuida do marketing. Planejamento de campanhas, criação de conteúdo, revisões de marca, auditorias de SEO, sequências de e-mail e relatórios de performance.

**Aria** gerencia RH e People Operations. Pipeline de recrutamento, avaliações de performance, checklists de onboarding, análise de remuneração e planejamento organizacional.

**Zara** cuida de customer success. Triagem de tickets, empacotamento de escalações, pesquisa de clientes, rascunhos de resposta e artigos de base de conhecimento.

**Lex** gerencia jurídico e compliance. Revisão de contratos, triagem de NDAs, checagens de LGPD, avaliação de risco e briefs jurídicos.

**Nova** cuida da gestão de produto. Feature specs/PRDs, revisões de métricas, atualizações de roadmap, brainstorming de produto e atualizações para stakeholders.

**Dex** é o agente de dados e BI. Análise de dados, queries SQL, dashboards interativos, análise estatística e validação de dados.

## Skills Pré-carregadas

Cada agente tem um campo `skills` no frontmatter que pré-carrega skills específicas do domínio no contexto do agente na inicialização. Isso significa que o agente não precisa descobrir ou carregar skills durante a execução — elas já ficam imediatamente disponíveis.

```yaml
---
name: "flux-finance"
skills:
  - fin-daily-pulse
  - fin-weekly-report
  - int-stripe
  - int-omie
---
```

## Agent Teams (Experimental)

Para tarefas de consolidação que abrangem múltiplos domínios (strategy digest, dashboard, weekly review), os Agent Teams podem rodar agentes específicos de domínio em paralelo. Cada teammate coleta dados do seu domínio simultaneamente e, em seguida, o agente líder sintetiza os resultados.

Agent Teams são opt-in e custam ~3-5x mais tokens. Rode manualmente:

```bash
make team-strategy    # @sage lidera, @atlas + @flux + @pulse + @pixel como teammates
make team-dashboard   # @clawdia lidera, @atlas + @flux + @pulse + @dex como teammates
make team-weekly      # @clawdia lidera, @atlas + @flux + @pulse como teammates
```

Veja [Visão Geral de Rotinas](../routines/overview.md) para detalhes sobre Agent Teams.
