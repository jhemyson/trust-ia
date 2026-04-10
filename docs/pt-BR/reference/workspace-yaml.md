# Referência do workspace.yaml

O arquivo `config/workspace.yaml` é a configuração central da sua instância do Dvelo IA. Ele é gerado pelo `make setup` e lido pelo dashboard, pelo scheduler e pelos scripts de setup.

## Localização

```
config/workspace.yaml
```

## Formato

```yaml
name: "Meu Workspace"
owner: "Seu Nome"
company: "Sua Empresa"
timezone: "America/Sao_Paulo"
language: "pt-BR"
port: 8080
```

## Campos

### name

**Tipo:** string
**Obrigatório:** sim

Nome de exibição do workspace. Mostrado no cabeçalho do dashboard e nos relatórios.

### owner

**Tipo:** string
**Obrigatório:** sim

Seu nome. Usado na geração do CLAUDE.md e na atribuição de relatórios.

### company

**Tipo:** string
**Obrigatório:** sim

Nome da empresa. Usado nos cabeçalhos de relatórios e no contexto financeiro.

### timezone

**Tipo:** string (fuso horário IANA)
**Obrigatório:** sim
**Padrão:** `America/Sao_Paulo`

Controla o agendamento de todas as rotinas. O scheduler usa isso para determinar quando executar briefings matinais, relatórios de fim de dia etc. Deve ser um [identificador de fuso horário IANA](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones) válido.

Valores comuns:
- `America/New_York` — Leste dos EUA
- `America/Chicago` — Centro dos EUA
- `America/Los_Angeles` — Pacífico dos EUA
- `America/Sao_Paulo` — Brasil (BRT)
- `Europe/London` — Reino Unido
- `Europe/Berlin` — Europa Central
- `Asia/Tokyo` — Japão

### language

**Tipo:** string (código de idioma)
**Obrigatório:** sim
**Padrão:** `pt-BR`

Idioma para respostas dos agentes e relatórios gerados. Os agentes usam isso para determinar o idioma de saída.

Valores comuns:
- `pt-BR` — Português do Brasil
- `en` — Inglês
- `es` — Espanhol

### port

**Tipo:** inteiro
**Obrigatório:** sim
**Padrão:** `8080`

Porta do dashboard web. O backend Flask e o frontend React são servidos nessa porta.

```bash
# O dashboard estará disponível em:
http://localhost:{porta}
```

## Como É Usado

| Componente | Lê | Usa |
|-----------|-------|------|
| `make setup` | Gera o arquivo | Wizard interativo |
| Backend do dashboard | `port` | Binding do servidor |
| Frontend do dashboard | `name`, `owner` | Exibição na UI |
| Scheduler | `timezone` | Agendamento de rotinas |
| setup.py (geração do CLAUDE.md) | Todos os campos | Geração de contexto |

## Edição

Você pode editar o arquivo diretamente:

```bash
nano config/workspace.yaml
```

Ou reexecutar o assistente de setup para regerá-lo:

```bash
make setup
```

Mudanças em `port` exigem reiniciar o dashboard (`make dashboard-app`). Mudanças em `timezone` exigem reiniciar o scheduler (`make scheduler`).

## Arquivos Complementares

O assistente de setup também gera estes arquivos junto com o `workspace.yaml`:

| Arquivo | Finalidade |
|------|---------|
| `config/routines.yaml` | Agendamentos de rotinas e estado habilitado/desabilitado |
| `.env` | Chaves de API para integrações |
| `CLAUDE.md` | Arquivo de contexto para sessões do Claude Code |
