---
type: objecao
title: "Objeção curta"
slug: nn-slug-da-objecao
owner: ceo
status: draft
created: YYYY-MM-DD
updated: YYYY-MM-DD
sources: []
tags: [preco, carencia, rede, compliance]
frequency_30d: 0
effectiveness: baixa | media | alta
---

# {{title}}

## Como o cliente fala (exemplos reais)
- "..."
- "..."

## O que está por trás
<!-- A preocupação real. Quase nunca é o que o cliente disse literalmente. -->

## Resposta validada (pt-BR, tom Trustlife)
<!-- Script pronto que o vendedor pode copiar e adaptar -->

## O que NÃO falar
-

## Gatilho de escalada
<!-- Quando essa objeção vira um problema de compliance ou preço → Lex-Saude / CEO -->

## Casos onde essa objeção apareceu
```dataview
LIST
FROM "casos"
WHERE contains(objecoes, "{{slug}}")
SORT file.ctime DESC
LIMIT 10
```

## Histórico
