# Visão Geral das Integrações

O Dvelo IA se conecta a serviços externos através de três mecanismos: **servidores MCP**, **clientes de API** e **fluxos OAuth**. Cada integração fornece dados para um ou mais agentes e rotinas.

![Visão geral das integrações](../imgs/doc-integrations.png)

## Channels (Bidirecionais)

Channels são um tipo diferente de integração: sistemas externos **enviam** eventos para sua sessão do Claude Code em execução, e o Claude pode responder pelo mesmo canal. Diferente de clientes de API (que o Claude chama sob demanda) ou servidores MCP (que expõem ferramentas), os channels entregam mensagens em tempo real.

| Channel | Plataforma | Comando make | Guia |
|---------|----------|-------------|-------|
| Telegram | Mobile/Desktop | `make telegram` | [Setup](../guides/channels.md#setup-telegram) |
| Discord | Desktop/Mobile | `make discord-channel` | [Setup](../guides/channels.md#setup-discord-channel) |
| iMessage | Apenas macOS | `make imessage` | [Setup](../guides/channels.md#setup-imessage) |

> **Nota:** O Discord channel (chat bidirecional com o Claude Code) é separado da integração da API do Discord (monitoramento de comunidade via @pulse). Ambos podem coexistir.

Guia completo: [Channels](../guides/channels.md) | Referência técnica: [Channels Reference](../guides/channels-reference.md)

## Tipos de Integração

### Servidores MCP

Servidores Model Context Protocol rodam como processos sidecar junto ao Claude Code. Eles expõem ferramentas que o Claude pode chamar nativamente durante uma sessão.

| Integração | Servidor MCP | Usada por |
|---|---|---|
| Google Calendar | `google-calendar` | @clawdia (agenda, agendamentos) |
| Gmail | `gmail` | @clawdia (triagem, rascunhos, envio) |
| GitHub | `github` | @atlas (PRs, issues, releases) |
| Linear | `linear-server` | @atlas (issues, sprints) |
| Telegram | `plugin:telegram` | @clawdia (notificações, bot) |
| Canva | `canva` | @pixel (designs, apresentações) |
| Notion | `claude_ai_Notion` | Base de conhecimento |

Servidores MCP são configurados em `.claude/settings.json`. O Claude Code os inicia automaticamente quando suas ferramentas são necessárias.

### Clientes de API

Chamadas HTTP diretas para APIs de serviços, executadas por skills e rotinas via scripts Python.

| Integração | Usada por | Skills |
|---|---|---|
| Stripe | @flux | `int-stripe`, `fin-daily-pulse`, `fin-weekly-report` |
| Omie | @flux | `int-omie`, `fin-monthly-close-kickoff` |
| Discord | @pulse | `discord-get-messages`, `pulse-daily`, `pulse-weekly` |
| Fathom | @clawdia | `int-fathom`, `int-sync-meetings` |
| YouTube | @pixel | `int-youtube`, `social-youtube-report` |
| Instagram | @pixel | `int-instagram`, `social-instagram-report` |
| LinkedIn | @pixel | `int-linkedin`, `social-linkedin-report` |
| Evolution API | @pulse | `int-evolution-api`, `pulse-daily` |
| Evolution Go | @pulse | `int-evolution-go`, `pulse-daily` |
| Evo CRM | @nex | `int-evo-crm` |

Clientes de API leem credenciais do `.env` em tempo de execução.

### Fluxos OAuth

Contas de redes sociais (YouTube, Instagram, LinkedIn) usam OAuth para autenticação. O dashboard fornece um fluxo OAuth integrado:

1. Vá em **Integrations** no dashboard
2. Clique em **Connect** na plataforma desejada
3. Complete a tela de consentimento OAuth
4. Os tokens são salvos no `.env` automaticamente

O OAuth requer credenciais de cliente configuradas no `.env`:

```env
# YouTube
YOUTUBE_OAUTH_CLIENT_ID=...
YOUTUBE_OAUTH_CLIENT_SECRET=...

# Instagram / Meta
META_APP_ID=...
META_APP_SECRET=...

# LinkedIn
LINKEDIN_CLIENT_ID=...
LINKEDIN_CLIENT_SECRET=...
```

## Verificando o Status das Integrações

### Dashboard

A página **Integrations** mostra um card de status para cada serviço:
- **Verde** — conectado e funcionando
- **Amarelo** — credenciais presentes, mas não verificadas
- **Vermelho** — credenciais ausentes

### CLI

```bash
# Testar uma integração específica
make community     # testa Discord
make fin-pulse     # testa Stripe + Omie
make github        # testa GitHub
make social        # testa YouTube + Instagram + LinkedIn
```

## Configuração

Todas as credenciais de integração ficam em `.env`. O assistente de setup (`make setup`) gera esse arquivo com placeholders vazios para cada integração habilitada.

Você pode editar as credenciais através de:
- O **editor de .env** do dashboard (Config > .env)
- Diretamente no terminal: `nano .env`

Veja os guias individuais de integração para os passos de configuração:

**Financeiro e ERP:**
- [Stripe](stripe.md) — MRR, charges, assinaturas, churn
- [Omie](omie.md) — ERP brasileiro: clientes, notas fiscais, financeiro, estoque

**Reuniões e Tarefas:**
- [Fathom](fathom.md) — Gravações de reuniões, transcrições, action items
- [Todoist](todoist.md) — Gerenciamento de tarefas via CLI

**Mensageria:**
- [Telegram](telegram.md) — Mensagens de bot e notificações via MCP
- [Discord](discord.md) — Canais e mensagens de comunidade

**Redes Sociais:**
- [YouTube](youtube.md) — Estatísticas de canal, vídeos, engajamento (OAuth)
- [Instagram](instagram.md) — Perfil, posts, engajamento (Graph API + OAuth)
- [LinkedIn](linkedin.md) — Estatísticas de perfil e organização (OAuth)

**Desenvolvimento:**
- [GitHub](github.md) — PRs, issues, releases via MCP + CLI
- [Linear](linear.md) — Issues, sprints, acompanhamento de projeto via MCP
**Produtividade:**
- [Google Calendar + Gmail](google.md) — Agenda, agendamentos, triagem de e-mails
- [Obsidian](obsidian.md) — Gerenciamento de vault, notas, busca via CLI

## Suporte a Múltiplas Contas

Integrações de redes sociais suportam múltiplas contas por plataforma usando um padrão numerado:

```env
SOCIAL_YOUTUBE_1_LABEL=Main Channel
SOCIAL_YOUTUBE_1_ACCESS_TOKEN=ya29...
SOCIAL_YOUTUBE_1_CHANNEL_ID=UC...

SOCIAL_YOUTUBE_2_LABEL=Second Channel
SOCIAL_YOUTUBE_2_ACCESS_TOKEN=ya29...
SOCIAL_YOUTUBE_2_CHANNEL_ID=UC...
```

Skills de analytics agregam automaticamente todas as contas conectadas.
