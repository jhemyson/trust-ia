# Oracle — Conhecimento do Workspace

**Comando:** `/oracle` | **Cor:** amber | **Modelo:** Sonnet

Oracle é o agente de conhecimento do workspace — ele responde perguntas sobre o próprio Dvelo IA. Agentes, skills, rotinas, integrações, dashboard, configuração e arquitetura são todos do seu domínio. Oracle lê a documentação antes de responder e nunca chuta. Se não encontrar a resposta na documentação, ele avisa.

## Quando Usar

- Entender como criar uma nova rotina, agente ou skill
- Descobrir quais agentes estão disponíveis e o que cada um faz
- Aprender como o scheduler funciona ou como as rotinas são disparadas
- Verificar quais skills um agente específico tem acesso
- Descobrir como adicionar uma nova integração ou configurar uma existente

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `initial-setup` | Onboarding de novos usuários — apresenta agentes, skills, rotinas e dashboard |
| `create-agent` | Wizard guiado para criar um novo agente customizado |
| `create-command` | Cria um novo slash command para o Claude Code |
| `create-routine` | Wizard guiado para criar uma nova rotina automatizada |

## Exemplos de Interação

```
/oracle como eu crio uma nova rotina?
/oracle quais skills o Flux tem?
/oracle como eu adiciono uma nova integração MCP?
```

## Rotinas

Este agente não é usado em nenhuma rotina agendada.

## Memória

Oracle não tem memória persistente de agente. Ele lê a documentação a cada invocação para dar respostas precisas e atualizadas, em vez de construir conhecimento institucional.
