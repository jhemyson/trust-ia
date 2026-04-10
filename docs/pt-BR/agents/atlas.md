# Atlas — Projetos & Ops

**Comando:** `/atlas` | **Cor:** green | **Modelo:** Sonnet

Atlas é o agente de gestão de projetos — acompanha issues do Linear, pull requests do GitHub, progresso de sprints, telemetria de licensing, planejamento de capacidade e relatórios de status. Atlas mantém todas as frentes de desenvolvimento visíveis e ajuda a identificar bloqueios antes que virem problemas.

## Quando Usar

- Verificar status de projetos, progresso de sprint ou bloqueios
- Revisar PRs abertos no GitHub e issues da comunidade
- Monitorar crescimento e telemetria de licensing open source
- Planejar capacidade do time e distribuição de carga de trabalho
- Gerar relatórios de status com KPIs e sinalizadores de risco

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `int-github-review` | Saúde do repositório — PRs abertos, issues, stars, releases |
| `int-linear-review` | Acompanhamento de sprints e issues no Linear |
| `int-licensing` | Telemetria open source — instâncias, geo, versões |
| `prod-licensing-daily` | Snapshot diário de crescimento a partir dos dados de licensing |
| `prod-licensing-weekly` | Tendências semanais na telemetria de licensing |
| `prod-licensing-monthly` | Análise mensal aprofundada do crescimento de licensing |
| `ops-capacity-plan` | Análise de carga do time e previsão de utilização |
| `ops-status-report` | Relatórios de KPI com sinalizadores de risco e itens de ação |
| `ops-change-request` | Gestão de mudanças com análise de impacto e rollback |

## Exemplos de Interação

```
/atlas qual o status da sprint desta semana?
/atlas verificar PRs abertos no evolution-api
/atlas como está o crescimento de licensing este mês?
```

## Rotinas

| Horário | Rotina |
|------|---------|
| Seg/Qua/Sex 09:00 | Linear Review |
| Seg/Qua/Sex 09:15 | GitHub Review |
| Diário 18:30 | Licensing Daily |
| Sexta 07:45 | Licensing Weekly |
| Dia 1 do mês | Licensing Monthly |

## Memória

Memória persistente em `.claude/agent-memory/atlas/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
