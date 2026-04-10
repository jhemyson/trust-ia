# Rotinas Core

As rotinas core são a espinha dorsal do loop diário do Dvelo IA. Elas vêm junto com o repositório, estão fixadas em `scheduler.py` e rodam automaticamente. Diferente das rotinas customizadas (que ficam em `ADWs/routines/custom/` e são configuradas via `config/routines.yaml`), as rotinas core não exigem configuração alguma.

Existem 5 rotinas core. Juntas, elas formam um loop fechado: **orientar pela manhã, trabalhar durante o dia, consolidar à noite, sincronizar memória e revisar semanalmente**.

| Rotina | Agendamento | Agent | Make |
|---------|----------|-------|------|
| Good Morning | Diário 07:00 | @clawdia | `make morning` |
| End of Day | Diário 21:00 | @clawdia | `make eod` |
| Memory Sync | Diário 21:15 | @clawdia | `make memory` |
| Memory Lint | Domingo 09:00 | @clawdia | `make memory-lint` |
| Weekly Review | Sexta 08:00 | @clawdia | `make weekly` |

---

## Good Morning

**Por que importa:** Sem um começo estruturado, o dia se perde. Esta rotina varre seu calendário, emails, tarefas e trabalho recente para dar uma visão clara de onde você parou e o que precisa de atenção hoje.

**Skill:** `prod-good-morning`
**Timeout:** 10 minutos

### O que ela faz

1. Lê `CLAUDE.md` (contexto mestre) e os últimos 3 logs de sessão de `workspace/daily-logs/`
2. Lê visões gerais dos projetos ativos
3. Coleta dados ao vivo:
   - Calendário de hoje via Google Calendar MCP
   - Emails não lidos via Gmail MCP
   - Tarefas de hoje via Todoist
4. Entrega um recap breve (pt-BR):
   - Trabalho recente (2-4 bullets)
   - Itens em aberto/no meio do caminho
   - Reuniões e horários de hoje
   - Emails que precisam de atenção
   - Tarefas prioritárias
5. Dá uma recomendação clara sobre o que atacar primeiro
6. Pergunta o que você quer encarar

### Saída

Um briefing matinal estruturado exibido no terminal. Nenhum arquivo é salvo -- este é um início de sessão interativo.

---

## End of Day

**Por que importa:** Sem consolidação, o contexto se perde entre sessões. Esta rotina captura tudo que aconteceu -- decisões, aprendizados, atualizações sobre pessoas, itens pendentes -- para que o Good Morning de amanhã tenha contexto fresco para trabalhar.

**Skill:** `prod-end-of-day`
**Timeout:** 10 minutos

### O que ela faz

1. Coleta dados do dia inteiro:
   - Atualizações de memória dos agents em `.claude/agent-memory/` (todos os agents)
   - Logs de ADW em `ADWs/logs/YYYY-MM-DD.jsonl`
   - Resumos de reunião em `workspace/meetings/summaries/`
   - Tarefas concluídas/criadas via Todoist
   - Mudanças no git (`git diff --stat`, `git log --oneline --since="today 00:00"`)
   - Conversa da sessão atual
2. Consolida em um log diário:
   - Decisões tomadas e o porquê
   - Padrões, feedback e correções
   - Novo contexto sobre pessoas
   - Itens pendentes reais (não aspiracionais)

### Saída

Um log diário salvo em `workspace/daily-logs/[C] YYYY-MM-DD-eod.md`.

---

## Memory Sync

**Por que importa:** Arquivos de memória ficam desatualizados se não forem mantidos ativamente. Esta rotina lê logs diários recentes, reuniões e histórico do git para extrair novos fatos e propagá-los pelo sistema de memória, mantendo-o consistente e atual.

**Execução:** Prompt direto via `run_claude()` (não é uma skill)
**Timeout:** 10 minutos

### O que ela faz

1. Lê os últimos 3 logs diários de `workspace/daily-logs/`
2. Lê resumos de reunião dos últimos 3 dias
3. Analisa `git log --oneline --since="3 days ago"`
4. Extrai e classifica:
   - Decisões --> memórias do tipo `project`
   - Contexto sobre pessoas --> memórias do tipo `user`
   - Feedback/correções --> memórias do tipo `feedback`
   - Novos termos/referências --> memórias do tipo `reference`
5. Deduplica: atualiza memórias existentes em vez de criar duplicatas
6. **Propagação de ingest:** Ao atualizar uma memória, encontra e atualiza outras memórias que referenciam a mesma entidade
7. Atualiza o índice `MEMORY.md` e `memory/index.md`
8. Anexa em `memory/log.md`: `[DATE] SYNC -- summary`

### Saída

Um relatório mostrando a contagem de memórias criadas/atualizadas por tipo e referências cruzadas propagadas.

---

## Memory Lint

**Por que importa:** Com o tempo, a memória acumula contradições, arquivos órfãos, afirmações obsoletas e lacunas de cobertura. Este health check semanal pega problemas antes que se agravem, mantendo a base de conhecimento confiável.

**Execução:** Prompt direto via `run_claude()` (não é uma skill)
**Timeout:** 10 minutos
**Agendamento:** Todo domingo às 09:00

### O que ela faz

1. Lê `memory/index.md` para obter o catálogo completo
2. Verifica se todo arquivo listado existe e não está vazio
3. Detecta arquivos órfãos (existem em `memory/` mas não estão no índice)
4. Checagens de referência cruzada:
   - Pessoas mencionadas em projetos devem ter um arquivo em `memory/people/`
   - Projetos mencionados em arquivos de pessoas devem ter um arquivo em `memory/projects/`
   - Termos do glossário devem apontar para entradas válidas
5. Checagem de dados obsoletos:
   - Sinaliza issues do Linear que podem estar fechadas
   - Sinaliza cargos/empresas de pessoas que podem ter mudado
   - Sinaliza qualquer afirmação com data mais antiga que 60 dias
6. Checagem de contradição:
   - Compara o hot cache em `CLAUDE.md` com `memory/glossary.md`
   - Compara informações de pessoas em `CLAUDE.md` vs `memory/people/*.md`
7. Lacunas de cobertura:
   - Projetos ativos em `CLAUDE.md` sem arquivo em `memory/projects/`
   - Pessoas em `CLAUDE.md` sem arquivo em `memory/people/`
8. Corrige automaticamente o que pode:
   - Atualiza `memory/index.md` com arquivos órfãos
   - Corrige contradições óbvias (prefere a fonte mais recente)
   - Adiciona referências cruzadas faltantes
9. Anexa em `memory/log.md`: `[DATE] LINT -- summary`

### Saída

Um relatório listando problemas encontrados, correções aplicadas automaticamente e itens que precisam de revisão manual.

---

## Weekly Review

**Por que importa:** Logs diários capturam detalhes, mas a revisão semanal recua para ver o quadro maior -- o que realmente foi feito, o que está passando para a próxima semana e o que vem pela frente. Produz um relatório formatado para você consultar ou compartilhar.

**Execução:** Prompt direto via `run_claude()` (não é uma skill)
**Timeout:** 15 minutos

### O que ela faz

1. Reúne os dados da semana inteira:
   - Reuniões sincronizadas via `/int-sync-meetings`
   - Tarefas via `/prod-review-todoist` (concluídas, atrasadas, próxima semana)
   - Agenda da próxima semana via Google Calendar
   - Consolidação de memória a partir dos logs diários da semana
2. Gera relatórios em dois formatos:
   - **HTML** usando o template `.claude/templates/html/weekly-review.html`
   - **Markdown** usando o template `.claude/templates/weekly-review.md`

### Saída

Relatório em formato duplo salvo em `workspace/daily-logs/`:
- `[C] YYYY-WXX-weekly-review.html`
- `[C] YYYY-WXX-weekly-review.md`

---

## O Loop Diário

As rotinas core formam um loop de feedback contínuo:

```
07:00  Good Morning ──> orienta o dia (lê o EOD de ontem + memória)
         │
      [você trabalha, agents rodam, reuniões acontecem]
         │
21:00  End of Day ────> captura tudo que aconteceu
21:15  Memory Sync ───> extrai fatos, atualiza o sistema de memória
         │
      [durante a noite]
         │
07:00  Good Morning ──> lê a memória atualizada, começa do zero
         ...
08:00  Weekly Review ─> (Sextas) resumo do quadro geral
09:00  Memory Lint ───> (Domingos) health check da base de memória
```

Cada rotina alimenta a próxima. O Good Morning lê o que o End of Day escreveu. O Memory Sync propaga o que o End of Day capturou. O Weekly Review consolida o que o Memory Sync organizou. O Memory Lint garante que todo o sistema permaneça saudável.

## Executando Manualmente

```bash
make morning         # Bom Dia
make eod             # Fim de Dia
make memory          # Sincronização de Memória
make memory-lint     # Lint de Memória
make weekly          # Revisão Semanal
```

Todas as rotinas core podem ser executadas a qualquer momento -- elas não estão restritas aos horários agendados.
