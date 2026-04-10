# Criando Rotinas

Rotinas são tarefas automatizadas que rodam em um agendamento — snapshots financeiros diários, pulsos de comunidade, triagem de e-mails e mais. Use a skill `create-routine` para gerar tudo o que você precisa.

## Início Rápido

Basta dizer:

```
criar uma rotina
```

ou descrever o que quer:

```
quero automatizar uma verificação diária de concorrentes
```

O Claude guia você pelo setup.

## O que a Skill Pergunta

A skill `create-routine` coleta quatro coisas:

1. **O quê** — O que a rotina deve fazer? (ex.: "Verificar páginas de preços de concorrentes e resumir mudanças")
2. **Qual agente** — Quem a executa? (ex.: Sage para estratégia, Pulse para comunidade)
3. **Quando** — Agendamento em formato cron ou linguagem natural (ex.: "todo dia útil às 9h", "segundas e sextas às 8:30")
4. **Saída** — Para onde vai o resultado? (ex.: relatório HTML, log markdown, notificação no Telegram)

## O que é Gerado

Depois de você responder, a skill cria:

### 1. Script Python

Localizado em `ADWs/routines/custom/<name>.py`:

```python
"""Verificação Diária de Concorrentes — monitora preços e recursos dos concorrentes."""
# Script de rotina gerado automaticamente
# Agent: sage
# Schedule: 0 9 * * 1-5

import subprocess
import sys

def run():
    prompt = """..."""
    subprocess.run([sys.executable, "-m", "claude", ...])

if __name__ == "__main__":
    run()
```

### 2. Entrada YAML

Adicionada em `config/routines.yaml`:

```yaml
- name: competitor-check
  description: Verificação diária de preços e recursos de concorrentes
  agent: sage
  schedule: "0 9 * * 1-5"
  script: ADWs/routines/custom/competitor-check.py
  make_target: competitor-check
```

## Exemplo: Verificação Diária de Concorrentes

Aqui está o passo a passo completo:

**Você:** "Quero automatizar uma verificação diária de concorrentes"

**Claude:** "O que exatamente esta rotina deve verificar?"

**Você:** "Monitorar sites dos concorrentes para mudanças de preços, novos recursos e posts do blog. Comparar com nosso posicionamento."

**Claude:** "Qual agente deve executá-la? Eu sugiro o Sage, já que isso é inteligência estratégica."

**Você:** "Sim, Sage."

**Claude:** "Quando ela deve rodar?"

**Você:** "Todo dia útil às 9h"

**Claude:** "Para onde deve ir a saída?"

**Você:** "Relatório HTML na pasta de estratégia, mais um resumo no Telegram"

O Claude então gera o script e a entrada YAML. Rotinas são descobertas dinamicamente — nenhuma mudança no Makefile é necessária. Teste imediatamente:

```bash
make run R=competitor-check
```

## Onde os Arquivos Ficam

| Arquivo | Localização |
|---|---|
| Scripts de rotinas customizadas | `ADWs/routines/custom/` |
| Scripts de rotinas core | `ADWs/routines/` |
| Configuração de rotinas | `config/routines.yaml` |
| Relatórios gerados | Varia por agente (ex.: `09 Estrategia/`, `05 Financeiro/`) |

## Testando

Após a criação, teste sua rotina:

```bash
# Executa por ID (descoberta dinâmica)
make run R=competitor-check

# Lista todas as rotinas disponíveis
make list-routines

# Verifica os logs
make logs
```

## Gerenciando Rotinas

- **Editar agendamento**: Atualize a entrada em `config/routines.yaml`
- **Desabilitar**: Defina `enabled: false` ou remova a entrada YAML
- **Ver métricas**: `make metrics` mostra uso de tokens e custo por rotina
- **Scheduler**: `make scheduler` executa todas as rotinas nos agendamentos configurados

## Ações Pontuais

Se precisar executar algo **uma única vez** em um horário específico (não recorrente), use [Scheduled Tasks](../routines/scheduled-tasks.md). Diga "agende isso para sexta às 10h" ou use a skill `schedule-task`.
