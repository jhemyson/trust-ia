# Visão Geral das Rotinas

Rotinas são workflows automatizados (ADWs -- AI Developer Workflows) que rodam em um agendamento. Há dois tipos:

- **Rotinas de IA** -- invocam o Claude Code CLI com um agent para executar tarefas de raciocínio (relatórios, análises, decisões). Consomem tokens por execução.
- **Rotinas sistemáticas** -- scripts Python puros que executam operações determinísticas (chamadas de API, operações em arquivos, transformações de dados). Sem IA, sem tokens, sem custo, rodam em segundos.

## Core vs Custom

```
ADWs/routines/
  good_morning.py       # Core (vem com o repo, fixado em scheduler.py)
  end_of_day.py         # Core
  memory_sync.py        # Core
  memory_lint.py        # Core
  weekly_review.py      # Core
  examples/             # Rotinas de exemplo (versionadas com o repo)
    community_daily.py
    financial_pulse.py
    ...
  custom/               # Criadas pelo usuário (gitignored), agendadas via routines.yaml
    my_routine.py
    ...
```

**Rotinas core** vêm com o repositório e cobrem o loop diário essencial: good_morning, end_of_day, memory_sync, memory_lint e weekly_review. Seus agendamentos estão fixados em `scheduler.py` — eles NÃO vêm de `config/routines.yaml`. Veja [Rotinas Core](core-routines.md) para uma explicação detalhada de cada uma e por que importam.

> **Descoberta Dinâmica:** Rotinas são descobertas dinamicamente varrendo os arquivos de script. O agent é extraído do docstring de cada script (padrão `via AgentName`). Sem mapeamentos hardcoded — adicione um novo script e ele fica disponível automaticamente no dashboard, na API e no `make run`.

> **Nota:** A manutenção de memória segue o padrão LLM Wiki. A rotina `memory_sync` (diária) cuida do ingest com propagação de referências cruzadas (atualizando arquivos de memória relacionados quando um muda). A rotina `memory_lint` (semanal) faz health checks: detectando contradições, dados obsoletos, arquivos órfãos e lacunas de cobertura. Ambas as rotinas atualizam `memory/index.md` (catálogo) e `memory/log.md` (log de operações).

**Rotinas de exemplo** ficam em `ADWs/routines/examples/` e são versionadas junto com o repositório. São implementações de referência para integrações comuns (Discord, Stripe, YouTube, etc).

**Rotinas customizadas** ficam em `ADWs/routines/custom/` e estão no gitignore. Copie dos exemplos ou crie as suas. Apenas rotinas customizadas vão em `config/routines.yaml`. A skill `create-routine` ajuda a gerá-las.

## ADW Runner

Todas as rotinas usam `ADWs/runner.py`, que fornece:

- **`run_skill(skill, log_name, timeout, agent)`** -- executa uma skill via Claude Code CLI (rotina de IA)
- **`run_claude(prompt, log_name, timeout, agent)`** -- executa um prompt bruto (rotina de IA)
- **`run_script(func, log_name, timeout)`** -- executa uma função Python pura (rotina sistemática, sem IA)
- **`banner(title, subtitle)`** -- imprime um cabeçalho estilizado
- **`summary(results, title)`** -- imprime resumo de execução com estatísticas de custo/tokens

O runner cuida de:
- Invocar `claude --print --dangerously-skip-permissions --output-format json` (rotinas de IA)
- Executar funções Python diretamente com proteção de timeout (rotinas sistemáticas)
- Logar em arquivos JSONL (`ADWs/logs/YYYY-MM-DD.jsonl`)
- Salvar logs detalhados (`ADWs/logs/detail/`)
- Acumular métricas por rotina (`ADWs/logs/metrics.json`)
- Saída rica no terminal com indicadores de progresso

## Como um Script de Rotina Funciona

Toda rotina segue o mesmo padrão:

```python
#!/usr/bin/env python3
"""ADW: Financial Pulse -- Snapshot financeiro diário via Flux"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(
    os.path.abspath(__file__)))))
from runner import run_skill, banner, summary

def main():
    banner("Financial Pulse", "Stripe - Omie - MRR - Churn | @flux")

    results = []
    results.append(run_skill(
        "fin-daily-pulse",
        log_name="financial-pulse",
        timeout=600,
        agent="flux-finance"
    ))
    summary(results, "Financial Pulse")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nCancelado.")
```

Elementos-chave:
1. Importe o runner de `ADWs/runner.py`
2. Imprima um banner com o nome da rotina
3. Chame `run_skill()` com o nome da skill, log name, timeout e agent
4. Imprima um summary

Para rotinas de múltiplos passos, adicione múltiplos resultados à lista.

## config/routines.yaml

Este arquivo define o agendamento **apenas para rotinas customizadas**. Rotinas core (good_morning, end_of_day, memory_sync, weekly_review) estão fixadas em `scheduler.py` e não precisam de entradas aqui.

```yaml
daily:
  - name: "Community Pulse"
    script: community_daily.py
    time: "20:00"
    enabled: true

  - name: "Sync Meetings"
    script: sync_meetings.py
    interval: 30          # A cada 30 minutos em vez de horário fixo
    enabled: true

weekly:
  - name: "Financial Weekly"
    script: financial_weekly.py
    day: friday
    time: "07:30"
    enabled: true

  - name: "Linear Review"
    script: linear_review.py
    days: [monday, wednesday, friday]   # Múltiplos dias
    time: "09:00"
    enabled: true

monthly:
  - name: "Monthly Close"
    script: monthly_close.py
    day: 1                # Dia do mês
    time: "08:00"
    enabled: true
```

Campos:
- `name`: Nome de exibição
- `script`: Arquivo Python em `ADWs/routines/custom/` (ou `ADWs/routines/examples/`)
- `time`: Horário de execução (formato 24h, fuso horário local)
- `interval`: Rodar a cada N minutos (em vez de horário fixo)
- `day`: Dia da semana (weekly) ou dia do mês (monthly)
- `days`: Array para agendamentos semanais em múltiplos dias
- `enabled`: Liga/desliga sem precisar deletar

## Scheduler

Inicie o scheduler com:

```bash
make scheduler
```

Isso roda `scheduler.py`, que tem as rotinas core hardcoded e também lê `config/routines.yaml` para rotinas customizadas. O scheduler roda em primeiro plano e mostra o progresso em tempo real.

O dashboard também inicia/para o scheduler pela página **Services**.

## Criando Rotinas Customizadas

### Usando a skill

```
/create-routine
```

A skill `create-routine` te guia por:
1. O que a rotina faz
2. Qual agent roda a rotina
3. Qual skill ela invoca
4. O agendamento (diário/semanal/mensal)

Ela gera o script Python e atualiza `config/routines.yaml`. Nenhuma mudança no Makefile é necessária — rotinas são descobertas dinamicamente.

### Manualmente

1. Crie `ADWs/routines/custom/my_routine.py` seguindo o padrão acima
2. Adicione uma entrada em `config/routines.yaml`

## Execução Manual

Rotinas core têm targets de make dedicados. Todas as rotinas (core e customizadas) podem ser executadas pelo runner dinâmico:

```bash
# Targets core
make morning         # Briefing matinal
make eod             # Fim de dia
make memory          # Sincronização de memória
make memory-lint     # Lint de memória
make weekly          # Revisão semanal

# Runner dinâmico (qualquer rotina por ID)
make run R=fin-pulse        # Financial pulse
make run R=community        # Community pulse
make run R=licensing-month  # Licensing monthly

# Lista todas as rotinas disponíveis
make list-routines
```

Ou rode o script Python diretamente:

```bash
python3 ADWs/routines/custom/community_daily.py
```

## Scheduled Tasks (One-Off)

Para ações que devem rodar **uma única vez** em um horário específico (não recorrente), use **Scheduled Tasks** em vez de rotinas. Veja [Scheduled Tasks](scheduled-tasks.md) para detalhes.

```
"Post no LinkedIn sexta 10h" → scheduled task (uma única vez)
"Checar comunidade todo dia às 20h" → rotina (recorrente)
```

## Agent Teams (Experimental, Opt-in)

Versões multi-agent paralelas de rotinas de consolidação. Em vez de um agent coletar dados sequencialmente, os Agent Teams instanciam teammates específicos de domínio que trabalham em paralelo — cada um em sua própria janela de contexto.

**Trade-off:** custo de tokens ~3-5x maior, porém execução mais rápida e cada agent usa sua própria expertise de domínio.

| Target | Equivalente normal | Lead | Teammates |
|--------|------------------|------|-----------|
| `make team-strategy` | `make run R=strategy-digest` | @sage | @atlas, @flux, @pulse, @pixel |
| `make team-dashboard` | `make run R=dashboard` | @clawdia | @atlas, @flux, @pulse, @dex |
| `make team-weekly` | `make run R=weekly-review` | @clawdia | @atlas, @flux, @pulse |

Os scripts ficam em `ADWs/routines/teams/`. Essas rotinas **nunca são agendadas** — rode manualmente quando quiser velocidade ou análise cross-domain mais rica.

Requer a flag experimental (já habilitada em `.claude/settings.json`):

```json
{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }
```

Como funciona:
1. O agent lead (ex.: @sage) cria um agent team
2. Cada teammate é instanciado usando o tipo de agent correspondente (ex.: `atlas-project`)
3. Os teammates coletam dados de domínio em paralelo
4. O lead espera por todos os teammates e então sintetiza os achados no output final

Métricas de execuções de team aparecem como `team-strategy-digest`, `team-dashboard`, etc. em `metrics.json`, separadas das execuções normais — facilitando a comparação de custo e velocidade.

## Logs e Métricas

### Arquivos de log

```
ADWs/logs/
  2026-04-08.jsonl           # Log JSONL diário (uma linha por execução)
  metrics.json               # Métricas acumuladas por rotina
  detail/                    # stdout/stderr completo por execução
    20260408-200000-community-daily.log
```

### Visualizando logs

```bash
make logs            # Últimas entradas JSONL
make logs-detail     # Lista arquivos de log detalhados
make logs-tail       # Mostra o último log completo
make metrics         # Tabela de métricas por rotina
make clean-logs      # Remove logs com mais de 30 dias
```

### Formato das métricas

`metrics.json` rastreia por rotina:
- Total de execuções, sucessos, falhas, taxa de sucesso
- Duração média
- Custo total e médio (USD)
- Total de tokens de input/output
- Timestamp da última execução
