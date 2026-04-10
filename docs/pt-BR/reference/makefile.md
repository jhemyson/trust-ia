# Referência do Makefile

Todos os comandos `make` disponíveis. Execute `make help` para ver esta lista no seu terminal.

## Setup

```bash
make setup           # Assistente interativo de setup (executa setup.py)
                     # Verifica pré-requisitos (Claude Code, uv, Node.js)
                     # Instala dependências Python via `uv sync`
                     # Cria arquivos de config, .env, CLAUDE.md e pastas do workspace
```

## Dashboard

```bash
make dashboard-app   # Inicia o dashboard web (React + Flask) em localhost:8080
                     # Faz o build do frontend e então inicia o backend Flask
```

## Rotinas Principais

Essas já vêm com o repo e executam o loop diário essencial:

```bash
make morning         # Briefing matinal -- agenda, e-mails, tarefas (@clawdia)
make eod             # Fim do dia -- memória, logs, aprendizados (@clawdia)
make memory          # Memory sync -- consolida a memória dos agentes (@clawdia)
make memory-lint     # Checagem de saúde da memória -- contradições, lacunas, dados desatualizados (@clawdia)
make weekly          # Revisão semanal completa (@clawdia)
```

## Executor Dinâmico de Rotinas

Rotinas customizadas (específicas do usuário, em `ADWs/routines/custom/`) são executadas pelo runner dinâmico. Sem necessidade de targets hardcoded no Makefile — as rotinas são descobertas automaticamente a partir dos arquivos de script.

```bash
make run R=fin-pulse        # Pulso financeiro (@flux)
make run R=community        # Pulso diário da comunidade (@pulse)
make run R=licensing-month  # Relatório mensal de licensing (@atlas)
make run R=social           # Analytics sociais (@pixel)
make run R=strategy         # Síntese estratégica (@sage)

make list-routines          # Lista todas as rotinas disponíveis (core + customizadas)
```

Qualquer script em `ADWs/routines/` ou `ADWs/routines/custom/` é automaticamente descoberto. O ID da rotina é derivado do nome do script (por exemplo, `financial_pulse.py` vira `fin-pulse`).

## Combos

```bash
make daily           # Executa: sync + review (sincroniza reuniões e depois organiza tarefas)
```

## Servidores e Canais

```bash
make scheduler              # Inicia o scheduler de rotinas (roda em foreground)

# Canal Telegram
make telegram               # Inicia o bot do Telegram em background (sessão screen)
make telegram-stop          # Para o bot do Telegram
make telegram-attach        # Conecta ao terminal do Telegram (Ctrl+A D para desanexar)

# Canal Discord (chat bidirecional, separado da integração via API do @pulse)
make discord-channel        # Inicia o canal do Discord em background (sessão screen)
make discord-channel-stop   # Para o canal do Discord
make discord-channel-attach # Conecta ao terminal do canal do Discord (Ctrl+A D para desanexar)

# Canal iMessage (somente macOS)
make imessage               # Inicia o canal do iMessage em background (sessão screen)
make imessage-stop          # Para o canal do iMessage
make imessage-attach        # Conecta ao terminal do iMessage (Ctrl+A D para desanexar)
```

Veja o [Guia de Canais](../guides/channels.md) para instruções completas de setup.

## Observabilidade

```bash
make logs            # Mostra as últimas entradas de log JSONL
make logs-detail     # Lista arquivos de log detalhados
make logs-tail       # Mostra o último log detalhado completo
make metrics         # Tabela de métricas por rotina (execuções, custo, tokens, taxa de sucesso)
make clean-logs      # Remove logs com mais de 30 dias
```

## Docker (Deploy em VPS)

```bash
make docker-dashboard  # Inicia o dashboard em Docker (porta 8080)
make docker-telegram   # Inicia o bot do Telegram em Docker
make docker-down       # Para todos os containers
make docker-logs       # Mostra logs dos containers (modo follow)
make docker-run ADW=good_morning.py  # Executa uma rotina específica em Docker
make docker-build      # Faz o build da imagem Docker
```

## Times de Agentes (Experimental)

Versões paralelas multi-agente de rotinas de consolidação. Custo de tokens maior (~3-5x), execução mais rápida.

```bash
make team-strategy   # Síntese estratégica via time de agentes (@sage lidera, @atlas/@flux/@pulse/@pixel)
make team-dashboard  # Dashboard via time de agentes (@clawdia lidera, @atlas/@flux/@pulse/@dex)
make team-weekly     # Revisão semanal via time de agentes (@clawdia lidera, @atlas/@flux/@pulse)
```

## Help

```bash
make help            # Mostra todos os comandos disponíveis com descrições
```
