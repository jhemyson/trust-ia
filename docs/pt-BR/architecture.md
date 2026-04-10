# Arquitetura

## Visão Geral

O Dvelo IA é um framework baseado em arquivos e amigável ao git. Tudo é markdown, YAML e scripts Python. Nenhum banco de dados é necessário para o framework principal (SQLite é usado apenas pelo dashboard).

```
┌─────────────────────────────────────────────────┐
│                 Usuário (humano)                 │
│                        │                         │
│                  Claude Code CLI                 │
│                        │                         │
│   ┌────────┬───────┬───────┬────────┬────────┐  │
│   │Clawdia │ Flux  │ Atlas │  Pulse  │ Pixel  │  │
│   │  (ops) │ (fin) │ (proj)│ (com)   │ (soc)  │  │
│   └───┬────┴───┬───┴───┬───┴────┬───┴────┬───┘  │
│       │        │       │        │        │       │
│   ┌───┴────────┴───────┴────────┴────────┴───┐   │
│   │             Skills (~130)                 │   │
│   │ fin- / social- / int- / hr- / legal- /.. │   │
│   └──────────────────────────────────────────┘   │
│                        │                         │
│   ┌──────────────────────────────────────────┐   │
│   │      Integrações (APIs + MCPs)           │   │
│   │  Gmail / Calendar / Discord / Stripe     │   │
│   └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘

        ┌───────────────────────┐
        │   Scheduler (cron)    │ ─── routines.yaml
        │   ADW Runner          │ ─── 4 core + ~23 exemplos custom│
        │   Logs JSONL          │ ─── métricas + custos
        └───────────────────────┘

        ┌───────────────────────┐
        │   Dashboard (web)     │
        │   Flask + React       │
        │   SQLite (auth apenas)│
        └───────────────────────┘
```

## Componentes

### Agentes (`.claude/agents/`)

Cada agente é um arquivo markdown com um system prompt que define seu domínio, responsabilidades e regras de comportamento. Os agentes são invocados via slash commands (`/clawdia`, `/flux`, `/atlas`, etc.) ou automaticamente pelo Claude com base no pedido do usuário.

### Skills (`.claude/skills/`)

Skills são instruções específicas de domínio que ensinam ao Claude como executar tarefas específicas. Organizadas por prefixo:

| Prefixo | Domínio | Quantidade |
|--------|--------|-------|
| `social-` | Redes sociais | 17 |
| `int-` | Integrações | 13 |
| `fin-` | Financeiro | 11 |
| `prod-` | Produtividade | 9 |
| `mkt-` | Marketing | 8 |
| `gog-` | Google | 6 |
| `obs-` | Obsidian | 5 |
| `discord-` | Discord | 5 |
| `pulse-` | Comunidade | 4 |
| `sage-` | Estratégia | 3 |

> **Nota:** Skills `evo-` (~45) são mantidas no projeto separado [EVO-METHOD](https://github.com/EvolutionAPI/EVO-METHOD). Elas estão no gitignore deste repo, mas funcionam normalmente se instaladas localmente. O repo acompanha ~130 skills não-evo.

### Rotinas (`ADWs/routines/`)

Fluxos automatizados que rodam em horário agendado. Cada rotina é um script Python que invoca o Claude Code CLI com um agente e skill específicos.

As rotinas são divididas em dois níveis:
- **Core** (`ADWs/routines/`) — 4 rotinas que acompanham o repo (good_morning, end_of_day, memory_sync, weekly_review).
- **Exemplos** (`ADWs/routines/examples/`) — ~23 rotinas de exemplo versionadas no repo (comunidade, finanças, social, licensing, etc.).
- **Custom** (`ADWs/routines/custom/`) — rotinas criadas pelo usuário (gitignored). Copie a partir dos exemplos ou crie as suas.

**Runner** (`ADWs/runner.py`) — O motor de execução que:
- Invoca o Claude Code CLI com `--output-format json`
- Captura uso de tokens e custo
- Registra logs em arquivos JSONL
- Envia notificações via Telegram
- Rastreia métricas por rotina

**Scheduler** (`scheduler.py`) — Lê `config/routines.yaml` e executa rotinas nos horários configurados usando a biblioteca `schedule`.

### Memória

Memória persistente em duas camadas seguindo o **padrão LLM Wiki** (ingest → query → lint):

1. **CLAUDE.md** — Cache quente carregado no início de toda sessão. Contém o contexto-chave sobre o usuário, empresa, projetos ativos e preferências.
2. **memory/** — Diretório de memória global com arquivos tipados (pessoas, projetos, glossário, tendências). Os agentes leem conforme necessário.
   - `index.md` — Catálogo centralizado de todos os arquivos de memória por categoria (atualizado automaticamente pelo memory-sync)
   - `log.md` — Registro cronológico append-only de todas as operações de memória (ingest, lint, updates)
3. **agent-memory/** — Memória por agente que persiste entre sessões.

Três operações mantêm a base de conhecimento:
- **Ingest** (diário, via memory-sync) — Extrai novo conhecimento de logs diários, reuniões e mudanças no git. Propaga atualizações entre arquivos de memória relacionados (por exemplo, a mudança de cargo de uma pessoa atualiza o arquivo dela em people/, o glossary.md e o CLAUDE.md).
- **Query** (durante conversas) — Sínteses complexas podem ser arquivadas de volta como novas entradas de memória, fazendo o conhecimento crescer com o uso.
- **Lint** (semanal, via memory-lint) — Verificação de saúde que detecta contradições, afirmações obsoletas, arquivos órfãos, lacunas de cobertura e referências cruzadas faltando.

### Dashboard (`dashboard/`)

UI web construída com:
- **Backend**: Flask + SQLAlchemy + Flask-Login + WebSocket
- **Frontend**: React + TypeScript + Tailwind + Recharts + xterm.js
- **Auth**: SQLite com papéis (admin/operator/viewer), permissões personalizáveis, audit log
- **Terminal**: Terminal real do Claude Code dentro do navegador via WebSocket PTY

### Integrações

Clientes de API em `.claude/skills/int-*/scripts/` que conectam a serviços externos. Cada integração tem um SKILL.md descrevendo o uso e um script cliente em Python.
