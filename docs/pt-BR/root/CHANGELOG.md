# Changelog

Todas as mudanças notáveis deste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.10.1] - 2026-04-09

### Corrigido
- **Contagens no site e na documentação** — todas as referências atualizadas de 9/10 agentes para 16, de ~68/~80 skills para ~130, em toda a Home do site, introduction, architecture, getting-started, using-agents, initial-setup, visão geral do dashboard e o case study da evolution-foundation
- **Seção de features da Home do site** — adicionados Channels, Agent Teams e Scheduled Tasks ao grid de features; vitrine de agentes atualizada para mostrar todos os 16 agentes
- **Docs de Channels em pt-BR** — `docs/guides/channels.md` e `docs/guides/channels-reference.md` reescritos para inglês (a documentação deve estar sempre em inglês)
- **Screenshots no README** — seção de screenshots restaurada usando tags HTML `<img>` com dimensionamento consistente (estavam quebradas pelo layout de tabela markdown)

## [0.10.0] - 2026-04-09

### Adicionado
- **6 novos agentes core** — Mako (Marketing), Aria (HR/People), Zara (Customer Success), Lex (Legal/Compliance), Nova (Product), Dex (Data/BI). Cada um com system prompt, slash command, card no dashboard com ícone e cor, e skills dedicadas.
- **~80 novas skills** — HR (`hr-*`), Legal (`legal-*`), Ops (`ops-*`), Product Management (`pm-*`), Customer Success (`cs-*`), Data/BI (`data-*`), Marketing (`mkt-*`). Contagem de skills: ~68 → ~180.
- **Channels** — pontes de chat bidirecionais que empurram mensagens para uma sessão do Claude Code em execução. Channels de Discord e iMessage adicionados junto ao Telegram existente. Cada um roda como uma sessão de screen em background.
- **Documentação de channels** — `docs/guides/channels.md` (guia de setup para os 3 channels) e `docs/guides/channels-reference.md` (referência técnica para construir channels/webhooks custom).
- **Seção de channels no dashboard** — a página de Services agora mostra "Channels" como uma seção separada com cards de Telegram, Discord Channel e iMessage Channel (Start/Stop/Logs).
- **Documentação de agentes** — páginas de documentação individuais para todos os 16 agentes em `docs/agents/`.
- **Targets do Makefile** — `discord-channel`, `discord-channel-stop`, `discord-channel-attach`, `imessage`, `imessage-stop`, `imessage-attach`.

### Alterado
- **Contagem de agentes** — 10 → 16 agentes core no README, docs, dashboard e regras
- **Contagem de skills** — ~68 → ~180 no README, docs e dashboard
- **AGENT_META do dashboard** — todos os 16 agentes agora têm ícones, cores e badges de comando dedicados
- **README** — diagrama de arquitetura, lista de agentes, contagem de skills, features do dashboard e estrutura do workspace atualizados

## [0.9.0] - 2026-04-09

### Adicionado
- **Agentes custom** — agentes criados pelo usuário com prefixo `custom-`. No gitignore, descobertos automaticamente pelo dashboard (badge cinza "custom" vs badge verde "core"). O backend retorna os campos `custom`, `color`, `model` a partir do frontmatter.
- **Agente Oracle** — 10º agente core. `/oracle` é o agente de conhecimento do workspace que responde perguntas sobre agentes, skills, rotinas, integrações e configuração lendo a documentação real. Sem RAG — lê `docs/llms-full.txt` e os arquivos-fonte diretamente.
- **Skill `create-agent`** — interface conversacional para criar agentes custom (nome, domínio, personalidade, modelo, cor, pasta de memória, slash command)
- **Skill `create-command`** — interface conversacional para criar slash commands independentes para o Claude Code

### Alterado
- **Contagem de agentes** — 9 → 10 agentes core (Oracle adicionado) no README, docs e regras
- **Página de Agents do dashboard** — badges core/custom, cores dinâmicas vindas do frontmatter para agentes custom, contadores separados de core/custom na barra de stats
- **Documentação** — visão geral de agentes atualizada, guia creating-agents (seção core vs custom), visão geral de skills

## [0.8.0] - 2026-04-09

### Adicionado
- **Scheduled Tasks** — novo sistema de agendamento de tarefas pontuais. Agende uma skill, prompt ou script para rodar em uma data/hora específica sem criar uma rotina completa. Página no dashboard em `/tasks` com criar/editar/cancelar/run-now/view-result. CRUD de API em `/api/tasks`. O scheduler verifica tarefas pendentes a cada 30 segundos.
- **Skill `schedule-task`** — interface conversacional para criar tarefas agendadas ("agendar pra sexta 10h", "schedule this for tomorrow")
- **Descoberta dinâmica de rotinas** — `ROUTINE_SCRIPTS` e `SCRIPT_AGENTS` não são mais hardcoded. Os mapeamentos de agente e script são montados dinamicamente escaneando os scripts em `ADWs/routines/` e extraindo metadados dos docstrings (padrão `via AgentName`). Novos scripts são descobertos automaticamente.
- **`make run R=<id>`** — runner dinâmico genérico para qualquer rotina (core ou custom)
- **`make list-routines`** — lista todas as rotinas descobertas com agente, script e nome
- **Navegador de arquivos do workspace** — a página de reports foi substituída por um navegador de arquivos completo que navega pelas pastas do workspace

### Alterado
- **Makefile limpo** — targets de rotinas custom (específicas do usuário) removidos do Makefile. Apenas targets de rotinas core permanecem (`morning`, `eod`, `memory`, `memory-lint`, `weekly`). Rotinas custom rodam via `make run R=<id>`.
- **`ROUTINES.md`** — expandido com documentação de scheduled tasks, descoberta dinâmica e seção atualizada de execução manual
- **Documentação** — novo `docs/routines/scheduled-tasks.md`, referência de makefile atualizada, visão geral do dashboard, guia creating-routines e visão geral de skills

## [0.7.0] - 2026-04-09

### Adicionado
- **Rotinas sistemáticas** — nova função `run_script()` em `ADWs/runner.py` para rotinas puras em Python que rodam sem o Claude CLI, sem IA, sem tokens. Mesma infraestrutura de logging/métricas, mas cost=$0 e duração em segundos em vez de minutos.
- **Skill `create-routine` atualizada** — agora pergunta "AI or systematic?" e gera o padrão de script correto. Para rotinas sistemáticas, o Claude escreve a lógica Python uma vez no momento da criação, e depois o script roda sozinho para sempre.
- **Exemplo de rotina** — `ADWs/routines/examples/log_cleanup.py` demonstra o padrão sistemático (deleta logs com mais de 30 dias)
- **Badge "systematic"** — as páginas Scheduler e Routines do dashboard mostram um badge cinza "systematic" para rotinas de sistema em vez do verde `@agent`
- **Revisão geral do CSS dos docs do site** — renderizadores custom frágeis do marked substituídos por estilização baseada em CSS no `.docs-content`. Tabelas, listas, blocos de código e todos os elementos markdown agora renderizam corretamente com o tema escuro.
- **URLs de redirect OAuth** — URIs de redirect documentadas para o setup OAuth de YouTube, Instagram e LinkedIn

### Alterado
- **ROADMAP** — "Agent-less routines" marcada como feita

## [0.6.1] - 2026-04-09

### Adicionado
- **Documentação das rotinas core** (`docs/routines/core-routines.md`) — explicação detalhada de todas as 5 rotinas core: o que fazem, por que importam e como formam o loop diário
- **Memory Lint promovida a core** — movida de `ADWs/routines/custom/` para `ADWs/routines/`, hardcoded em `scheduler.py` (Domingo 09:00). Agora são 5 rotinas core em vez de 4
- **Skill de release** agora sincroniza screenshots (`public/print-*.png` → `site/public/assets/`) em toda release

### Alterado
- **Páginas do dashboard redesenhadas** — 12 páginas (Audit, Config, Costs, Files, Integrations, Memory, Reports, Roles, Routines, Scheduler, Skills, Systems, Templates, Users) com tema escuro consistente e UX aprimorada
- **Contagem de integrações** — 19 → 17 (removidos docs públicas de Licensing e WhatsApp, que eram internos)
- **Sistema de memória** — padrão LLM Wiki: propagação via ingest, lint semanal, índice centralizado e log de operações

### Removido
- **`docs/integrations/licensing.md`** — apenas interno, não público
- **`docs/integrations/whatsapp.md`** — apenas interno, não público

### Corrigido
- **Build do dashboard** — variável `totalTokens` não utilizada removida da página Costs, que bloqueava a compilação TypeScript

## [0.6.0] - 2026-04-09

### Adicionado
- **Skill Evolution API** (`int-evolution-api`) — 33 comandos: instances, messages (text, media, location, contact, buttons, lists, polls), chats, groups, webhooks
- **Skill Evolution Go** (`int-evolution-go`) — 24 comandos: instances, messages, reactions, presence
- **Skill Evo CRM** (`int-evo-crm`) — 48 comandos: contacts, conversations, messages, inboxes, pipelines, labels
- **Docs de integração** — 3 novos guias: `docs/integrations/evolution-api.md`, `evolution-go.md`, `evo-crm.md`
- **Integrações no dashboard** — cards de Evolution API, Evolution Go e Evo CRM na página Integrations
- **`.env.example`** — adicionados `EVOLUTION_API_URL/KEY`, `EVOLUTION_GO_URL/KEY`, `EVO_CRM_URL/TOKEN`

### Alterado
- **Contagem de integrações** — 16 → 17 no README, site e docs (docs internos de Licensing e WhatsApp removidos)
- **Membros da comunidade** — 7.000+ → 17.000+ no site
- **Roadmap da v0.4 completo** — todos os 13 itens feitos, Evolution product skills foi o último

## [0.5.1] - 2026-04-09

### Alterado
- **Renderização markdown dos docs** — parser regex substituído pela biblioteca `marked`. Blocos de código, ASCII art e formatação aninhada agora renderizam corretamente no site.
- **README e site** — `npx @evoapi/dvelo-ia` agora é o método principal de instalação. Git clone mostrado como alternativa.
- **Skill de release** — `make docs-build` e rebuild do frontend agora são obrigatórios em toda release (não condicionais).

### Corrigido
- **Navegação do /docs no site** — páginas aninhadas de docs (por exemplo, `/docs/guides/creating-routines`) não dão mais 404. Trocado de wildcard `useRoute` para parsing direto de URL.
- **Matching de rotas do site** — mudado de `/docs/:slug+` para `/docs/*` para um matching confiável no wouter.
- **Diretório padrão do CLI** — `npx @evoapi/dvelo-ia` sem args agora clona no diretório atual (`.`), não em um subdiretório.
- **Build de CI do site** — adicionada a `print-agents.png` faltante nos assets do site.
- **Sync dos docs** — o site agora serve docs atualizados correspondendo ao repo (estavam desatualizados).

## [0.5.0] - 2026-04-09

### Adicionado
- **Visualização de agente ativo** — hooks do Claude Code (`PreToolUse`, `Stop`) rastreiam lançamentos de agentes em `agent-status.json`. O dashboard consulta `/api/agents/active` e mostra badges animados "RUNNING" nos cards de agente e na overview.
- **Redesign da página Agents** — ícones únicos e cores de destaque por agente, badges de slash command, pílulas de contagem de memória, status dots, efeitos de glow no hover.
- **Redesign da página Overview** — cards de stats com ícones e indicadores de tendência, barra de agentes ativos, linha de quick actions (Morning Briefing, Chat, Costs, GitHub), tabelas de reports e rotinas aprimoradas com timestamps relativos.
- **Hooks do Claude Code** — hook `agent-tracker.sh` registrado em `settings.json` para rastreamento de atividade de agente em tempo real.
- **settings.json do projeto** — permissões (regras allow/deny), configuração de hooks.
- **Comandos de inner-loop** — `/status` (status do workspace) e `/review` (mudanças recentes + próximas ações).
- **Sistema default: Claude Status** — `seed_systems()` cria a página de status da Anthropic como sistema externo default na primeira inicialização.
- **Roadmap público** — `ROADMAP.md` com input da comunidade via GitHub discussions.

### Alterado
- **Split do CLAUDE.md** — reduzido de 263 para 128 linhas. Config detalhada movida para `.claude/rules/` (agents, integrations, routines, skills) — carregada automaticamente pelo Claude Code.
- **Todos os 9 prompts de agente generalizados** — referências pessoais hardcoded removidas (Omie, Linear, Discord Evolution, formatos brasileiros, etc.). Contexto específico do usuário preservado em `_improvements.md` por pasta de memória de agente.
- **Rules e commands traduzidos** — todos os arquivos em `.claude/rules/` e `.claude/commands/` traduzidos de português para inglês.

## [0.4.1] - 2026-04-09

### Adicionado
- **Docker Compose para o dashboard** — `Dockerfile.dashboard` (multi-stage: node + python) + `docker-compose.yml` com serviços de dashboard, telegram e runner. `make docker-dashboard` para iniciar.
- **CI do dashboard** — workflow do GitHub Actions faz build e push da imagem do dashboard para `ghcr.io/evolutionapi/dvelo-ia/dashboard` em push/release
- **CI de npm** — workflow do GitHub Actions publica o CLI no npm em release (requer secret `NPM_TOKEN`)

### Alterado
- **Sidebar reorganizada** — 5 grupos colapsáveis (Main, Operations, Data, System, Admin) com estado de collapse persistido em localStorage
- **Scheduler removido do docker-compose** — roda embutido no dashboard, não como serviço separado
- **`make docker-up` → `make docker-telegram`** — reflete que apenas o Telegram é um serviço Docker separado
- **Roadmap público atualizado** — seção interna Future/Research removida, itens completos marcados

## [0.4.0] - 2026-04-09

### Adicionado
- **Instalador CLI** — `npx @evoapi/dvelo-ia` clona o repo, verifica pré-requisitos, instala deps, roda o wizard de setup e faz build do dashboard
- **Indicador de versão no dashboard** — rodapé da sidebar mostra a versão atual; `/api/version/check` compara com a última release do GitHub com cache de 1h
- **Roadmap público** — `ROADMAP.md` com 4 fases (v0.4 → Future), input da comunidade via GitHub discussions
- **Guia de update** — `docs/guides/updating.md` com instruções de git pull, Docker e preservação de conteúdo custom

### Alterado
- **Licensing privacy-first** — thread de heartbeat, endpoint de deactivate e shutdown hook removidos. Apenas o registro inicial permanece (quem instalou). Sem monitoramento, sem kill switch, sem telemetria.
- **Versão do licensing** — agora lida dinamicamente de `pyproject.toml` em vez de constante hardcoded

### Corrigido
- **403 do nginx em `/docs/`** — `$uri/` removido do `try_files` para que caminhos de diretório caiam no SPA em vez de retornar Forbidden
- **Formatação do `.gitignore`** — `site/lib/` e `mempalace.yaml` estavam concatenados em uma linha
- **Arquivos específicos do usuário removidos do git** — `mempalace.yaml` e `entities.json` não são mais rastreados

## [0.3.2] - 2026-04-08

### Adicionado
- **Página de Docs no site** (`/docs`) — visualizador de documentação completo com sidebar, busca e renderização de markdown
- **Sistema de auto-versionamento** — `pyproject.toml` é a fonte única de verdade, injetada no site (Vite `__APP_VERSION__`), no dashboard (`/api/version`) e no CI (build-arg do Docker)
- **Índice de docs pré-build** — `scripts/build-docs-index.mjs` gera `docs-index.json` em tempo de build
- **Endpoint `/api/version`** — o dashboard serve a versão atual a partir de `pyproject.toml`

### Alterado
- **`make docs-build`** — agora também sincroniza `docs/` para `site/public/docs/`
- **Links de Docs** na landing page apontam para `/docs` (rota interna, não dashboard)
- **Badge de versão do site** — lê dinamicamente de `pyproject.toml` em vez de hardcoded

## [0.3.1] - 2026-04-08

### Adicionado
- **Landing page** (`site/`) — site estático React + Vite independente, extraído do monorepo do Replit
- **Suporte Docker para o site** — Dockerfile multi-stage (build com node → serve com nginx) + docker-compose
- **CI do GitHub Actions** — workflow faz build da imagem do site e push para `ghcr.io/evolutionapi/dvelo-ia/site` em push/release
- **Docs embutidos na imagem do site** — `docs/` copiado para o contexto de build do site automaticamente

### Alterado
- **`.gitignore` atualizado** — site rastreado no repo (artefatos do Replit, node_modules, dist excluídos)
- **Assets do site renomeados** — nomes de arquivo limpos (`logo.png`, `print-overview.png`, etc.) em vez dos hashes do Replit

## [0.3.0] - 2026-04-08

### Adicionado
- **Documentação pública** (`/docs`) — site de docs completo dentro do dashboard, acessível sem autenticação
- **MemPalace** — base de conhecimento semântica com ChromaDB para busca em código/docs (opcional)
- **Busca por conteúdo** — a busca nos docs agora casa dentro do conteúdo dos arquivos, não apenas nos títulos
- **llms-full.txt** — texto plano pré-gerado com todas as docs para consumo por LLM (`/docs/llms-full.txt`)
- **23 exemplos de rotina** e **21 exemplos de template** acompanhando o repo
- **14 screenshots de documentação** em `docs/imgs/`
- **Documentação abrangente** — 28 arquivos markdown em 9 seções (guides, dashboard, agents, skills, routines, integrations, real-world, reference)
- **Guias de uso prático** — como rodar rotinas, invocar agentes, criar skills custom

### Alterado
- **Disclaimer de não oficial** — README, docs e landing page afirmam claramente "não oficial, não afiliado à Anthropic"
- **Posicionamento** — "compatível com Claude Code e outras ferramentas de LLM" (não "construído especificamente para")
- **Linguagem enterprise-safe** — "integra com" em vez de "aproveita", abre a porta para um futuro multi-provider
- **Sidebar dos docs** — ordenação lógica das seções, ícones de seção, preview de conteúdo na busca
- **llms-full.txt** — servido como arquivo estático pré-gerado (carregamento instantâneo, sem concatenação em tempo real)
- **i18n** — limpeza final, 18 arquivos traduzidos de português para inglês

### Corrigido
- Redirect de `/docs/llms-full.txt` (estava mostrando a sidebar de docs com "Loading..." em vez do texto plano)
- Screenshots com dados pessoais removidos e substituídos
- 10 arquivos de doc corrigidos após auditoria completa

## [0.2.0] - 2026-04-09

### Adicionado
- **Split Core vs Custom** — rotinas, templates e skills separados em core (rastreados) e custom (gitignored)
- **Skill Create Routine** (`create-routine`) — guia os usuários na criação de rotinas custom passo a passo
- **Scheduler embutido no dashboard** — roda automaticamente com `make dashboard-app`, sem processo separado
- **Badges Core/Custom** — rotinas e templates agendados mostram rótulos verdes "core" ou cinzas "custom"
- **Rotinas custom a partir de YAML** — o scheduler carrega rotinas custom dinamicamente de `config/routines.yaml`
- **Editor de .env** — edite variáveis de ambiente diretamente da página Config no dashboard
- **Auto-descoberta de relatórios** — a página Reports escaneia todo o `workspace/` recursivamente, sem paths hardcoded

### Alterado
- **Rotinas reorganizadas** — 4 rotinas core em `ADWs/routines/`, custom em `ADWs/routines/custom/` (gitignored)
- **Templates reorganizados** — 2 templates HTML core + 4 templates MD core, custom em subpastas `custom/` (gitignored)
- **`ADWs/rotinas/` renomeado para `ADWs/routines/`** — nomenclatura totalmente em inglês
- **Arquivos de agente renomeados** — `flux-financeiro` → `flux-finance`, `nex-comercial` → `nex-sales`
- **59 skills evo-* removidas** — Evo Method é um projeto separado, skills no gitignore
- **Docker removido de Services** — use o CRUD de Systems para gerenciamento de containers Docker
- **ROUTINES.md reescrito** — genérico, documenta o split core vs custom e o formato de config YAML
- **scheduler.py reescrito** — apenas 4 rotinas core hardcoded, custom carregadas do YAML
- **README atualizado** — nomes corretos de agente (`/clawdia`, `/flux`, `/atlas`, etc.), 4 rotinas core, ~67 skills

### Removido
- **ROADMAP.md** da página Config (arquivo não existe mais)
- **Seção Docker** da página Services
- **Schedules específicos de rotinas** do scheduler.py (movidos para `config/routines.yaml` do usuário)
- **Rotinas custom do git** — 23 scripts movidos para diretório `custom/` no gitignore
- **Templates custom do git** — 15 HTML + 6 MD movidos para diretórios `custom/` no gitignore

### Corrigido
- `sys.path` dos scripts de rotinas custom ajustado para o subdiretório `custom/` (3 níveis acima para o runner)
- Parser do scheduler remove o prefixo `custom/` no mapeamento de agente
- `SCRIPT_AGENTS` movido para o nível de módulo (estava inacessível a partir de `_load_yaml_routines`)
- Flag `-Logfile` não suportada removida do comando `screen` do Telegram
- Restos de português traduzidos nos corpos de skills

## [0.1.1] - 2026-04-08

### Adicionado
- **Silent Licensing** — registro automático via servidor de licensing da Dvelo
- **CRUD de Systems** — registre e gerencie apps/serviços pelo dashboard
- **Roles & Permissions** — papéis custom com matriz granular de permissões
- **Skill de Onboarding** (`initial-setup`) — guia novos usuários pelo workspace
- **Screenshots** no README (overview, chat, integrations, costs)

### Alterado
- **Codebase English-first** — agentes, skills, templates, rotinas e config traduzidos
- **Pastas do workspace** renomeadas de PT para EN (`workspace/daily-logs`, etc.)
- **Wizard de setup** simplificado — todos os agentes ativos por padrão
- **Templates HTML** padronizados com branding da Dvelo
- **Makefile** detecta automaticamente `uv` ou cai para `python3`
- Todas as dependências Python consolidadas em `pyproject.toml`

### Removido
- **Evo Method** (`_evo/`) — projeto separado
- **Skills proprietárias** — licensing e whatsapp excluídas
- **Nomes de pasta em português** (01-09) — substituídos por `workspace/`

### Corrigido
- 16 bug fixes (logs do scheduler, SQLite WAL, permissões de auth, datas, etc.)

## [0.1.0] - 2026-04-08

### Adicionado
- Release inicial open source
- 9 Agentes especializados, ~67 skills, 4 rotinas core
- Dashboard Web com auth, roles, terminal web, gerenciamento de serviços
- Clientes de integração (Stripe, Omie, YouTube, Instagram, LinkedIn, Discord)
- ADW Runner com rastreamento de token/custo
- Sistema de memória persistente
- Wizard de setup (CLI + web)
