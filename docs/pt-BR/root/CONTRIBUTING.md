# Contribuindo para o Dvelo IA

Obrigado pelo seu interesse em contribuir com o Dvelo IA! Este documento fornece diretrizes para contribuição.

## Como Contribuir

### Reportando Problemas

- Use as [GitHub Issues](https://github.com/dvelo/dvelo-ia/issues) para reportar bugs ou pedir features
- Inclua passos para reproduzir, comportamento esperado e comportamento observado
- Inclua seu OS, versão do Python e versão do Node.js

### Pull Requests

1. Faça um fork do repositório
2. Crie uma branch de feature (`git checkout -b feature/my-feature`)
3. Faça suas alterações
4. Teste localmente (`make setup` + `make dashboard-app`)
5. Commit com uma mensagem clara
6. Faça push e abra um PR

### O Que Contribuir

**Áreas de alto impacto:**
- Novos agentes para domínios de negócio (HR, Legal, Customer Success, Product)
- Novos clientes de integração (Slack, Outlook, HubSpot, QuickBooks)
- Novas skills para agentes existentes
- Melhorias no dashboard (novas páginas, gráficos, features)
- Documentação e guias
- Correções de bug
- Cobertura de testes

### Criando um Novo Agente

1. Crie `.claude/agents/my-agent.md` — siga o padrão dos agentes existentes
2. Crie `.claude/commands/my-agent.md` — slash command para invocá-lo
3. Adicione skills em `.claude/skills/prefix-*/SKILL.md`
4. Adicione rotinas em `ADWs/routines/custom/my_routine.py` (rotinas custom são gitignored — apenas rotinas core ficam em `ADWs/routines/`)
5. Adicione template HTML em `.claude/templates/html/`
6. Atualize `config/routines.yaml.example` com a nova rotina

### Criando uma Nova Skill

1. Crie `.claude/skills/prefix-name/SKILL.md`
2. Siga o formato de frontmatter YAML (name, description)
3. Mantenha o SKILL.md com menos de 500 linhas
4. Adicione exemplos se forem úteis

### Criando uma Nova Integração

1. Crie o script em `.claude/skills/int-name/scripts/client.py`
2. Crie `.claude/skills/int-name/SKILL.md`
3. Adicione as variáveis de ambiente necessárias ao `.env.example`
4. Documente no SKILL.md da skill

## Estilo de Código

- **Python**: Siga a PEP 8, use type hints onde for útil
- **TypeScript/React**: Siga os padrões existentes em `dashboard/frontend/`
- **Markdown**: Use cabeçalhos claros, mantenha as skills concisas
- **Commits**: Use conventional commits (`feat:`, `fix:`, `docs:`)

## Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a MIT License.
