---
type: dashboard
title: "Dashboard CEO"
slug: ceo
owner: ceo
status: published
created: 2026-04-10
updated: 2026-04-10
sources: []
tags: []
---

# Dashboard CEO

Uma página. O que importa hoje.

## Pipeline por estágio
```dataview
TABLE length(rows) AS "Deals", sum(rows.deal_value) AS "Valor total"
FROM "casos"
WHERE type = "caso" AND outcome = "em-andamento"
GROUP BY stage
```

## Top 10 objeções (últimos 30 dias)
```dataview
TABLE frequency_30d AS "Freq", effectiveness AS "Efetividade"
FROM "objecoes"
WHERE type = "objecao" AND status = "published"
SORT frequency_30d DESC
LIMIT 10
```

## Operadoras com issues abertos
```dataview
TABLE issues_open AS "Issues", updated
FROM "operadoras"
WHERE type = "operadora" AND issues_open > 0
SORT issues_open DESC
```

## Decisões dos últimos 7 dias
```dataview
LIST
FROM "decisoes"
WHERE type = "decisao" AND date(created) >= date(today) - dur(7 days)
SORT created DESC
```

## Clientes-chave em risco
```dataview
TABLE vidas, mrr, renovacao, risco_churn
FROM "clientes-chave"
WHERE type = "cliente-chave" AND risco_churn != "baixo"
SORT risco_churn DESC
```

## Casos ganhos na semana
```dataview
LIST
FROM "casos"
WHERE type = "caso" AND outcome = "ganho" AND date(updated) >= date(today) - dur(7 days)
```

## Casos perdidos na semana (análise)
```dataview
LIST
FROM "casos"
WHERE type = "caso" AND outcome = "perdido" AND date(updated) >= date(today) - dur(7 days)
```
