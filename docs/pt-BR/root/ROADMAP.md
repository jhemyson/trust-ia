# Roadmap do Dvelo IA

> Toolkit não oficial para Claude Code — sistema operacional de negócios com IA.
>
> Este roadmap é atualizado regularmente. Quer votar ou sugerir? [Abra uma discussion](https://github.com/dvelo/dvelo-ia/discussions) ou [crie uma issue](https://github.com/dvelo/dvelo-ia/issues).

---

## Legenda

| Símbolo | Significado |
|--------|---------|
| `[ ]` | Não iniciado |
| `[x]` | Feito |
| ⚠️ | Breaking change |
| 🔥 | Alta prioridade |
| 💡 | Precisa de discussão de design primeiro |

---

## v0.4 — Fundação e Estabilidade

> Corrigir, proteger e melhorar o que já existe antes de crescer.

### Skills

- [x] 🔥 **Skills de produtos Evolution** — `int-evolution-api` (33 comandos), `int-evolution-go` (24 comandos), `int-evo-crm` (48 comandos) para gerenciar instances, messages, contacts, conversations, pipelines via REST API.
- [x] **Indicador de versão e alertas de update** — mostrar a versão atual na sidebar do dashboard, alertar quando novas releases no GitHub estiverem disponíveis.

### Developer Experience

- [x] 🔥 **Instalador CLI** — `npx @evoapi/dvelo-ia` — clona o repo, instala deps, roda o wizard de setup interativo.
- [x] **Instalação Docker completa** — `docker compose up dashboard` com Dockerfile multi-stage + CI do GitHub Actions com push para o GHCR.
- [x] **Update checker** — o dashboard verifica as releases no GitHub e mostra notificação de upgrade.
- [x] **settings.json** — permissões em nível de projeto (allow/deny), configuração de hooks, thinking mode ativado.
- [x] **Split do CLAUDE.md** — reduzido de 263 para 128 linhas. Config detalhada movida para `.claude/rules/` (agents, integrations, routines, skills).
- [x] **Comandos de inner-loop** — `/status` (status do workspace) e `/review` (mudanças recentes + próximas ações).

### Dashboard UX

- [x] **Reorganização da sidebar** — 5 grupos colapsáveis (Main, Operations, Data, System, Admin) com persistência em localStorage.
- [x] **Visualização de agente ativo** — hooks do Claude Code rastreiam lançamentos de agentes via eventos `PreToolUse`, escrevendo em `agent-status.json`. O dashboard consulta `/api/agents/active` e mostra badges "RUNNING" com animação de pulse em cards de agente e na overview.
- [x] **Redesign da página Agents** — ícones únicos e cores de destaque por agente, status dots, badges de slash command, pílulas de contagem de memória, efeitos de glow no hover.
- [x] **Redesign da página Overview** — cards de stats com ícones e indicadores de tendência, barra de agentes ativos, linha de quick actions, tabelas de reports e rotinas aprimoradas.

### Generalização de Agentes

- [x] **Prompts de agente generalizados** — todos os 9 prompts de agente limpos de referências pessoais hardcoded. Contexto específico do usuário preservado em `_improvements.md` por pasta de memória de agente.

---

## v0.5 — Extensibilidade e Ecossistema

> Tornar o Dvelo IA composível e auto-extensível.

### Sistema de Agentes

- [x] 🔥 **Generalizar agentes existentes** — todos os 9 prompts de agente generalizados. Contexto específico do usuário preservado em `_improvements.md` por pasta de memória de agente. Padrões de adapter documentados como trabalho futuro.
- [x] 🔥 **Novos agentes de negócio** — expandir cobertura funcional:
  - [x] **Marketing Agent** — orquestrar as skills `mkt-*` existentes, atribuição, orçamento, funil completo
  - [x] **HR / People Agent** — onboarding, 1:1s, performance reviews, pipeline de contratação
  - [x] **Customer Success Agent** — health score, previsão de churn, NPS/CSAT, onboarding de clientes
  - [x] **Legal / Compliance Agent** — contratos, renovações, GDPR/LGPD, checklists de compliance
  - [x] **Product Agent** — discovery, priorização de features (RICE/ICE), métricas PLG, loop de feedback
  - [x] **Data / BI Agent** — dashboard consolidado entre áreas, KPIs unificados, alertas, análise de tendências
- [x] **Agentes custom** — prefixo `custom-`, gitignored, descobertos automaticamente pelo dashboard (badges core/custom), skill `create-agent`, skill `create-command`
- [x] **Agente de ajuda (Oracle)** — `/oracle` responde perguntas sobre o workspace lendo a documentação real. Sem RAG — lê `docs/llms-full.txt` e arquivos-fonte diretamente

### Rotinas e Agendamento

- [ ] 🔥 **Registry de triggers** — definir e gerenciar triggers nomeados (webhook, cron, event-based) que invocam skills ou rotinas
- [x] **Ações agendadas não recorrentes** — tarefas agendadas pontuais (por exemplo, "postar isso no LinkedIn sexta às 10h") sem criar uma rotina completa
- [x] **Rotinas sistemáticas** — rotinas puras em Python via `run_script()` — sem IA, sem tokens, sem custo. A skill `create-routine` gera o código

### Integrações

- [ ] **Integração Obsidian completa** — finalizar skills `obs-*`: sync bidirecional, canvas, bases, CLI

### Import / Export

- [ ] **Sistema de backup** — exportar o estado do workspace como ZIP (agentes, skills, rotinas, memória, config); importar para restaurar. Suporta destinos locais, git e cloud bucket.
- [ ] **Instalar via ZIP** — instalar skills, rotinas e agentes através da UI do dashboard subindo um ZIP. Inclui scanning de malware e prompt injection.

---

## v1.0 — Comunidade e Crescimento

> Adoção pela comunidade, descobribilidade e ecossistema auto-sustentável.

### Comunidade e Docs

- [x] 🔥 **Roadmap público** — este arquivo. Input da comunidade bem-vindo via [discussions](https://github.com/dvelo/dvelo-ia/discussions).
- [x] **Canais de Telegram e Discord** — ativar canais da comunidade, documentar no README e no site de docs.
- [ ] **Tutoriais in-app** — tutoriais contextuais mostrados dentro do dashboard, não apenas em docs externas.
- [ ] **Retomar sessões do Claude no chat** — listar sessões do Claude ativas/retomáveis no chat do dashboard com suporte a `--resume`.

### Desenvolvimento

- [ ] **Framework de testes** — definir e implementar estratégia de testes para skills, rotinas e comportamentos de agente; prevenir regressões.

---

## Contribuindo

Quer ajudar? Escolha qualquer item `[ ]` e:

1. Verifique as [issues abertas](https://github.com/dvelo/dvelo-ia/issues)
2. Leia [CONTRIBUTING.md](CONTRIBUTING.md)
3. Para itens 💡, abra uma [discussion](https://github.com/dvelo/dvelo-ia/discussions) primeiro — o design ainda está aberto

---

*Última atualização: 2026-04-09 — [Dvelo](https://dvelo.com.br)*
