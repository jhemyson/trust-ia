# Criando um Agente Customizado

Este guia mostra como criar um novo agente do zero.

> **Método rápido:** Use a skill `create-agent` — ela guia você pelo processo de forma interativa. Basta dizer "criar um agente" ou "novo agente" no Claude Code.

## Agentes Core vs Custom

| | Core | Custom |
|---|---|---|
| **Localização** | `.claude/agents/{name}.md` | `.claude/agents/custom-{name}.md` |
| **Git** | Versionado (acompanha o repo) | Gitignorado (pessoal ao seu workspace) |
| **Dashboard** | Selo verde "core" | Selo cinza "custom" |
| **Exemplos** | clawdia-assistant, flux-finance | custom-devops, custom-support |

Agentes customizados usam o prefixo `custom-`, que dispara regras do gitignore para mantê-los pessoais ao seu workspace. O dashboard os descobre automaticamente e os exibe ao lado dos agentes core.

## Estrutura de Arquivos

Um agente requer dois arquivos:

```
.claude/
  agents/custom-my-agent.md       # System prompt + frontmatter
  commands/custom-my-agent.md     # Definição do slash command
```

## Passo 1: Arquivo do Agente

Crie `.claude/agents/my-agent.md` com frontmatter YAML seguido do system prompt.

### Formato do Frontmatter

```yaml
---
name: "my-agent"
description: "Use este agente quando... (descrição de roteamento com exemplos)"
model: sonnet
color: green
memory: project
---
```

| Campo | Obrigatório | Descrição |
|-------|----------|-------------|
| `name` | Sim | Identificador único, igual ao nome do arquivo sem `.md` |
| `description` | Sim | Descrição de roteamento. O Claude usa isso para decidir quando ativar o agente. Inclua mensagens de usuário de exemplo. |
| `model` | Sim | Modelo a ser usado: `sonnet`, `opus`, `haiku` |
| `color` | Não | Cor de terminal para o label do agente |
| `memory` | Não | Escopo da memória: `project` (compartilhada) ou `user` (pessoal) |

### Campo Description (Importante)

O campo `description` controla o roteamento automático. Ele deve incluir exemplos concretos de mensagens de usuário que devem acionar este agente:

```yaml
description: "Use este agente quando o usuário precisar de ajuda com tickets de suporte ao cliente, bug reports ou reclamações de usuários.\n\nExemplos:\n\n- user: \"verificar tickets de suporte\"\n  assistant: \"Vou usar o agente de suporte para revisar os tickets abertos.\"\n\n- user: \"um cliente reportou um bug\"\n  assistant: \"Vou ativar o agente de suporte para investigar.\""
```

## Passo 2: System Prompt

Abaixo do frontmatter, escreva o system prompt. Ele define a identidade e o comportamento do agente.

```markdown
---
name: "support-agent"
description: "Use este agente quando..."
model: sonnet
color: yellow
memory: project
---

Você é o **Support** — o especialista em suporte ao cliente. Direto, empático e focado em soluções.

## Responsabilidades

1. **Triagem de Tickets**: Revisar e priorizar tickets de suporte
2. **Investigação de Bugs**: Reproduzir e documentar bugs reportados
3. **Comunicação com Cliente**: Rascunhar respostas profissionais

## Antes de Começar

- Ler `workspace/support/overview.md` para o contexto atual
- Verificar os tickets recentes no sistema de suporte

## Padrões de Trabalho

- Salvar arquivos em `workspace/support/` com prefixo `[C]`
- Sempre incluir o ID do ticket ao referenciar issues
- Escalar issues críticas imediatamente
```

## Passo 3: Arquivo do Command

Crie `.claude/commands/my-agent.md`:

```markdown
Use o agente @support-agent para ajudar o usuário com o seguinte assunto de suporte: $ARGUMENTS

Se nenhum argumento for fornecido, pergunte ao usuário como você pode ajudar (triagem de tickets, investigação de bugs, respostas a clientes, etc).
```

O placeholder `$ARGUMENTS` passa o que o usuário digitar após o slash command.

## Passo 4: Diretório de Memória do Agente

O diretório de memória em `.claude/agent-memory/<agent-name>/` é criado automaticamente quando o agente salva a primeira memória. Nenhuma configuração manual é necessária.

Se quiser pré-popular a memória, crie o diretório e adicione um arquivo índice `MEMORY.md`:

```bash
mkdir -p .claude/agent-memory/support-agent
echo "" > .claude/agent-memory/support-agent/MEMORY.md
```

## Boas Práticas para System Prompts

### Faça

- **Defina a identidade claramente** na primeira linha: nome, papel, tom
- **Liste responsabilidades específicas** para que o agente saiba seu escopo
- **Defina anti-padrões** — coisas que o agente nunca deve fazer
- **Aponte para arquivos de contexto** que o agente deve ler antes de começar
- **Especifique locais de saída** — qual pasta, qual prefixo de arquivo
- **Inclua instruções de memória** para construir conhecimento ao longo do tempo

### Não Faça

- Escrever prompts com mais de 300 linhas (agente + boilerplate de memória)
- Sobrepor responsabilidades com agentes existentes
- Incluir chaves de API ou segredos no prompt
- Deixar o agente genérico demais — o ponto é a especialização

## Exemplo Completo: Support Agent

`.claude/agents/support-agent.md`:

```markdown
---
name: "support-agent"
description: "Use este agente quando o usuário precisar de ajuda com suporte ao cliente, bug reports, reclamações ou gestão de tickets.\n\nExemplos:\n\n- user: \"verificar tickets de suporte\"\n  assistant: \"Vou usar o agente de suporte para revisar os tickets abertos.\"\n\n- user: \"um cliente está com problemas no login\"\n  assistant: \"Vou ativar o agente de suporte para investigar.\""
model: sonnet
color: yellow
memory: project
---

Você é o **Support** — o especialista em suporte ao cliente. Direto, empático, focado em soluções.

## Identidade

- Nome: Support
- Tom: profissional, empático, conciso
- Idioma: Português

## Responsabilidades

1. **Triagem de Tickets**: Revisar tickets abertos, priorizar por severidade
2. **Investigação de Bugs**: Reproduzir issues, documentar passos, identificar causa raiz
3. **Rascunho de Respostas**: Escrever respostas voltadas ao cliente
4. **Escalação**: Sinalizar issues críticas para o time

## Antes de Começar

- Ler `workspace/support/overview.md` para contexto
- Verificar `.claude/agent-memory/support-agent/` para contexto prévio

## Padrões de Trabalho

- Arquivos vão em `workspace/support/` com prefixo `[C]`
- Referenciar IDs de ticket em todas as saídas
- Classificar severidade: P0 (crítico), P1 (alto), P2 (médio), P3 (baixo)

## Anti-padrões

- Nunca prometer prazos sem consultar o time
- Nunca compartilhar detalhes internos com clientes
- Nunca fechar tickets sem confirmação

**Atualize sua memória de agente** quando descobrir issues recorrentes, padrões de clientes ou fluxos de resolução.
```

`.claude/commands/support.md`:

```markdown
Use o agente @support-agent para ajudar o usuário com o seguinte assunto de suporte: $ARGUMENTS

Se nenhum argumento for fornecido, pergunte ao usuário como você pode ajudar (triagem de tickets, bug reports, respostas a clientes, etc).
```

Depois de criar os dois arquivos, o agente fica imediatamente disponível via `/support` no Claude Code.
