# Operadoras

Uma página por operadora parceira, usando [[.templates/operadora|template operadora]].

## Lista
```dataview
TABLE registro_ans AS "ANS", abrangencia, issues_open AS "Issues"
FROM "operadoras"
WHERE type = "operadora" AND status = "published"
SORT title ASC
```

## Como adicionar
1. Copiar `.templates/operadora.md` para `operadoras/{slug}.md`.
2. Preencher frontmatter e seções.
3. Citar fonte em `sources:` (tabela oficial, circular, contrato).
4. `status: draft` até CEO aprovar → `published`.
5. Appendar linha no `log.md`.
