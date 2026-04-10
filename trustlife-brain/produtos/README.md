# Produtos

Uma página por plano comercializável. Nome do arquivo: `{operadora}__{plano}.md`. Template: [[.templates/produto]].

## Catálogo
```dataview
TABLE operadora, segmento, acomodacao, abrangencia, coparticipacao
FROM "produtos"
WHERE type = "produto" AND status = "published"
SORT operadora ASC, title ASC
```

## Boas práticas
- Preço **sempre** com data e fonte. Tabela muda, reimporte a fonte e atualize.
- Campo `Quando NÃO oferecer` é obrigatório — evita venda errada.
- Linkar para a ficha da operadora correspondente.
