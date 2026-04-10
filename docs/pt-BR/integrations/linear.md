# Integração com Linear

O Linear é usado para acompanhamento de issues, gerenciamento de sprints e planejamento de projetos. O agente @atlas monitora issues, blockers, progresso de sprint e filas de review via servidor MCP do Linear.

## Configuração

### 1. Configurar o MCP

O Linear se conecta através de um servidor MCP (`linear-server`) configurado em `.claude/settings.json`. O Claude Code o inicia automaticamente quando as ferramentas do Linear são necessárias.

Nenhuma variável `.env` é necessária — o servidor MCP cuida da autenticação através da sua própria configuração.

### 2. Testar a Conexão

```bash
make linear
```

Isso executa a rotina de review do Linear, que verifica issues em review, blockers, itens estagnados e progresso do sprint.

## Ferramentas Disponíveis

O servidor MCP do Linear expõe estas ferramentas:

| Ferramenta | O que faz |
|---|---|
| `list_issues` | Lista issues com filtros (estado, responsável, prioridade) |
| `get_issue` | Obtém detalhes de uma issue específica |
| `save_issue` | Cria ou atualiza uma issue |
| `list_projects` | Lista todos os projetos |
| `get_project` | Obtém detalhes de um projeto |
| `list_cycles` | Lista sprints/ciclos (atual, passado, futuro) |
| `list_teams` | Lista times |
| `list_users` | Lista membros do time |
| `list_comments` | Lista comentários de uma issue |
| `save_comment` | Adiciona um comentário a uma issue |
| `list_milestones` | Lista milestones |
| `research` | Busca em todos os dados do Linear |

## Principais Métricas

A skill `int-linear-review` analisa:

- **Em Review:** Issues aguardando review, quem precisa revisar, dias pendentes
- **Blockers:** Issues urgentes e de alta prioridade com responsáveis atribuídos
- **Issues estagnadas:** Itens In Progress sem atualização há 3+ dias
- **Minhas issues:** Issues atribuídas ao usuário ordenadas por prioridade
- **Progresso do sprint:** Percentual de conclusão e deadline

## Skills Que Usam o Linear

| Skill | O que faz |
|---|---|
| `int-linear-review` | Review de issues, blockers, itens estagnados, progresso do sprint |
| `evo-sprint-planning` | Gera planos de sprint a partir de épicos |
| `evo-sprint-status` | Resumo de status do sprint com riscos |

## Rotinas Automatizadas

| Rotina | Agendamento | Comando make |
|---|---|---|
| Linear Review | Seg/Qua/Sex 09:00 BRT | `make linear` |
