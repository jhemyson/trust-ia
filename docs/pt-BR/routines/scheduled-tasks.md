# Tarefas Agendadas

Tarefas agendadas são **ações únicas** que são executadas uma vez em uma data/hora especificada. Diferente das rotinas (que se repetem em um agendamento cron), uma scheduled task roda uma vez e pronto.

## Casos de Uso

- "Post no LinkedIn sexta 10h" -- agendar uma skill para rodar em um horário específico
- "Roda o financial pulse amanha 8h" -- rodar um script existente em um horário futuro
- "Envia resumo pro Telegram as 14h" -- enviar um prompt a um agent mais tarde

## Tipos de Task

| Tipo | Payload | O que acontece |
|------|---------|--------------|
| **skill** | Nome da skill + args | Chama o Claude CLI executando a skill via um agent |
| **prompt** | Texto livre | Envia um prompt bruto ao Claude CLI via um agent |
| **script** | Caminho do script | Roda um script Python diretamente (sem IA) |

## Criando Tasks

### Via CLI (skill)

Diga "agendar isso para" ou use a skill `schedule-task`:

```
agendar post no LinkedIn pra sexta 10h sobre o Summit
```

O Claude interpreta a intenção, confirma os detalhes e cria a task via API.

### Via Dashboard

Vá para `/tasks` no dashboard:

1. Clique em **"+ Nova Task"**
2. Preencha: nome, tipo, payload, agent, data/hora
3. Clique em **Agendar**

A task aparece na lista como "pending".

### Via API

```bash
POST /api/tasks
{
  "name": "Post LinkedIn -- Summit",
  "type": "skill",
  "payload": "social-post-writer LinkedIn post about Evolution Summit",
  "agent": "pixel-social-media",
  "scheduled_at": "2026-04-11T16:00:00Z"
}
```

## Ciclo de Vida da Task

```
pending --> running --> completed
                   --> failed (can retry)
pending --> cancelled
```

- **pending** -- aguardando o horário agendado
- **running** -- em execução no momento
- **completed** -- finalizou com sucesso
- **failed** -- ocorreu erro (pode ser reexecutada com "Executar Agora")
- **cancelled** -- cancelada manualmente antes da execução

## Como Funciona a Execução

1. O loop do scheduler (a cada 30 segundos) consulta: `WHERE status='pending' AND scheduled_at <= NOW()`
2. Cada task correspondente é executada em uma thread em background
3. Para tipos `skill` e `prompt`, a task usa `ADWs/runner.py` (mesma infraestrutura das rotinas)
4. Para o tipo `script`, o script Python roda como subprocess
5. Resultados são salvos em `result_summary`; erros em `error`
6. O status atualiza para `completed` ou `failed`

## Referência da API

| Método | Endpoint | Ação | Permissão |
|--------|----------|--------|------------|
| GET | `/api/tasks` | Listar tasks | `tasks:view` |
| POST | `/api/tasks` | Criar task | `tasks:execute` |
| GET | `/api/tasks/<id>` | Obter detalhe da task | `tasks:view` |
| PUT | `/api/tasks/<id>` | Editar task pendente | `tasks:execute` |
| DELETE | `/api/tasks/<id>` | Cancelar/remover task | `tasks:execute` |
| POST | `/api/tasks/<id>/run` | Executar imediatamente | `tasks:execute` |

Query parameters para GET `/api/tasks`:
- `status` -- filtrar por status (pending, running, completed, failed, cancelled)
- `page` -- número da página (padrão: 1)
- `per_page` -- itens por página (padrão: 50)

## Página do Dashboard

A página `/tasks` mostra:

- **Abas de filtro** -- Todas, Pendentes, Executando, Concluídas, Falhas
- **Tabela de tasks** -- nome, badge de tipo, badge de agent, horário agendado, status, ações
- **Modal de criação** -- formulário com nome, descrição, tipo, payload, agent, data/hora
- **Modal de visualização de resultado** -- mostra output/erro para tasks concluídas/falhas

### Ações por Status

| Status | Ações Disponíveis |
|--------|-------------------|
| pending | Editar, Executar Agora, Cancelar |
| running | (nenhuma -- aguardando) |
| completed | Ver Resultado, Remover |
| failed | Ver Resultado, Tentar Novamente, Remover |
| cancelled | Remover |

## Agents

| Agent ID | Exibição |
|----------|---------|
| `clawdia-assistant` | @clawdia |
| `flux-financeiro` | @flux |
| `atlas-project` | @atlas |
| `pulse-community` | @pulse |
| `pixel-social-media` | @pixel |
| `sage-strategy` | @sage |
| `kai-personal-assistant` | @kai |
| `nex-comercial` | @nex |
| `mentor-courses` | @mentor |

## Tasks vs Rotinas

| | Scheduled Task | Rotina |
|---|---|---|
| **Frequência** | Uma única vez | Recorrente (diária/semanal/mensal) |
| **Definida em** | Banco SQLite | `config/routines.yaml` + arquivo de script |
| **Criada via** | UI do dashboard, API ou skill `schedule-task` | Skill `create-routine` |
| **Execução** | Scheduler verifica a cada 30s | Scheduler roda em agendamento cron |
| **Saída** | Salva no DB (`result_summary`) | Salva em arquivos + metrics.json |
