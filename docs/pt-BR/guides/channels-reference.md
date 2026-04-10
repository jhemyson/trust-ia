# Referência de Channels — Criando Channels Customizados

Referência técnica para criar um servidor MCP que envia webhooks, alertas e mensagens de chat para uma sessão do Claude Code.

> Para usar channels existentes (Telegram, Discord, iMessage), veja o [Guia de Channels](channels.md).

## Visão Geral

Um channel é um servidor MCP que roda na mesma máquina que o Claude Code. O Claude Code o inicia como um subprocesso e se comunica via stdio. Seu servidor de channel faz a ponte entre sistemas externos e a sessão:

- **Plataformas de chat** (Telegram, Discord): seu plugin roda localmente e faz polling na API da plataforma. Quando alguém envia DM para o bot, o plugin recebe a mensagem e a encaminha ao Claude.
- **Webhooks** (CI, monitoramento): seu servidor escuta em uma porta HTTP local. Sistemas externos fazem POST nessa porta, e seu servidor envia o payload ao Claude.

## Requisitos

- [`@modelcontextprotocol/sdk`](https://www.npmjs.com/package/@modelcontextprotocol/sdk) (SDK do MCP)
- Runtime compatível com Node.js: [Bun](https://bun.sh), [Node](https://nodejs.org) ou [Deno](https://deno.com)

Seu servidor deve:

1. Declarar a capability `claude/channel` para que o Claude Code registre um listener de notificações
2. Emitir eventos `notifications/claude/channel` quando algo acontecer
3. Conectar via [stdio transport](https://modelcontextprotocol.io/docs/concepts/transports#standard-io)

## Exemplo: Receptor de Webhook

Um servidor de arquivo único que escuta requisições HTTP e as encaminha para sua sessão do Claude Code.

### 1. Criar o Projeto

```bash
mkdir webhook-channel && cd webhook-channel
bun add @modelcontextprotocol/sdk
```

### 2. Escrever o Servidor

```ts
// webhook.ts
#!/usr/bin/env bun
import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

const mcp = new Server(
  { name: 'webhook', version: '0.0.1' },
  {
    capabilities: { experimental: { 'claude/channel': {} } },
    instructions: 'Eventos do webhook channel chegam como <channel source="webhook" ...>. Leia-os e aja, nenhuma resposta esperada.',
  },
)

await mcp.connect(new StdioServerTransport())

Bun.serve({
  port: 8788,
  hostname: '127.0.0.1',
  async fetch(req) {
    const body = await req.text()
    await mcp.notification({
      method: 'notifications/claude/channel',
      params: {
        content: body,
        meta: { path: new URL(req.url).pathname, method: req.method },
      },
    })
    return new Response('ok')
  },
})
```

### 3. Registrar no MCP Config

```json
// .mcp.json
{
  "mcpServers": {
    "webhook": { "command": "bun", "args": ["./webhook.ts"] }
  }
}
```

### 4. Testar

```bash
# Terminal 1: inicia Claude Code com a flag de desenvolvimento
claude --dangerously-load-development-channels server:webhook

# Terminal 2: simula um webhook
curl -X POST localhost:8788 -d "build falhou na main: https://ci.example.com/run/1234"
```

O payload chega como:

```
<channel source="webhook" path="/" method="POST">build falhou na main: https://ci.example.com/run/1234</channel>
```

## Opções do Servidor

| Campo | Tipo | Descrição |
|-------|------|-------------|
| `capabilities.experimental['claude/channel']` | `object` | **Obrigatório.** Sempre `{}`. Registra o listener de notificações |
| `capabilities.experimental['claude/channel/permission']` | `object` | Opcional. Declara que o channel pode receber relay de permissões |
| `capabilities.tools` | `object` | Apenas bidirecional. Sempre `{}`. Habilita descoberta de ferramentas |
| `instructions` | `string` | Recomendado. Adicionado ao system prompt do Claude |

## Formato da Notificação

Emita `notifications/claude/channel` com dois params:

| Campo | Tipo | Descrição |
|-------|------|-------------|
| `content` | `string` | O corpo do evento. Entregue como o corpo da tag `<channel>` |
| `meta` | `Record<string, string>` | Opcional. Cada entrada vira um atributo na tag `<channel>` |

```ts
await mcp.notification({
  method: 'notifications/claude/channel',
  params: {
    content: 'build falhou na main',
    meta: { severity: 'high', run_id: '1234' },
  },
})
```

Resultado no contexto do Claude:

```
<channel source="your-channel" severity="high" run_id="1234">
build falhou na main
</channel>
```

**Nota sobre chaves de meta:** apenas letras, dígitos e underscores. Chaves com hífens são descartadas silenciosamente.

## Expor uma Ferramenta de Resposta (Bidirecional)

Para channels bidirecionais (pontes de chat), exponha uma ferramenta MCP padrão:

```ts
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js'

// Descoberta de tools
mcp.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [{
    name: 'reply',
    description: 'Envia uma mensagem de volta por este channel',
    inputSchema: {
      type: 'object',
      properties: {
        chat_id: { type: 'string', description: 'A conversa para responder' },
        text: { type: 'string', description: 'A mensagem para enviar' },
      },
      required: ['chat_id', 'text'],
    },
  }],
}))

// Handler da tool
mcp.setRequestHandler(CallToolRequestSchema, async req => {
  if (req.params.name === 'reply') {
    const { chat_id, text } = req.params.arguments as { chat_id: string; text: string }
    await sendToYourPlatform(chat_id, text)
    return { content: [{ type: 'text', text: 'enviado' }] }
  }
  throw new Error(`tool desconhecida: ${req.params.name}`)
})
```

Atualize `instructions` para que o Claude saiba usar a ferramenta:

```ts
instructions: 'Mensagens chegam como <channel source="..." chat_id="...">. Responda com a tool reply, passando o chat_id da tag.'
```

## Filtrar Mensagens de Entrada (Segurança)

Um channel sem filtro é um vetor de prompt injection. Sempre verifique o remetente contra uma allowlist **antes** de emitir:

```ts
const allowed = new Set(loadAllowlist())

// No seu handler de mensagem:
if (!allowed.has(message.from.id)) {
  return  // descarta silenciosamente
}
await mcp.notification({ ... })
```

**Importante:** Filtre pelo ID do remetente (`message.from.id`), não pelo chat/sala (`message.chat.id`). Em grupos, qualquer pessoa na sala poderia injetar mensagens.

## Relay de Permissões

> Requer Claude Code v2.1.81+

Channels bidirecionais podem encaminhar prompts de permissão para aprovação remota.

### Como Funciona

1. Claude Code gera um request ID e notifica seu servidor
2. Seu servidor encaminha o prompt para a plataforma de chat
3. O usuário remoto responde com `yes <id>` ou `no <id>`
4. Seu handler analisa a resposta e emite um veredito

O diálogo no terminal local permanece aberto — a primeira resposta (local ou remota) é aplicada.

### Implementação

**1. Declare a capability:**

```ts
capabilities: {
  experimental: {
    'claude/channel': {},
    'claude/channel/permission': {},  // opt-in ao relay
  },
  tools: {},
},
```

**2. Trate a requisição de entrada:**

```ts
import { z } from 'zod'

const PermissionRequestSchema = z.object({
  method: z.literal('notifications/claude/channel/permission_request'),
  params: z.object({
    request_id: z.string(),
    tool_name: z.string(),
    description: z.string(),
    input_preview: z.string(),
  }),
})

mcp.setNotificationHandler(PermissionRequestSchema, async ({ params }) => {
  send(
    `Claude quer executar ${params.tool_name}: ${params.description}\n\n` +
    `Responda "yes ${params.request_id}" ou "no ${params.request_id}"`,
  )
})
```

**3. Intercepte o veredito no handler de entrada:**

```ts
const PERMISSION_REPLY_RE = /^\s*(y|yes|n|no)\s+([a-km-z]{5})\s*$/i

// No seu handler de mensagens de entrada:
const m = PERMISSION_REPLY_RE.exec(message.text)
if (m) {
  await mcp.notification({
    method: 'notifications/claude/channel/permission',
    params: {
      request_id: m[2].toLowerCase(),
      behavior: m[1].toLowerCase().startsWith('y') ? 'allow' : 'deny',
    },
  })
  return  // não encaminha como chat
}
```

### Campos da Requisição de Permissão

| Campo | Descrição |
|-------|-------------|
| `request_id` | 5 letras minúsculas (sem `l`). Inclua no prompt para ser repetido na resposta |
| `tool_name` | Nome da ferramenta (ex.: `Bash`, `Write`) |
| `description` | Resumo legível do que a chamada da ferramenta faz |
| `input_preview` | Argumentos da ferramenta como JSON, truncados em 200 caracteres |

## Empacotar como Plugin

Para tornar seu channel instalável e compartilhável:

1. Empacote-o como um [plugin](https://code.claude.com/docs/en/plugins)
2. Publique em um [marketplace](https://code.claude.com/docs/en/plugin-marketplaces)
3. Usuários instalam com `/plugin install` e habilitam com `--channels plugin:<name>@<marketplace>`

Channels publicados em marketplaces customizados ainda requerem `--dangerously-load-development-channels` até serem adicionados à allowlist oficial ou ao `allowedChannelPlugins` da organização.

## Testes Durante a Research Preview

Channels customizados não estão na allowlist aprovada. Use a flag de desenvolvimento:

```bash
# Plugin em desenvolvimento
claude --dangerously-load-development-channels plugin:seuplugin@seumarketplace

# Servidor bare do .mcp.json
claude --dangerously-load-development-channels server:webhook
```

O bypass é por entrada. A política `channelsEnabled` da organização ainda se aplica.

## Referências

- [Guia de Channels](channels.md) — configuração dos channels oficiais (Telegram, Discord, iMessage)
- [Implementações funcionais](https://github.com/anthropics/claude-plugins-official/tree/main/external_plugins) — código completo de servidor com pareamento, tools de resposta e anexos de arquivo
- [MCP](https://modelcontextprotocol.io) — o protocolo subjacente que os servidores de channel implementam
