# Decisões (ADRs comerciais)

Decisões que a operação comercial tomou e por quê. Template: [[.templates/decisao]].

## Recentes
```dataview
TABLE impacto, reversivel, created
FROM "decisoes"
WHERE type = "decisao" AND status = "published"
SORT created DESC
LIMIT 20
```

## Regra
- Decisão reversível e de baixo impacto → não precisa virar página.
- Decisão que muda política de venda, produto foco, ICP, preço → vira página.
