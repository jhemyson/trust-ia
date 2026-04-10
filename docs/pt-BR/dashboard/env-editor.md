# Editor de .env

O dashboard inclui um editor embutido para o arquivo `.env`, acessível em **Config** na barra lateral. Isso permite gerenciar chaves de API e configurações de integração sem precisar usar o terminal.

Requer a permissão `config:manage` (papel de admin por padrão).

## Dois Modos de Edição

### Modo Visual (padrão)

Exibe o arquivo `.env` como um formulário estruturado:
- Cada par `KEY=VALUE` é mostrado como um campo de input rotulado
- Comentários e cabeçalhos de seção são preservados como estão
- Valores vazios são destacados para que você identifique chaves faltantes

Para editar um valor, clique no campo, digite o novo valor e clique em **Save**.

### Modo Raw

Um editor de texto simples mostrando todo o conteúdo do arquivo `.env`. Use este modo quando precisar:
- Adicionar novas variáveis que não estão no template
- Reorganizar seções
- Colar várias chaves de uma só vez

Alterne entre os modos usando o botão **Visual / Raw** no topo do editor.

## Como os Segredos São Mascarados

No modo Visual, valores de chaves sensíveis são mascarados por padrão (mostrados como `*****`). O mascaramento se aplica a chaves que correspondem a padrões comuns:

- `*_TOKEN`
- `*_SECRET`
- `*_SECRET_KEY`
- `*_PASSWORD`
- `*_API_KEY`

Clique no ícone de olho ao lado de um campo para revelar o valor real. O valor bruto é sempre enviado ao backend ao salvar -- o mascaramento é apenas um recurso visual do frontend.

No modo Raw, todos os valores são mostrados em texto puro.

## Salvando e Recarregando

Quando você salva alterações:

1. O backend grava o novo conteúdo no arquivo `.env` no disco
2. O `python-dotenv` recarrega as variáveis no processo Flask em execução (`load_dotenv(override=True)`)
3. A alteração é registrada no **Audit Log** com o usuário responsável

Isso significa que **as alterações entram em vigor sem reiniciar o dashboard**. O processo Flask pega os novos valores imediatamente.

No entanto, observe que:
- **Rotinas em execução** usam seu próprio processo -- elas leem o `.env` no momento da execução, então novos valores se aplicam na próxima execução
- **O scheduler** lê o `.env` quando inicia cada rotina, então as alterações são capturadas automaticamente
- **Servidores MCP** configurados em `.claude/settings.json` podem precisar de um reinício do Claude Code para reconhecer as novas variáveis de ambiente

## Exemplo de Fluxo

1. Vá para **Config > .env** no dashboard
2. Encontre `DISCORD_BOT_TOKEN` na seção Discord
3. Clique no campo mascarado, cole seu token
4. Clique em **Save**
5. Execute `make community` para testar -- ele usará o novo token

## Estrutura do Arquivo .env

O arquivo `.env` segue um layout dividido em seções gerado pelo `make setup`:

```env
# -- Stripe -----------------------------------------------
STRIPE_SECRET_KEY=sk_live_...

# -- Discord -----------------------------------------------
DISCORD_BOT_TOKEN=seu_token
DISCORD_GUILD_ID=seu_guild_id

# -- Telegram -----------------------------------------------
TELEGRAM_BOT_TOKEN=seu_token
TELEGRAM_CHAT_ID=seu_chat_id
```

O editor preserva comentários e linhas em branco, então as seções permanecem organizadas após as edições.

## Referência da API

O editor de `.env` usa dois endpoints:

```
GET  /api/config/env    -- retorna {entries: [...], raw: "..."}
PUT  /api/config/env    -- aceita {entries: [...]} ou {raw: "..."}
```

Ambos exigem autenticação e a permissão `config:manage`.
