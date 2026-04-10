# Integração com YouTube

A YouTube Data API v3 fornece estatísticas de canal, métricas de vídeos e dados de engajamento. O agente @pixel a usa para analytics de redes sociais e acompanhamento de performance de conteúdo. Suporta múltiplas contas via OAuth.

## Configuração

### 1. Criar Credenciais OAuth

1. Acesse [Google Cloud Console](https://console.cloud.google.com)
2. Habilite a **YouTube Data API v3**
3. Crie um **OAuth 2.0 Client ID** (Web application)
4. Em **Authorized redirect URIs**, adicione: `http://localhost:8765/callback/youtube`

### 2. Configurar .env

```env
YOUTUBE_OAUTH_CLIENT_ID=your_client_id_here
YOUTUBE_OAUTH_CLIENT_SECRET=your_client_secret_here
```

### 3. Conectar Sua Conta

```bash
make social-auth
```

Abra a página de Integrations no dashboard e clique em **Connect** no YouTube. Complete o fluxo OAuth. Os tokens são salvos no `.env` automaticamente.

### 4. Testar a Conexão

```bash
make social
```

## Comandos Disponíveis

A skill `int-youtube` consulta a YouTube Data API:

| Comando | O que faz |
|---|---|
| `accounts` | Lista as contas do YouTube configuradas |
| `channel_stats [account]` | Inscritos, visualizações totais, quantidade de vídeos |
| `recent_videos [account] [N]` | Últimos N vídeos com métricas |
| `top_videos [account] [N]` | Top N vídeos por visualizações |
| `video_stats VIDEO_ID` | Estatísticas de vídeos específicos |
| `comments VIDEO_ID [N]` | Comentários de um vídeo |
| `summary` | Resumo consolidado de todas as contas |

## Principais Métricas

- Inscritos (com delta diário/semanal/mensal)
- Visualizações totais e por vídeo
- Taxa de engajamento: (curtidas + comentários) / visualizações
- Vídeo de melhor performance do período
- Frequência de publicação
- Sentimento dos comentários recentes

## Skills Que Usam o YouTube

| Skill | O que faz |
|---|---|
| `int-youtube` | Consultas diretas à YouTube API |
| `social-youtube-report` | Relatório HTML de analytics do YouTube |
| `social-analytics-report` | Analytics cross-platform (inclui YouTube) |

## Rotinas Automatizadas

| Rotina | Agendamento | Comando make |
|---|---|---|
| Social Analytics | 18:00 BRT diário | `make social` |
| Social Weekly | Sexta 08:15 BRT | `make social` |
| Social Monthly | Dia 1 do mês | `make social` |
