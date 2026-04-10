# Integração com Todoist

O Todoist é usado para gerenciamento de tarefas em todo o workspace. O agente @clawdia revisa, organiza e prioriza tarefas diariamente.

## Configuração

### 1. Obter Seu API Token

1. Acesse [app.todoist.com](https://app.todoist.com)
2. Vá em **Settings > Integrations > Developer**
3. Copie seu **API Token**

### 2. Instalar a CLI

```bash
npm install -g todoist-ts-cli@^0.2.0
```

### 3. Configurar

```bash
todoist auth <your-token>
# ou defina no .env:
# TODOIST_API_TOKEN=your_token_here
```

### 4. Testar a Conexão

```bash
make review
```

Isso executa a rotina de review do Todoist, que lista e organiza tarefas no projeto Evolution.

## Comandos Disponíveis

A skill `int-todoist` usa a CLI `todoist`:

| Comando | O que faz |
|---|---|
| `todoist` / `todoist today` | Mostra as tarefas de hoje |
| `todoist tasks --all` | Lista todas as tarefas |
| `todoist tasks -p "Project"` | Tarefas em um projeto específico |
| `todoist tasks -f "p1"` | Filtra por prioridade |
| `todoist add "Task" --due DATE` | Cria uma tarefa com data |
| `todoist add "Task" --priority 1` | Cria uma tarefa de alta prioridade |
| `todoist done ID` | Conclui uma tarefa |
| `todoist reopen ID` | Reabre uma tarefa concluída |
| `todoist update ID --due DATE` | Reagenda uma tarefa |
| `todoist move ID -p "Project"` | Move tarefa para outro projeto |
| `todoist search "query"` | Busca tarefas |
| `todoist projects` | Lista projetos |

## Skills Que Usam o Todoist

| Skill | O que faz |
|---|---|
| `int-todoist` | Gerenciamento direto de tarefas — criar, atualizar, concluir, buscar |
| `prod-review-todoist` | Revisa e organiza tarefas: categoriza, traduz para PT-BR, limpa |
| `prod-good-morning` | Briefing matinal inclui as tarefas de hoje |
| `prod-end-of-day` | Review de fim de dia verifica conclusão de tarefas |

## Rotinas Automatizadas

| Rotina | Agendamento | Comando make |
|---|---|---|
| Review Todoist | 06:50 BRT diário | `make review` |
| Good Morning | 07:00 BRT diário | `make morning` |
| End of Day | 21:00 BRT diário | `make eod` |
