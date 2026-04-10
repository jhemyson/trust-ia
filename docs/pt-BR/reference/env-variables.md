# Referência de Variáveis de Ambiente

Todas as variáveis de ambiente são definidas em `.env` (gerado pelo `make setup`). Veja `.env.example` para o template.

## Omie ERP

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `OMIE_APP_KEY` | Para rotinas financeiras | App key da API do Omie |
| `OMIE_APP_SECRET` | Para rotinas financeiras | App secret da API do Omie |

**Como obter**: Dashboard do Omie > Configurações > Integrações > API. Crie um app para obter a key e o secret.

## Stripe

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `STRIPE_SECRET_KEY` | Para rotinas financeiras | Secret API key do Stripe (começa com `sk_live_` ou `sk_test_`) |

**Como obter**: [dashboard.stripe.com](https://dashboard.stripe.com) > Developers > API Keys. Use a secret key (não a publishable key).

## Todoist

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `TODOIST_API_TOKEN` | Para gestão de tarefas | Token pessoal da API do Todoist |

**Como obter**: [app.todoist.com](https://app.todoist.com) > Settings > Integrations > Developer > API Token.

## Fathom (Reuniões)

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `FATHOM_API_KEY` | Para sincronização de reuniões | API key do Fathom |

**Como obter**: [fathom.video](https://fathom.video) > Settings > API. Gere uma API key.

## Discord

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `DISCORD_BOT_TOKEN` | Para rotinas de comunidade | Token do bot do Discord |
| `DISCORD_GUILD_ID` | Para rotinas de comunidade | ID do servidor (guild) |

**Como obter**:
- Token do bot: [discord.com/developers](https://discord.com/developers) > New Application > Bot > Token
- Guild ID: Ative o Developer Mode nas configurações do Discord, depois clique com o botão direito no seu servidor > Copy Server ID

## Telegram

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | Para notificações | Token do bot obtido com @BotFather |
| `TELEGRAM_CHAT_ID` | Para notificações | ID do chat para o qual enviar mensagens |

**Como obter**:
- Token do bot: Envie mensagem para [@BotFather](https://t.me/BotFather) no Telegram, use `/newbot`
- Chat ID: Envie `/start` para o seu bot, depois chame `https://api.telegram.org/bot<TOKEN>/getUpdates` para encontrar o chat ID

## YouTube OAuth

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `YOUTUBE_OAUTH_CLIENT_ID` | Para analytics do YouTube | Client ID do OAuth do Google |
| `YOUTUBE_OAUTH_CLIENT_SECRET` | Para analytics do YouTube | Client secret do OAuth do Google |

**Como obter**: [Google Cloud Console](https://console.cloud.google.com) > APIs & Services > Credentials > Create OAuth Client ID. Habilite a YouTube Data API v3.

## Meta / Instagram OAuth

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `META_APP_ID` | Para analytics do Instagram | App ID do Facebook/Meta |
| `META_APP_SECRET` | Para analytics do Instagram | App secret do Facebook/Meta |

**Como obter**: [developers.facebook.com](https://developers.facebook.com) > My Apps > Create App > Settings > Basic. Habilite a Instagram Graph API.

## LinkedIn OAuth

| Variável | Obrigatório | Descrição |
|----------|----------|-------------|
| `LINKEDIN_CLIENT_ID` | Para analytics do LinkedIn | Client ID do app do LinkedIn |
| `LINKEDIN_CLIENT_SECRET` | Para analytics do LinkedIn | Client secret do app do LinkedIn |

**Como obter**: [linkedin.com/developers](https://linkedin.com/developers) > My Apps > Create App > aba Auth. Solicite os escopos `r_organization_social` e `r_liteprofile`.

## Contas de Redes Sociais

Contas de redes sociais são gerenciadas pela página de Integrações do dashboard após o setup de OAuth. Os tokens são armazenados com este padrão:

```env
SOCIAL_{PLATFORM}_{N}_{FIELD}
```

Exemplos:

```env
SOCIAL_YOUTUBE_1_LABEL=Meu Canal
SOCIAL_YOUTUBE_1_ACCESS_TOKEN=ya29...
SOCIAL_YOUTUBE_1_CHANNEL_ID=UC...

SOCIAL_INSTAGRAM_1_LABEL=Perfil Principal
SOCIAL_INSTAGRAM_1_ACCESS_TOKEN=EAA...
SOCIAL_INSTAGRAM_1_USER_ID=17841...

SOCIAL_LINKEDIN_1_LABEL=Página da Empresa
SOCIAL_LINKEDIN_1_ACCESS_TOKEN=AQ...
SOCIAL_LINKEDIN_1_ORG_ID=12345
```

Essas variáveis são preenchidas automaticamente quando você conecta contas pelo dashboard.

## Obrigatórias vs Opcionais

**Nenhuma variável é estritamente obrigatória** — o Dvelo IA funciona com quaisquer integrações que você habilitar. Mas rotinas específicas precisam das suas respectivas chaves:

| Rotina | Variáveis Necessárias |
|---------|-------------------|
| Briefing matinal | Nenhuma (usa o MCP do Google para calendário/e-mail) |
| Financial pulse | `STRIPE_SECRET_KEY`, `OMIE_APP_KEY`, `OMIE_APP_SECRET` |
| Community pulse | `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID` |
| Social analytics | Tokens de contas sociais (via dashboard) |
| Meeting sync | `FATHOM_API_KEY` |
| Notificações do Telegram | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` |
| Gestão de tarefas | `TODOIST_API_TOKEN` |
| Licensing | Nenhuma variável de ambiente (usa a API de licensing diretamente) |

Google Calendar e Gmail são conectados via servidores MCP configurados nas configurações do Claude Code, não através de variáveis do `.env`.
