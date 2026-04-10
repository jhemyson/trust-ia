# Dex — Dados & BI

**Comando:** `/dex` | **Cor:** yellow | **Modelo:** Sonnet

Dex é o agente de Dados e BI, especializado em análise de dados, queries SQL, dashboards interativos (Chart.js), análise estatística, profiling e validação de dados. Ele se conecta às APIs da Stripe, Omie e Licensing para transformar dados brutos em insights acionáveis, visualizações e entregáveis com qualidade verificada.

## Quando Usar

- Você precisa analisar uma tendência financeira, como MRR dos últimos 3 meses
- Você quer uma query SQL otimizada para uma pergunta específica (por exemplo, clientes que deram churn)
- Você precisa de um dashboard HTML interativo para crescimento de licensing ou métricas de receita
- Você quer rodar análise estatística em taxas de conversão ou resultados de experimentos
- Um dataset precisa de profiling ou validação antes de ser publicado ou compartilhado

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `data-analyze` | Responde perguntas ad-hoc de dados, de consultas rápidas a relatórios completos |
| `data-build-dashboard` | Constrói dashboards HTML interativos com gráficos, filtros e tabelas |
| `data-write-query` | Escreve SQL otimizado para PostgreSQL com boas práticas |
| `data-explore` | Faz profiling de datasets para shape, qualidade, nulos e distribuições |
| `data-create-viz` | Cria visualizações profissionais em Python no tema Evolution |
| `data-statistical-analysis` | Roda estatísticas descritivas, análise de tendência e testes de hipótese |
| `data-validate` | QA pré-entrega para metodologia, acurácia e checagens de viés |
| `int-stripe` | Acessa dados financeiros da Stripe (charges, subscriptions, MRR) |
| `int-omie` | Acessa dados do ERP Omie (clientes, notas fiscais, financeiros) |
| `int-licensing` | Consulta telemetria open source (instâncias, geo, versões) |

## Exemplos de Interação

```
/dex analisar a tendência de MRR dos últimos 3 meses
/dex construir um dashboard de crescimento de licensing com breakdown geográfico
/dex rodar análise estatística nas taxas de conversão de trial para paid
```

## Rotinas

Este agente não é usado em nenhuma rotina agendada.

## Memória

Memória persistente em `.claude/agent-memory/dex/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
