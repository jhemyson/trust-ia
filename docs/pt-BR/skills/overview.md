# Visão Geral das Skills

Skills ensinam novas capacidades ao Claude por meio de instruções em markdown. Elas não são plugins nem código — são prompts estruturados que o Claude segue quando uma skill é acionada.

## O que é uma Skill?

Uma skill é um diretório em `.claude/skills/` contendo um arquivo `SKILL.md` com:

- **Frontmatter** (`name`, `description`) que controla quando a skill é acionada
- **Instruções** que dizem ao Claude exatamente o que fazer, passo a passo

```
.claude/skills/
  fin-daily-pulse/
    SKILL.md          # A definição da skill
  social-post-writer/
    SKILL.md
  int-stripe/
    SKILL.md
```

## Categorias de Skills

As skills são organizadas por prefixo:

O repositório inclui **~82 skills** (sem contar as evo). Se você instalar o [Evo Method](https://github.com/EvolutionAPI/EVO-METHOD) separadamente, ganha ~45 skills adicionais com prefixo `evo-` — estas ficam no gitignore deste repositório, mas funcionam normalmente quando presentes localmente.

| Prefixo | Categoria | Quantidade | Exemplos |
|--------|----------|-------|----------|
| `social-` | Redes sociais | ~17 | `social-post-writer`, `social-analytics-report` |
| `int-` | Integrações | ~13 | `int-stripe`, `int-discord`, `int-youtube` |
| `fin-` | Finanças | ~11 | `fin-daily-pulse`, `fin-weekly-report`, `fin-reconciliation` |
| `prod-` | Produtividade | ~9 | `prod-good-morning`, `prod-end-of-day`, `prod-dashboard` |
| `mkt-` | Marketing | ~8 | `mkt-campaign-plan`, `mkt-seo-audit`, `mkt-content-creation` |
| `gog-` | Google (Gmail, Calendar) | ~6 | `gog-email-triage`, `gog-calendar`, `gog-tasks` |
| `obs-` | Obsidian | ~5 | `obs-obsidian-cli`, `obs-obsidian-markdown` |
| `discord-` | Discord | ~5 | `discord-get-messages`, `discord-send-message` |
| `pulse-` | Comunidade | ~4 | `pulse-daily`, `pulse-weekly`, `pulse-monthly` |
| `sage-` | Estratégia | ~3 | `sage-okr-review`, `sage-strategy-digest` |

> **Skills do Evo Method** (prefixo `evo-`, ~45 skills) cobrem dev, arquiteto, QA, PM, sprints e reviews. Elas são mantidas no repositório [EVO-METHOD](https://github.com/EvolutionAPI/EVO-METHOD). Instale-as localmente e elas aparecerão em `.claude/skills/` junto com as skills nativas — ficam no gitignore para não poluir este repositório.

## Como Funciona o Acionamento

O campo `description` no frontmatter do SKILL.md diz ao Claude quando ativar a skill. O Claude compara a intenção do usuário com todas as descrições de skills e escolhe a melhor correspondência.

Exemplo do `fin-daily-pulse`:

```yaml
---
name: fin-daily-pulse
description: "Pulse financeiro diário -- consulta Stripe (MRR, cobranças, churn, falhas) e Omie (contas a pagar/receber, notas fiscais) para gerar um snapshot HTML da saúde financeira da empresa. Aciona quando o usuário diz 'financial pulse', 'snapshot financeiro' ou 'métricas financeiras'."
---
```

Dicas-chave para boas descrições:
- Diga concretamente o que a skill faz
- Liste frases-gatilho que o usuário pode dizer
- Seja específico o suficiente para evitar sobreposição com outras skills

## Estrutura do SKILL.md

```markdown
---
name: my-skill-name
description: "O que faz e quando deve ser acionada."
---

# Título da Skill

Descrição breve do que a skill produz.

## Passo 1 -- Coletar Dados

Instruções do primeiro passo...

## Passo 2 -- Processar

Instruções de processamento...

## Passo 3 -- Gerar Saída

Onde e como salvar o output...

## Passo 4 -- Confirmar

O que mostrar ao usuário ao finalizar...
```

## Criando uma Nova Skill

### 1. Crie o diretório e o arquivo

```bash
mkdir -p .claude/skills/my-new-skill
```

### 2. Escreva o SKILL.md

```markdown
---
name: my-new-skill
description: "Gera um resumo semanal de standup do time a partir de issues do Linear e PRs do GitHub. Aciona quando o usuário diz 'resumo de standup', 'update do time' ou 'o que o time fez'."
---

# Resumo de Standup do Time

Gera um resumo semanal da atividade do time.

## Passo 1 -- Coletar Dados do Linear

Use a skill `/int-linear-review` para buscar:
- Issues concluídas nesta semana
- Issues em progresso
- Bloqueios

## Passo 2 -- Coletar Dados do GitHub

Use a skill `/int-github-review` para buscar:
- PRs mergeados nesta semana
- PRs em revisão

## Passo 3 -- Gerar Resumo

Formate como um relatório markdown com seções:
- Concluídos
- Em Progresso
- Bloqueados
- Destaques

## Passo 4 -- Salvar

Salve em `workspace/projects/reports/[C] YYYY-MM-DD-standup.md`
```

### 3. Teste

Abra o Claude Code e diga: "gera um resumo de standup" -- o Claude deve casar com a descrição da sua skill e seguir as instruções.

## Skills vs Agents

| | Agent | Skill |
|---|---|---|
| **O que é** | Persona com identidade e memória | Instruções passo a passo |
| **Escopo** | Domínio amplo (finanças, comunidade) | Tarefa específica (daily pulse, post writer) |
| **Memória** | Persistente entre sessões | Nenhuma (stateless) |
| **Invocada por** | Slash command ou roteamento automático | Correspondência de descrição ou delegação pelo agent |

Skills são frequentemente usadas *por* agents. Por exemplo, o agent Flux usa as skills `fin-daily-pulse`, `fin-weekly-report` e `int-stripe` para fazer seu trabalho. Rotinas invocam skills por meio dos agents via runner.
