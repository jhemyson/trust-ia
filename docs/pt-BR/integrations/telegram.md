# Integração com Telegram

O Telegram fornece mensageria e notificações em tempo real via bot conectado através de MCP. O agente @clawdia o usa para enviar alertas, receber comandos e se comunicar com o usuário onde quer que ele esteja.

> **Modo Channel:** O Telegram também funciona como um [Channel](../guides/channels.md#setup-telegram) — uma ponte de chat bidirecional que envia mensagens para sua sessão do Claude Code. Inicie com `make telegram`. Veja o [Guia de Channels](../guides/channels.md) para o setup completo, incluindo pareamento e segurança.

## Configuração

### 1. Criar um Bot

1. Abra o Telegram e envie mensagem para [@BotFather](https://t.me/BotFather)
2. Envie `/newbot` e siga as instruções
3. Copie o **Bot Token** fornecido

### 2. Obter Seu Chat ID

1. Envie `/start` para seu novo bot
2. Acesse `https://api.telegram.org/bot<TOKEN>/getUpdates`
3. Encontre `chat.id` na resposta

### 3. Configurar .env

```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
```

### 4. Iniciar o Bot

```bash
make telegram
```

Isso inicia o bot do Telegram em uma sessão screen em background.

## Ferramentas Disponíveis

O Telegram é conectado via plugin MCP. As seguintes ferramentas estão disponíveis:

| Ferramenta | O que faz |
|---|---|
| `reply` | Envia uma mensagem ou responde a uma mensagem específica |
| `edit_message` | Edita uma mensagem já enviada |
| `react` | Adiciona uma reação em emoji a uma mensagem |
| `download_attachment` | Baixa foto, arquivo ou áudio de uma mensagem |

### Enviando Mensagens

```
reply(chat_id="...", text="Your message here")
```

### Enviando Anexos

```
reply(chat_id="...", text="Here is the report", files=["/path/to/file.pdf"])
```

### Respondendo a uma Mensagem Específica

```
reply(chat_id="...", text="Your reply", reply_to="message_id")
```

## Comportamentos Importantes

- Mensagens enviadas na sessão do Claude **não são visíveis** no Telegram — tudo precisa passar pela ferramenta `reply`
- Edições não disparam notificações push — envie uma nova mensagem para atualizações importantes
- A Bot API não tem histórico nem busca — apenas mensagens recebidas ficam visíveis
- O controle de acesso é gerenciado pela skill `/telegram:access`

## Skills Que Usam o Telegram

| Skill | O que faz |
|---|---|
| `int-telegram` | Enviar, responder, reagir e editar mensagens via MCP |

## Rotinas Automatizadas

O bot do Telegram roda continuamente (`make telegram`) e recebe mensagens em tempo real. Muitas rotinas enviam resumos de notificação para o Telegram como parte de sua saída.
