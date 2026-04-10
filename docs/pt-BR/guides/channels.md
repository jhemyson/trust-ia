# Channels — Chat Bidirecional com Claude Code

Channels permitem enviar mensagens para uma sessão ativa do Claude Code e receber respostas de volta — como uma ponte de chat entre plataformas externas e seu terminal.

> **Channels vs Integrações:** Integrações (clientes de API, servidores MCP) são ferramentas que o Claude chama sob demanda durante uma tarefa. Channels são o inverso: sistemas externos que **enviam** eventos para a sessão. Você pode ter os dois — por exemplo, Discord como integração (monitoramento de comunidade via @pulse) E como channel (chat bidirecional com o Claude).

## Channels Suportados

| Channel | Plataforma | Tipo | Comando Make |
|---------|----------|------|-------------|
| **Telegram** | Mobile/Desktop | Bot (polling) | `make telegram` |
| **Discord** | Desktop/Mobile | Bot (gateway) | `make discord-channel` |
| **iMessage** | Apenas macOS | Nativo (Messages.app) | `make imessage` |

## Pré-requisitos

- **Claude Code v2.1.80+** (verifique com `claude --version`)
- **Bun** instalado (verifique com `bun --version`, instale em [bun.sh](https://bun.sh))
- **Login no claude.ai** (autenticação por Console e API key não são suportadas)
- **Marketplace de plugins** configurado: `/plugin marketplace add anthropics/claude-plugins-official`

## Configuração: Telegram

Documentação completa da integração em [docs/integrations/telegram.md](../integrations/telegram.md).

### 1. Criar um Bot

1. Abra o Telegram e envie mensagem para [@BotFather](https://t.me/BotFather)
2. Envie `/newbot` e siga as instruções
3. Copie o **Bot Token** fornecido

### 2. Instalar o Plugin

No Claude Code:

```
/plugin install telegram@claude-plugins-official
```

Se o plugin não for encontrado, atualize o marketplace:

```
/plugin marketplace update claude-plugins-official
```

Então recarregue:

```
/reload-plugins
```

### 3. Configurar o Token

```
/telegram:configure <seu_token>
```

Isso salva em `~/.claude/channels/telegram/.env`. Alternativamente, defina `TELEGRAM_BOT_TOKEN` no ambiente do seu shell.

### 4. Iniciar o Channel

**Manual (primeiro plano):**

```bash
claude --channels plugin:telegram@claude-plugins-official
```

**Background (recomendado):**

```bash
make telegram
```

Isso inicia o bot em uma sessão `screen` em background com `--dangerously-skip-permissions`.

### 5. Parear sua Conta

1. No Telegram, envie qualquer mensagem para seu bot
2. O bot responde com um **código de pareamento**
3. No Claude Code, execute:

```
/telegram:access pair <código>
```

4. Restrinja o acesso apenas à sua conta:

```
/telegram:access policy allowlist
```

### Gerenciar

| Comando | O que faz |
|---------|-------------|
| `make telegram` | Inicia o bot em background |
| `make telegram-stop` | Para o bot |
| `make telegram-attach` | Anexa ao terminal (Ctrl+A D para desanexar) |

---

## Configuração: Discord Channel

> **Nota:** Este é o **Channel** do Discord (chat bidirecional com Claude Code), separado da integração da API do Discord usada pelo @pulse para monitoramento de comunidade. São independentes e podem coexistir.

### 1. Criar um Bot no Discord

1. Acesse o [Discord Developer Portal](https://discord.com/developers/applications)
2. Clique em **New Application** e dê um nome
3. Na seção **Bot**, clique em **Reset Token** e copie o token

### 2. Habilitar Message Content Intent

Nas configurações do seu bot, em **Privileged Gateway Intents**, habilite:

- **Message Content Intent** (obrigatório)

### 3. Convidar o Bot para seu Servidor

Vá em **OAuth2 > URL Generator**. Selecione o escopo `bot` e habilite estas permissões:

- View Channels
- Send Messages
- Send Messages in Threads
- Read Message History
- Attach Files
- Add Reactions

Abra a URL gerada para adicionar o bot ao seu servidor.

### 4. Instalar o Plugin

No Claude Code:

```
/plugin install discord@claude-plugins-official
```

Se não encontrar, atualize o marketplace:

```
/plugin marketplace update claude-plugins-official
```

Então recarregue:

```
/reload-plugins
```

### 5. Configurar o Token

```
/discord:configure <seu_token>
```

Salva em `~/.claude/channels/discord/.env`. Alternativamente, defina `DISCORD_BOT_TOKEN` no seu ambiente.

### 6. Iniciar o Channel

**Manual (primeiro plano):**

```bash
claude --channels plugin:discord@claude-plugins-official
```

**Background (recomendado):**

```bash
make discord-channel
```

### 7. Parear sua Conta

1. Envie DM para seu bot no Discord
2. O bot responde com um **código de pareamento**
3. No Claude Code:

```
/discord:access pair <código>
```

4. Restrinja o acesso:

```
/discord:access policy allowlist
```

### Gerenciar

| Comando | O que faz |
|---------|-------------|
| `make discord-channel` | Inicia o channel em background |
| `make discord-channel-stop` | Para o channel |
| `make discord-channel-attach` | Anexa ao terminal (Ctrl+A D para desanexar) |

---

## Configuração: iMessage

> **Requisito:** Apenas macOS. Lê o banco de dados do Messages.app diretamente e envia respostas via AppleScript. Nenhum token de bot ou serviço externo necessário.

### 1. Conceder Acesso Total ao Disco

O banco de dados do Messages (`~/Library/Messages/chat.db`) é protegido pelo macOS. Na primeira leitura, o macOS solicita permissão — clique em **Allow**.

Se o prompt não aparecer ou você clicou "Don't Allow", conceda acesso manualmente:

**System Settings > Privacy & Security > Full Disk Access** — adicione seu app de terminal (Terminal, iTerm, etc.)

### 2. Instalar o Plugin

No Claude Code:

```
/plugin install imessage@claude-plugins-official
```

Se não encontrar:

```
/plugin marketplace update claude-plugins-official
```

### 3. Iniciar o Channel

**Manual (primeiro plano):**

```bash
claude --channels plugin:imessage@claude-plugins-official
```

**Background (recomendado):**

```bash
make imessage
```

### 4. Teste — Envie uma Mensagem para Si Mesmo

Abra o Messages em qualquer dispositivo conectado ao seu Apple ID e envie uma mensagem **para você mesmo**. O auto-chat funciona automaticamente sem configuração de acesso.

> Na primeira resposta do Claude, o macOS solicita permissão de Automação para controlar o Messages. Clique em **OK**.

### 5. Permitir Outros Remetentes

Por padrão, apenas suas próprias mensagens passam. Para permitir outro contato:

```
/imessage:access allow +15551234567
```

Identificadores aceitos: números de telefone com código do país (`+1...`) ou e-mails do Apple ID.

### Gerenciar

| Comando | O que faz |
|---------|-------------|
| `make imessage` | Inicia o channel em background |
| `make imessage-stop` | Para o channel |
| `make imessage-attach` | Anexa ao terminal (Ctrl+A D para desanexar) |

---

## Múltiplos Channels

Você pode executar vários channels simultaneamente. Cada um roda em sua própria sessão `screen`:

```bash
make telegram
make discord-channel
make imessage
```

Ou em uma única sessão do Claude Code (primeiro plano):

```bash
claude --channels plugin:telegram@claude-plugins-official plugin:discord@claude-plugins-official plugin:imessage@claude-plugins-official
```

## Segurança

- Cada channel mantém uma **allowlist de remetentes** — apenas IDs aprovados podem enviar mensagens
- Telegram e Discord usam **pareamento**: o remetente envia mensagem ao bot, recebe um código, e você aprova no Claude Code
- iMessage permite auto-chat automaticamente; outros contatos são adicionados pelo identificador
- **Relay de permissões**: channels bidirecionais podem encaminhar prompts de permissão para que você aprove/negue remotamente (ex.: aprovar um comando `Bash` pelo Telegram)
- Estar em `.mcp.json` não é suficiente — o servidor também precisa ser nomeado em `--channels`

## Enterprise / Team

Nos planos Team e Enterprise, channels estão **desabilitados por padrão**. O administrador controla o acesso via:

| Configuração | Propósito |
|---------|---------|
| `channelsEnabled` | Chave mestra. Deve ser `true` para qualquer channel funcionar |
| `allowedChannelPlugins` | Quais plugins podem registrar como channels (substitui a lista padrão da Anthropic) |

Configure em: **claude.ai > Admin settings > Claude Code > Channels**

## Channels Customizados

Você pode criar seus próprios channels para sistemas que ainda não têm plugin (CI/CD, monitoramento, webhooks). Veja a [Referência de Channels](channels-reference.md) para a documentação técnica completa.

## Solução de Problemas

**Bot não responde no Telegram/Discord:**
- Certifique-se de que o Claude Code está rodando com `--channels` (ou via `make telegram` / `make discord-channel`)
- Use `make telegram-attach` ou `make discord-channel-attach` para visualizar o terminal

**"Plugin not found":**
- Execute `/plugin marketplace update claude-plugins-official`
- Então `/reload-plugins`

**"Blocked by org policy":**
- O administrador precisa habilitar `channelsEnabled` nas managed settings

**iMessage — "authorization denied":**
- Conceda Full Disk Access ao seu terminal em System Settings > Privacy & Security

**Mensagens não chegam:**
- Confirme que completou o pareamento (`/telegram:access pair`, `/discord:access pair`)
- Confirme que a política está definida como allowlist (`/telegram:access policy allowlist`)

**Prompts de permissão bloqueiam a sessão:**
- Channels com relay de permissão encaminham os prompts. Responda pelo chat ou pelo terminal local
- Para uso desassistido: `--dangerously-skip-permissions` (apenas em ambientes confiáveis)
