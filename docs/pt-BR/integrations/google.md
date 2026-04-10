# Integração com Google Calendar + Gmail

Google Calendar e Gmail são conectados via servidores MCP, dando ao Claude Code acesso nativo à sua agenda e caixa de entrada. O agente @clawdia usa essas integrações para briefings matinais, triagem de e-mails, agendamentos e acompanhamento de follow-ups.

## Configuração do MCP

Ambos os serviços usam servidores MCP separados. Se você selecionou as integrações Google durante o `make setup`, elas já estão configuradas em `.claude/settings.json`.

### Google Calendar MCP

```json
{
  "mcpServers": {
    "google-calendar": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/google-calendar-mcp"],
      "env": {
        "GOOGLE_OAUTH_CREDENTIALS": "<path-to-credentials.json>",
        "GOOGLE_OAUTH_TOKEN": "<path-to-token.json>"
      }
    }
  }
}
```

### Gmail MCP

```json
{
  "mcpServers": {
    "gmail": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/gmail-mcp"],
      "env": {
        "GOOGLE_OAUTH_CREDENTIALS": "<path-to-credentials.json>",
        "GOOGLE_OAUTH_TOKEN": "<path-to-token.json>"
      }
    }
  }
}
```

## Configuração no Google Cloud

Ambos os MCPs compartilham as mesmas credenciais OAuth.

### 1. Criar um Projeto no Google Cloud

1. Acesse [console.cloud.google.com](https://console.cloud.google.com)
2. Crie um novo projeto (ou use um existente)
3. Habilite a **Google Calendar API** e a **Gmail API** na API Library

### 2. Criar Credenciais OAuth

1. Vá em **APIs & Services > Credentials**
2. Clique em **Create Credentials > OAuth client ID**
3. Tipo de aplicação: **Desktop app**
4. Baixe o arquivo JSON e salve-o (ex: `~/.config/google/credentials.json`)

### 3. Autorizar na Primeira Execução

Na primeira vez que o Claude Code invocar uma ferramenta MCP do Google, ele abre uma janela do navegador para o consentimento OAuth. Faça login com sua conta Google e conceda as permissões solicitadas. O token é salvo no caminho especificado em `GOOGLE_OAUTH_TOKEN`.

## Operações de Calendar

O MCP do Google Calendar fornece estas ferramentas:

| Ferramenta | O que faz |
|---|---|
| `gcal_list_events` | Lista eventos futuros com filtro de intervalo de datas |
| `gcal_get_event` | Obtém detalhes de um evento específico |
| `gcal_create_event` | Cria um novo evento de calendário |
| `gcal_update_event` | Atualiza um evento existente |
| `gcal_delete_event` | Exclui um evento |
| `gcal_find_my_free_time` | Encontra horários disponíveis |
| `gcal_find_meeting_times` | Encontra horários em que várias pessoas estão livres |
| `gcal_list_calendars` | Lista todos os calendários |
| `gcal_respond_to_event` | Aceitar, recusar ou marcar como talvez |

### Exemplo de Uso no Claude Code

```
> O que tenho na agenda hoje?
> Encontre um slot de 30 minutos amanhã à tarde
> Crie uma reunião com Danilo na sexta às 14h sobre planejamento de sprint
> Aceite o convite do Marcelo
```

## Operações de Gmail

O MCP do Gmail fornece estas ferramentas:

| Ferramenta | O que faz |
|---|---|
| `gmail_search_messages` | Busca na caixa de entrada com sintaxe de query do Gmail |
| `gmail_read_message` | Lê um e-mail específico |
| `gmail_read_thread` | Lê uma thread inteira de e-mails |
| `gmail_create_draft` | Cria um rascunho de resposta ou novo e-mail |
| `gmail_list_drafts` | Lista rascunhos existentes |
| `gmail_list_labels` | Lista todas as labels/pastas |
| `gmail_get_profile` | Obtém informações da conta |

### Exemplo de Uso no Claude Code

```
> Mostre e-mails não lidos de hoje
> Leia o último e-mail da Samara
> Rascunhe uma resposta para a thread do HostGator
> Busque e-mails sobre "invoice" da semana passada
```

### Triagem de E-mails

A skill `gog-email-triage` usa o MCP do Gmail para:
1. Buscar e-mails não lidos das últimas N horas
2. Classificar cada um por urgência (P0-P3) e categoria
3. Propor ações: responder, arquivar, criar tarefa, agendar follow-up

Execute manualmente ou deixe o scheduler cuidar:

```bash
make triage    # roda diariamente às 07:15 BRT
```

### Enviando E-mails

O envio de e-mails requer confirmação explícita. A skill `gog-email-send` pede exatamente a string `YES, SEND` antes de executar. Todos os envios são registrados no audit trail.

## Skills Que Usam o Google

| Skill | Serviço | O que faz |
|---|---|---|
| `gog-calendar` | Calendar | Visualiza agenda, encontra slots, cria eventos |
| `gog-email-triage` | Gmail | Triagem e priorização da caixa de entrada |
| `gog-email-draft` | Gmail | Rascunha respostas e novas mensagens |
| `gog-email-send` | Gmail | Envia com confirmação explícita |
| `gog-followups` | Gmail | Acompanha threads estagnadas, gera lembretes |
| `gog-tasks` | Tasks | Cria e gerencia tarefas a partir de e-mails |
| `prod-good-morning` | Ambos | Briefing matinal com agenda + resumo da inbox |

## Troubleshooting

**"Token expired"** — Exclua o arquivo de token e reinicie o Claude Code. Ele pedirá consentimento OAuth novamente.

**"Access denied"** — Garanta que tanto a Calendar API quanto a Gmail API estejam habilitadas no seu projeto do Google Cloud.

**"MCP server not found"** — Rode `npx -y @anthropic-ai/google-calendar-mcp` manualmente para verificar se ele instala corretamente. Requer Node.js 18+.
