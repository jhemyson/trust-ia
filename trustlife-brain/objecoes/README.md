# Playbook de Objeções

Uma objeção por página. Template: [[.templates/objecao]]. Nome: `nn-slug.md` (numeração sequencial só para ordem visual).

## Top por frequência (últimos 30 dias)
```dataview
TABLE frequency_30d AS "Freq 30d", effectiveness AS "Efetividade", updated
FROM "objecoes"
WHERE type = "objecao" AND status = "published"
SORT frequency_30d DESC
LIMIT 20
```

## Como criar
1. Ouviu uma objeção nova 3+ vezes? Crie a página.
2. Validada em conversa real antes de publicar.
3. Tom Trustlife: direto, empático, sem enganar o cliente.
4. Sempre tem "O que NÃO falar".
