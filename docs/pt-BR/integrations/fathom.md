# Integração com Fathom

O Fathom grava e transcreve reuniões, fornecendo resumos, transcrições e action items. O agente @clawdia usa o Fathom para acompanhar discussões, decisões e follow-ups em todas as chamadas.

## Configuração

### 1. Obter Sua API Key

1. Acesse [fathom.video](https://fathom.video)
2. Vá em **Settings > API**
3. Copie sua API key (requer o plano Fathom Team ou Enterprise)

### 2. Configurar .env

```env
FATHOM_API_KEY=your_api_key_here
```

### 3. Testar a Conexão

```bash
make sync
```

Isso busca reuniões recentes no Fathom, salva transcrições e resumos localmente e atualiza o índice de reuniões.

## Comandos Disponíveis

A skill `int-fathom` consulta a API do Fathom via shell script:

| Comando | O que faz |
|---|---|
| `meetings` | Lista reuniões recentes |
| `meetings --include-summary` | Lista reuniões com resumos por IA |
| `meetings --include-actions` | Lista reuniões com action items |
| `meetings --include-transcript` | Lista reuniões com transcrições completas |
| `meetings --after DATE --before DATE` | Filtra por intervalo de datas |
| `meetings --recorded-by EMAIL` | Filtra pelo gravador |
| `meetings --team NAME` | Filtra por time |
| `summary RECORDING_ID` | Obtém o resumo de uma gravação específica |
| `transcript RECORDING_ID` | Obtém a transcrição de uma gravação específica |
| `teams` | Lista times |
| `members` | Lista membros do time |

## Principais Dados

- Título da reunião, data, duração e participantes
- Resumos gerados por IA (formatados em markdown)
- Action items com responsáveis
- Transcrições completas com identificação de quem fala
- Filtragem por time e participantes

## Skills Que Usam o Fathom

| Skill | O que faz |
|---|---|
| `int-fathom` | Consultas diretas à API do Fathom — reuniões, resumos, transcrições |
| `int-sync-meetings` | Pipeline completo de sync — busca, deduplica, salva e indexa reuniões |

## Rotinas Automatizadas

| Rotina | Agendamento | Comando make |
|---|---|---|
| Sync Meetings | A cada 30 min | `make sync` |
