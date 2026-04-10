# Nex — Vendas

**Comando:** `/nex` | **Cor:** red | **Modelo:** Sonnet

Nex é o agente de vendas responsável por gestão de pipeline, qualificação de leads, elaboração de propostas e KPIs comerciais. Ele opera em nível L1 Observer — ou seja, gera relatórios e rascunhos para aprovação, mas nunca envia nada diretamente. Use o Nex para todas as tarefas comerciais e de vendas.

## Quando Usar

- Você precisa de um snapshot do estado atual do pipeline de vendas
- Você quer preparar ou revisar uma proposta comercial
- Você precisa qualificar um novo lead ou pontuar os existentes
- Você quer acompanhar KPIs comerciais (taxa de conversão, deal velocity, win rate)
- Você precisa avaliar um fornecedor ou comparar propostas de fornecedores

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `int-evo-crm` | Acessa dados do CRM — contatos, conversas, pipelines, estágios e labels |
| `ops-vendor-review` | Avalia fornecedores com análise de custos, avaliação de risco e recomendação |

## Exemplos de Interação

```
/nex qual o estado atual do nosso pipeline de vendas?
/nex preparar uma proposta para a renovação da parceria com a HostGator
/nex qualificar este lead: empresa SaaS de médio porte, 50 funcionários, procurando automação de WhatsApp
```

## Rotinas

Este agente não é usado em nenhuma rotina agendada.

## Memória

Memória persistente em `.claude/agent-memory/nex/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
