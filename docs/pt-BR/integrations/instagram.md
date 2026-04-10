# Integração com Instagram

A Instagram Graph API fornece estatísticas de perfil, engajamento de posts, alcance e impressões. O agente @pixel a usa para analytics de redes sociais. Suporta múltiplas contas via OAuth através do Facebook.

## Configuração

### 1. Criar um App no Facebook

1. Acesse [developers.facebook.com](https://developers.facebook.com)
2. Crie um novo app (tipo: Business)
3. Vá em **Settings > Basic**
4. Copie o **App ID** e o **App Secret**
5. Vá em **Facebook Login > Settings** e adicione o redirect URI:
   - `http://localhost:8765/callback/instagram`
   - Se usar ngrok, adicione também sua URL do ngrok: `https://your-id.ngrok.io/callback/instagram`

### 2. Configurar .env

```env
META_APP_ID=your_app_id_here
META_APP_SECRET=your_app_secret_here
```

### 3. Conectar Sua Conta

```bash
make social-auth
```

Abra a página de Integrations no dashboard e clique em **Connect** no Instagram. Complete o fluxo OAuth do Facebook. A conta Instagram Business/Creator vinculada à sua Facebook Page será conectada.

### 4. Testar a Conexão

```bash
make social
```

## Comandos Disponíveis

A skill `int-instagram` consulta a Instagram Graph API:

| Comando | O que faz |
|---|---|
| `accounts` | Lista as contas do Instagram configuradas |
| `profile [account]` | Seguidores, bio, quantidade de mídias |
| `recent_posts [account] [N]` | Últimos N posts com engajamento |
| `top_posts [account] [N]` | Top N posts por engajamento |
| `post_insights POST_ID` | Insights detalhados de um post específico |
| `account_insights [account]` | Impressões, alcance, visitas ao perfil (30 dias) |
| `summary` | Resumo consolidado de todas as contas |

## Principais Métricas

- Seguidores (delta via snapshots diários)
- Taxa de engajamento: (curtidas + comentários) / seguidores
- Alcance e impressões
- Visitas ao perfil
- Melhor post do período
- Performance de Reels vs. posts estáticos
- Frequência de publicação

## Rate Limits

- Endpoints de plataforma: 4800 chamadas por 24 horas
- Business Discovery / Hashtag: 200 chamadas por hora por usuário

## Skills Que Usam o Instagram

| Skill | O que faz |
|---|---|
| `int-instagram` | Consultas diretas à Instagram Graph API |
| `social-instagram-report` | Relatório HTML de analytics do Instagram |
| `social-analytics-report` | Analytics cross-platform (inclui Instagram) |

## Rotinas Automatizadas

| Rotina | Agendamento | Comando make |
|---|---|---|
| Social Analytics | 18:00 BRT diário | `make social` |
| Social Weekly | Sexta 08:15 BRT | `make social` |
| Social Monthly | Dia 1 do mês | `make social` |
