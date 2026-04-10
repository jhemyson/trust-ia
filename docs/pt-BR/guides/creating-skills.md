# Criando Skills

Skills são conjuntos de instruções reutilizáveis que ensinam o Claude a realizar tarefas específicas. O Dvelo IA inclui 126 skills nativas — você pode criar as suas.

## Usando o Skill Creator

O jeito mais rápido:

```
criar uma skill para relatórios semanais de equipe
```

O plugin `skill-creator` guia você por:

1. **Nome e prefixo** — segue a convenção de nomenclatura (ex.: `prod-weekly-team-report`)
2. **Descrição** — a frase de gatilho que ativa a skill
3. **Instruções** — o que o Claude deve fazer quando a skill for invocada

## Criação Manual

Skills ficam em `.claude/skills/` organizadas por prefixo.

### Estrutura de Arquivos

```
.claude/skills/
  prefix-name/
    SKILL.md
```

### Formato do SKILL.md

```markdown
---
name: weekly-team-report
description: Gera um relatório semanal de status da equipe a partir de Linear, GitHub e notas de reuniões. Use quando o usuário disser 'relatório da equipe', 'update semanal da equipe' ou 'o que a equipe fez esta semana'.
---

# Relatório Semanal da Equipe

## Passos

1. Consultar o Linear por issues completadas esta semana
2. Consultar o GitHub por PRs merged
3. Verificar resumos de reuniões da semana
4. Gerar um relatório estruturado com:
   - Trabalho completado por membro da equipe
   - Itens em progresso
   - Bloqueios
   - Prioridades da próxima semana

## Saída

Gera um relatório HTML usando o template da marca Evolution.
Salva em `01 Daily Logs/` com nome `[C] Team Report YYYY-MM-DD.html`.

## Regras

- Sempre agrupar por membro da equipe
- Incluir links para issues do Linear e PRs do GitHub
- Destacar bloqueios em vermelho
```

### Pontos-Chave

- **O campo `description` é o gatilho.** O Claude compara a intenção do usuário com as descrições das skills para decidir qual ativar. Seja específico e inclua frases de gatilho comuns.
- **O campo `name`** é o identificador da skill.
- **O corpo** contém as instruções completas que o Claude segue quando a skill é ativada.

## Convenção de Nomenclatura

Skills usam um prefixo que indica sua categoria:

| Prefixo | Categoria | Exemplos |
|---|---|---|
| `prod-` | Produtividade | `prod-morning`, `prod-eod` |
| `fin-` | Finanças | `fin-daily-pulse`, `fin-journal-entry` |
| `social-` | Redes sociais | `social-post-writer`, `social-analytics-report` |
| `int-` | Integrações | `int-stripe`, `int-github-review` |
| `pulse-` | Comunidade | `pulse-daily`, `pulse-faq-sync` |
| `sage-` | Estratégia | `sage-okr-review`, `sage-strategy-digest` |
| `evo-` | Evo Method | `evo-dev`, `evo-create-prd` |
| `mkt-` | Marketing | `mkt-campaign-plan`, `mkt-seo-audit` |
| `gog-` | Google | `gog-calendar`, `gog-email-triage` |
| `obs-` | Obsidian | `obs-obsidian-cli`, `obs-defuddle` |
| `discord-` | Discord | `discord-get-messages`, `discord-send-message` |

## Exemplo: Criando uma Skill "Weekly Report"

1. Crie o diretório:

```bash
mkdir -p .claude/skills/prod-weekly-report
```

2. Crie o `SKILL.md`:

```markdown
---
name: weekly-report
description: Gera um relatório semanal consolidado cobrindo projetos, finanças, comunidade e estratégia. Use quando o usuário disser 'relatório semanal', 'resumo da semana', 'o que aconteceu esta semana'.
---

# Gerador de Relatório Semanal

Consolida dados de todos os domínios em um único resumo semanal.

## Fontes de Dados

1. **Projetos** — Issues do Linear completadas, PRs do GitHub merged
2. **Finanças** — MRR do Stripe, receita, churn
3. **Comunidade** — Atividade no Discord, tópicos de suporte
4. **Estratégia** — Progresso de OKRs, decisões-chave

## Saída

Relatório HTML salvo em `01 Daily Logs/`.
```

3. Teste — basta descrever a tarefa:

```
gerar um relatório semanal
```

O Claude compara sua intenção com a descrição da skill e segue as instruções.

## Dicas

- **Seja específico nas descrições.** "Gerar relatórios financeiros" é vago demais. "Gerar demonstrações financeiras (DRE, balanço patrimonial, fluxo de caixa) com comparação período a período" diz ao Claude exatamente quando ativar.
- **Inclua frases de gatilho.** Adicione formas comuns pelas quais usuários podem pedir a skill: "Use quando o usuário disser 'X', 'Y' ou 'Z'."
- **Referencie outras skills.** Skills podem chamar outras skills — ex.: uma skill de weekly report pode referenciar a skill de integração Stripe para dados financeiros.
- **Teste iterativamente.** Crie a skill, teste, refine as instruções conforme a qualidade da saída.
