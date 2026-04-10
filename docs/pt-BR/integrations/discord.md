# Integração com Discord

A integração com Discord permite monitoramento de comunidade, recuperação de mensagens, gerenciamento de canais e relatórios automatizados de pulse via agente @pulse.

> **Discord Channel vs Discord API:** Esta página cobre a **integração da API do Discord** usada pelo @pulse para monitoramento de comunidade (leitura de mensagens, envio de anúncios, gerenciamento de canais). Também existe um **Channel** do Discord — uma ponte de chat bidirecional que envia DMs para sua sessão do Claude Code. Eles são independentes e podem coexistir. Veja o [Guia de Channels](../guides/channels.md#setup-discord-channel) para configurar o canal.

## Configuração

### 1. Criar um Bot no Discord

1. Acesse [discord.com/developers/applications](https://discord.com/developers/applications)
2. Clique em **New Application**, dê um nome (ex: "Dvelo IA Bot")
3. Vá em **Bot** na barra lateral
4. Clique em **Reset Token** e copie o token — você vai precisar dele

Em **Privileged Gateway Intents**, habilite:
- **Message Content Intent** (obrigatório para ler mensagens)
- **Server Members Intent** (opcional, para estatísticas de membros)

### 2. Obter o Guild ID

1. No Discord, vá em **User Settings > Advanced** e habilite o **Developer Mode**
2. Clique com o botão direito no nome do seu servidor na barra lateral
3. Clique em **Copy Server ID** — esse é o seu Guild ID

### 3. Convidar o Bot

Construa uma URL de convite com as permissões necessárias:

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_APP_ID&permissions=66560&scope=bot
```

A permissão `66560` inclui:
- Read Messages / View Channels
- Read Message History
- Send Messages

Substitua `YOUR_APP_ID` pelo Application ID do portal de desenvolvedores (disponível na página General Information).

### 4. Configurar .env

```env
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_GUILD_ID=your_guild_id_here
```

Você pode definir essas variáveis pelo terminal ou pelo editor de .env do dashboard (Config > .env).

### 5. Testar a Conexão

```bash
make community
```

Isso executa a rotina diária de community pulse, que lê mensagens de todos os canais de texto nas últimas 24 horas e gera um relatório HTML. Se o token do bot e o guild ID estiverem corretos, você verá na saída a confirmação do número de mensagens obtidas.

## O Que Ela Faz

A integração com Discord alimenta várias rotinas e skills:

| Skill / Rotina | O que faz |
|---|---|
| `discord-get-messages` | Busca mensagens de canais específicos com filtros de data |
| `discord-list-channels` | Lista todos os canais do guild |
| `discord-send-message` | Envia mensagens para um canal |
| `discord-manage-channel` | Atualiza nomes, tópicos e permissões de canais |
| `discord-create-channel` | Cria novos canais de texto, voz ou anúncios |
| `pulse-daily` | Community pulse diário — sentimento, principais tópicos, dúvidas de suporte |
| `pulse-weekly` | Agregado semanal com tendências e estatísticas de contribuidores |
| `pulse-monthly` | Relatório mensal com MAM, crescimento e análise semana a semana |
| `pulse-faq-sync` | Extrai perguntas recorrentes para a base de conhecimento de FAQ |

## Rotinas Automatizadas

Estas rotinas usam dados do Discord e rodam em horários agendados:

| Rotina | Agendamento | Comando make |
|---|---|---|
| Community Pulse (diário) | 20:00 BRT | `make community` |
| FAQ Sync | 20:15 BRT | `make faq` |
| Community Weekly | Segunda 09:30 BRT | `make community-week` |
| Community Monthly | Dia 1 do mês | `make community-month` |

## Filtragem de Canais

Por padrão, o community pulse lê todos os canais de texto. Para filtrar canais específicos, configure-os em `config/workspace.yaml`:

```yaml
integrations:
  discord:
    guild_id: "your_guild_id"
    channels:
      include:
        - general
        - support
        - feedback
      exclude:
        - bot-spam
        - admin-only
```

## Troubleshooting

**"401 Unauthorized"** — Seu token de bot é inválido ou expirou. Gere um novo no portal de desenvolvedores.

**"Missing Access"** — O bot não está no servidor ou não tem permissão de Read Messages. Reconvide com as permissões corretas.

**Nenhuma mensagem retornada** — Verifique se o **Message Content Intent** está habilitado nas configurações do bot. Sem ele, o conteúdo das mensagens fica vazio para bots em servidores com mais de 100 membros.
