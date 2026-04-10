# Integração com LinkedIn

A LinkedIn API fornece informações de perfil e estatísticas de organização. O agente @pixel a usa para analytics de redes sociais. Suporta múltiplas contas via OAuth.

## Configuração

### 1. Criar um App no LinkedIn

1. Acesse [linkedin.com/developers](https://www.linkedin.com/developers/)
2. Crie um novo app
3. Vá na aba **Auth**
4. Copie o **Client ID** e o **Client Secret**
5. Em **Authorized redirect URLs**, adicione:
   - `http://localhost:8765/callback/linkedin`
   - Se usar ngrok, adicione também sua URL do ngrok: `https://your-id.ngrok.io/callback/linkedin`

### 2. Configurar .env

```env
LINKEDIN_CLIENT_ID=your_client_id_here
LINKEDIN_CLIENT_SECRET=your_client_secret_here
```

### 3. Conectar Sua Conta

```bash
make social-auth
```

Abra a página de Integrations no dashboard e clique em **Connect** no LinkedIn. Complete o fluxo OAuth.

### 4. Testar a Conexão

```bash
make social
```

## Comandos Disponíveis

A skill `int-linkedin` consulta a LinkedIn API:

| Comando | O que faz |
|---|---|
| `accounts` | Lista as contas do LinkedIn configuradas |
| `profile [account]` | Nome, e-mail, foto |
| `my_posts [account] [N]` | Posts recentes (requer escopo `w_member_social`) |
| `post_stats POST_URN` | Reações e comentários de um post |
| `org_followers [account]` | Seguidores da organização (requer Advertising API) |
| `summary` | Resumo consolidado de todas as contas |

## Escopos Disponíveis

| Escopo | Status | Produto LinkedIn |
|---|---|---|
| `openid profile email` | Ativo | Sign In with OpenID Connect |
| `w_member_social` | Ativo | Share on LinkedIn |
| `r_organization_social` | Pendente | Advertising API (requer aprovação) |
| `r_organization_admin` | Pendente | Advertising API (requer aprovação) |

## Limitações Atuais

- **Posts:** Leitura de posts requer o escopo `w_member_social`
- **Analytics de Company Page:** Requer aprovação da Advertising API (pendente)
- **Workaround:** Exporte CSV do LinkedIn Analytics para dados de Company Page

## Skills Que Usam o LinkedIn

| Skill | O que faz |
|---|---|
| `int-linkedin` | Consultas diretas à LinkedIn API |
| `social-linkedin-report` | Relatório HTML de analytics do LinkedIn |
| `social-analytics-report` | Analytics cross-platform (inclui LinkedIn) |

## Rotinas Automatizadas

| Rotina | Agendamento | Comando make |
|---|---|---|
| Social Analytics | 18:00 BRT diário | `make social` |
| Social Weekly | Sexta 08:15 BRT | `make social` |
| Social Monthly | Dia 1 do mês | `make social` |
