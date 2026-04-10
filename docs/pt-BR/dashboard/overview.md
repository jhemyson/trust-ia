# Visão Geral do Dashboard

O dashboard web do Dvelo IA é uma aplicação React + Flask que oferece uma interface visual para gerenciar agentes, rotinas, integrações, memória e muito mais.

## Iniciando o Dashboard

```bash
make dashboard-app
```

Isso inicia o backend Flask (com suporte a WebSocket) e serve o frontend React em uma única porta. Padrão: `http://localhost:8080`.

### Alterando a Porta

Defina a porta em `config/workspace.yaml`:

```yaml
dashboard:
  port: 8080
```

Ou via variável de ambiente:

```bash
OPENCLAUDE_PORT=9090 make dashboard-app
```

## Configuração Inicial

Quando nenhum usuário existe no banco de dados, o dashboard redireciona para um assistente de setup em `/setup`. O assistente guia você por:

1. **Informações do workspace** -- nome, empresa, fuso horário
2. **Conta de admin** -- crie seu primeiro usuário (username + senha)
3. **Agentes** -- escolha quais dos 16 agentes habilitar
4. **Integrações** -- selecione quais serviços conectar

Após concluir o setup, você fica logado como admin e pode acessar todas as páginas.

## Páginas do Dashboard

### Overview

Dashboard unificado de métricas. Mostra dados agregados de todos os agentes -- snapshot financeiro, saúde da comunidade, status de projetos, alcance nas redes sociais. Esta é a página inicial após o login.

![Overview](../imgs/doc-overview.png)

### Systems

Registre aplicações e serviços externos que sua equipe utiliza. Cada sistema tem um nome, URL, tipo (container Docker, URL externa ou iframe) e ícone. Útil para links de acesso rápido a ferramentas como Grafana, Portainer ou apps internos.

![Systems list](../imgs/doc-systems-list.png)

![Systems app](../imgs/doc-systems-app.png)

### Reports

Navegue por relatórios HTML gerados por rotinas automatizadas. Os relatórios são armazenados em subpastas de `workspace/` e exibidos com data, agente e tipo. Clique em qualquer relatório para visualizar o HTML completo em uma nova aba.

![Reports list](../imgs/doc-reports-list.png)

![Reports open](../imgs/doc-reports-open.png)

### Agents

Visualize as definições dos 16 agentes. Cada card mostra o nome do agente, slash command, domínio e o system prompt completo (carregado de `.claude/agents/`). Agentes core têm ícones e cores dedicados; agentes custom exibem um badge cinza.

![Agents](../imgs/doc-agents.png)

### Routines

Métricas para cada rotina automatizada: total de execuções, taxa de sucesso, duração média, uso de tokens e custo. Inclui um botão "Run Now" para disparar qualquer rotina manualmente.

![Routines](../imgs/doc-routines.png)

### Tasks

Crie e gerencie ações agendadas pontuais. Agende uma skill, prompt ou script para rodar em uma data/hora específica. Filtre por status (pending, running, completed, failed), crie novas tasks, execute imediatamente ou visualize resultados. Consulte [Scheduled Tasks](../routines/scheduled-tasks.md) para detalhes.

### Skills

Navegue por todas as skills instaladas agrupadas por prefixo (`social-`, `fin-`, `int-`, `prod-`, etc.). Clique em uma skill para ver sua descrição completa, condições de trigger e arquivo de origem.

![Skills](../imgs/doc-skills.png)

### Templates

Visualize os templates HTML de relatórios em `.claude/templates/html/`. Veja como cada template é renderizado antes de as rotinas utilizá-los.

![Templates](../imgs/doc-templates.png)

### Services

Inicie e pare serviços em segundo plano (scheduler, bot do Telegram) diretamente pela UI. Mostra a saída de logs ao vivo via streaming WebSocket. Indicadores de status mostram se cada serviço está rodando.

![Services](../imgs/doc-services.png)

### Memory

Navegue pelo sistema de memória em dois níveis:
- **CLAUDE.md** -- memória de trabalho, carregada a cada sessão
- **memory/** -- arquivos detalhados (pessoas, projetos, glossário, tendências)
- **Agent memory** -- contexto por agente em `.claude/agent-memory/`

### Knowledge Base

Busca semântica opcional alimentada pelo [MemPalace](https://github.com/milla-jovovich/mempalace). Habilite com um clique, adicione diretórios (código, docs, notas) como fontes, indexe-os e busque por significado -- não apenas palavras-chave. Tudo roda localmente usando vetores do ChromaDB. Consulte [knowledge-base.md](knowledge-base.md) para detalhes.

### Integrations

Painel de status para todas as 18 integrações. Mostra quais estão conectadas (verde), quais precisam de configuração (amarelo) e quais estão desabilitadas. Contas de redes sociais (YouTube, Instagram, LinkedIn) podem ser conectadas via OAuth diretamente nesta página.

![Integrations](../imgs/doc-integrations.png)

### Chat

Terminal embutido do Claude Code alimentado por xterm.js + WebSocket. Execute comandos do Claude Code, invoque agentes com slash commands e veja a saída em tempo real -- tudo pelo navegador.

![Chat](../imgs/doc-chat.png)

### Users

Página de gerenciamento de usuários (apenas admin). Crie, edite, desative usuários. Atribua papéis. Veja timestamps de último login.

### Roles

Defina papéis customizados com uma matriz granular de permissões. Cada papel mapeia recursos (chat, services, reports, etc.) para ações (view, execute, manage). Papéis embutidos (admin, operator, viewer) não podem ser deletados, mas podem ser clonados.

![Roles](../imgs/doc-roles.png)

### Costs

Rastreamento de uso de tokens e custo por rotina. Exibe gráficos mostrando tendências de custo ao longo do tempo, detalhamento do consumo de tokens (input vs output) e comparação de custo por rotina. Útil para monitorar gastos com a API Claude em fluxos de trabalho automatizados.

![Costs](../imgs/doc-costs.png)

### Files

Navegue pelos arquivos do workspace diretamente pelo dashboard. Navegue pela estrutura de pastas, visualize o conteúdo dos arquivos e entenda como o workspace está organizado sem precisar de acesso ao terminal.

### Scheduler

Gerencie serviços em segundo plano e rotinas agendadas. Mostra todas as rotinas registradas com badges core/custom, seus horários, estado habilitado/desabilitado e status da última execução. Inicie, pare ou dispare rotinas por esta página.

### Audit Log

Trilha completa de auditoria de todas as ações: logins, mudanças de configuração, execuções de rotinas, gerenciamento de usuários. Filtrável por usuário, ação, recurso e intervalo de datas.

### Config

Visualize e edite a configuração do workspace:
- **CLAUDE.md** -- visualizador de markdown renderizado
- **ROUTINES.md** -- documentação de rotinas
- **ROADMAP.md** -- roadmap do projeto
- **.env editor** -- editor visual de chave-valor para variáveis de ambiente (consulte [env-editor.md](env-editor.md))
- **Makefile targets** -- lista parseada de todos os comandos `make` disponíveis
- **Commands** -- definições de slash commands em `.claude/commands/`
