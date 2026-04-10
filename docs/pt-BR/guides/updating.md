# Atualizando o Dvelo IA

## Verifique sua versão atual

Sua versão é mostrada no rodapé da sidebar do dashboard. Você também pode verificar via API:

```bash
curl http://localhost:8080/api/version
```

Ou diretamente de `pyproject.toml` na raiz do workspace:

```bash
grep '^version' pyproject.toml
```

## Atualizar via Git (recomendado)

```bash
cd /path/to/your/workspace
git pull origin main
```

Em seguida, reconstrua o frontend e reinicie o backend:

```bash
cd dashboard/frontend
npm install
npm run build

# Reinicia o backend (ou toda a stack)
cd ../backend
# Se estiver rodando diretamente:
kill $(lsof -ti :8080) 2>/dev/null
python app.py &
```

## Atualizar via Docker

Se você está rodando o Dvelo IA com Docker Compose:

```bash
cd /path/to/your/workspace
git pull origin main
docker compose build
docker compose up -d
```

Para rebuild sem cache (útil se dependências mudaram):

```bash
docker compose build --no-cache
docker compose up -d
```

## Rotinas e skills customizadas estão seguras

Suas rotinas customizadas (`ADWs/scripts/`), skills (`.claude/skills/`) e arquivos de configuração do workspace são **gitignored** e não serão sobrescritos por `git pull`. O mesmo se aplica a:

- Arquivos `.env`
- `dashboard/data/` (banco de dados, secrets)
- `config/workspace.yaml`
- Conteúdo do diretório `memory/`
- Logs de sessão em `01 Daily Logs/`

Se você modificou um arquivo rastreado, `git pull` pode mostrar um conflito de merge. Nesse caso, faça stash das suas mudanças primeiro:

```bash
git stash
git pull origin main
git stash pop
```

## Verificando atualizações programaticamente

O dashboard verifica atualizações automaticamente (cache de 1 hora). Você também pode chamar:

```bash
curl http://localhost:8080/api/version/check
```

Retorna:

```json
{
  "current": "0.3.2",
  "latest": "0.4.0",
  "update_available": true,
  "release_url": "https://github.com/dvelo/dvelo-ia/releases/tag/v0.4.0",
  "release_notes": "..."
}
```

## Changelog

Veja todas as releases e changelogs no GitHub:
https://github.com/dvelo/dvelo-ia/releases
