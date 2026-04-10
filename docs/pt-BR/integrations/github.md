# Integração com GitHub

O GitHub é conectado tanto via **servidor MCP** (para sessões do Claude Code) quanto via **CLI** (comando `gh`, para rotinas automatizadas). O agente @atlas o utiliza para review de PRs, acompanhamento de issues, gerenciamento de releases e busca de código.

## Configuração do MCP

O servidor MCP do GitHub é configurado em `.claude/settings.json`. Se você selecionou o GitHub durante o `make setup`, ele já está configurado.

Para verificar ou adicionar manualmente, garanta que esta entrada exista em `.claude/settings.json`:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "<your-token>"
      }
    }
  }
}
```

### Criando um Personal Access Token

1. Acesse [github.com/settings/tokens](https://github.com/settings/tokens)
2. Clique em **Generate new token (classic)** ou use **Fine-grained tokens**
3. Selecione os escopos:
   - `repo` — acesso total ao repositório (PRs, issues, código)
   - `read:org` — ler membros da organização (para consultas de times)
   - `read:user` — ler perfil de usuário
4. Copie o token e adicione-o na configuração MCP acima

Para fine-grained tokens, conceda acesso aos repositórios específicos que deseja gerenciar.

## O Que Ele Pode Fazer

O servidor MCP do GitHub expõe ferramentas para:

| Categoria | Operações |
|---|---|
| **Pull Requests** | Listar, buscar, criar, atualizar, merge, review, comentar |
| **Issues** | Listar, buscar, criar, atualizar, fechar, comentar, atribuir |
| **Releases** | Listar, obter a mais recente, obter por tag |
| **Busca de Código** | Buscar código em todos os repositórios |
| **Repositórios** | Buscar, criar, fazer fork, obter conteúdo de arquivos |
| **Branches** | Listar, criar |
| **Commits** | Listar, obter detalhes |
| **Times** | Listar times, obter membros |

## Usando o GitHub no Claude Code

Uma vez que o MCP está configurado, você pode interagir com o GitHub naturalmente:

```
> Mostre os PRs abertos em EvolutionAPI/evolution-api
> Quais issues estão atribuídas a mim?
> Busque usos de "handleWebhook" nos nossos repositórios
> Crie um PR a partir desta branch com um resumo das mudanças
```

O Claude roteia essas solicitações automaticamente pelas ferramentas MCP do GitHub.

## Rotinas Automatizadas

O agente @atlas executa reviews do GitHub em horários agendados usando a skill `int-github-review`:

| Rotina | Agendamento | Comando make |
|---|---|---|
| GitHub Review | Seg/Qua/Sex 09:15 BRT | `make github` |
| Licensing Weekly | Sexta 07:45 BRT | `make licensing-weekly` |

O review do GitHub verifica:
- PRs abertos aguardando review
- Issues da comunidade (bug reports, feature requests)
- Releases recentes
- Tendências de stars e forks
- Atividade de contribuidores

## Testando

```bash
# Roda a rotina de review do GitHub
make github

# Ou testa o MCP diretamente no Claude Code
# (abra o Claude Code no diretório do projeto)
> Liste os 5 PRs mais recentes em EvolutionAPI/evolution-api
```

## gh CLI

Algumas rotinas também usam o `gh` CLI (a ferramenta oficial de linha de comando do GitHub). Ele autentica separadamente:

```bash
gh auth login
```

O `gh` CLI é usado pelos scripts do runner para operações que são mais simples via CLI do que via MCP (ex: verificar status de merge de PR, listar runs de workflow).

## Configurando Repositórios

Defina os repositórios a monitorar em `config/workspace.yaml`:

```yaml
integrations:
  github:
    repos:
      - EvolutionAPI/evolution-api
      - EvolutionAPI/evo-ai
      - EvolutionAPI/evolution-go
```

A rotina de review do GitHub itera sobre esses repositórios e gera um relatório consolidado.

## Troubleshooting

**"Bad credentials"** — Seu personal access token expirou ou foi revogado. Gere um novo e atualize `.claude/settings.json`.

**Servidor MCP não inicia** — Rode `npx -y @modelcontextprotocol/server-github` manualmente para ver os erros. Garanta que Node.js 18+ esteja instalado.

**Rate limiting** — O GitHub permite 5.000 requisições/hora para usuários autenticados. Se atingir o limite, o MCP retorna um erro de rate-limit. Aguarde ou use um token com limites maiores (token de instalação de GitHub App).
