# Nova — Gestão de Produto

**Comando:** `/nova` | **Cor:** blue | **Modelo:** Sonnet

Nova é a agente de Gestão de Produto, cobrindo feature specs e PRDs, análise de métricas de produto, gestão de roadmap, sessões de brainstorming, atualizações para stakeholders e síntese de pesquisa com usuários. Ela transforma ideias em documentos estruturados, mantém o roadmap atualizado e garante que os stakeholders fiquem informados com atualizações baseadas em dados.

## Quando Usar

- Você precisa escrever um PRD ou feature spec a partir de um problema ou ideia
- Você quer revisar métricas de sprint ou de produto e identificar tendências
- O roadmap precisa ser atualizado após novas prioridades ou mudanças de mercado
- Você quer brainstormar ideias para um novo feature ou direção de produto
- Você precisa preparar uma atualização de stakeholders sobre o progresso trimestral

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `pm-write-spec` | Cria feature specs e PRDs a partir de problemas definidos |
| `pm-metrics-review` | Analisa métricas de produto com detecção de tendências e insights |
| `pm-roadmap-update` | Gerencia prioridades, adições e trade-offs do roadmap |
| `pm-product-brainstorming` | Facilita ideação estruturada e exploração de problemas |
| `pm-stakeholder-update` | Gera status updates sob medida por audiência |
| `pm-synthesize-research` | Sintetiza entrevistas, pesquisas e feedback em insights |
| `int-linear-review` | Acompanha progresso de sprint, issues e bloqueios no Linear |
| `mkt-competitive-brief` | Posicionamento competitivo e comparação de mensagens |
| `evo-sprint-planning` | Planejamento de sprint e geração de tarefas a partir de epics |

## Exemplos de Interação

```
/nova escrever um PRD para a nova feature de construtor de agentes
/nova revisar as métricas de sprint e destacar riscos
/nova brainstormar ideias para melhorar o fluxo de onboarding
```

## Rotinas

Este agente não é usado em nenhuma rotina agendada.

## Memória

Memória persistente em `.claude/agent-memory/nova/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
