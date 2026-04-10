---
type: icp
title: "Nome do ICP"
slug: nome-do-icp
owner: ceo
status: draft
created: YYYY-MM-DD
updated: YYYY-MM-DD
sources: []
tags: []
---

# {{title}}

## Perfil
- Porte:
- Setor:
- Número de vidas:
- Região:
- Faturamento aproximado:

## Dores típicas
-

## Gatilhos de compra
-

## Critérios de qualificação (go / no-go)
- [ ] CNPJ ativo há mais de 6 meses
- [ ] Faturamento compatível
- [ ] Decisor identificado
- [ ] Tem plano hoje ou busca o primeiro?

## Produtos recomendados
- [[produtos/operadora__plano]]

## Objeções mais comuns desse ICP
- [[objecoes/nn-slug]]

## Casos ganhos com esse ICP
```dataview
LIST
FROM "casos"
WHERE icp = "{{slug}}" AND outcome = "ganho"
```
