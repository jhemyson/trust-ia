# Zara — Customer Success

**Comando:** `/zara` | **Cor:** cyan | **Modelo:** Sonnet

Zara é a agente de Customer Success, responsável por triagem de tickets, empacotamento de escalações, pesquisa de clientes, rascunhos de resposta, artigos de base de conhecimento e integração com o CRM. Ela garante que tickets de suporte sejam priorizados corretamente, que os clientes recebam respostas profissionais e que problemas recorrentes virem documentação de autoatendimento.

## Quando Usar

- Você precisa triar tickets de suporte abertos e atribuir níveis de prioridade (P1-P4)
- Você quer rascunhar uma resposta profissional para uma reclamação de cliente (por exemplo, downtime, problema de cobrança)
- Um bug ou incidente precisa ser escalado para engenharia ou produto com contexto completo
- Um ticket resolvido deve virar um artigo de base de conhecimento para autoatendimento
- Você quer identificar quais clientes estão em risco de churn com base em interações recentes

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `cs-ticket-triage` | Classifica e prioriza tickets de suporte de P1 (crítico) a P4 (baixo) |
| `cs-customer-escalation` | Empacota escalações com contexto completo para times de dev ou produto |
| `cs-customer-research` | Consulta em múltiplas fontes para reunir histórico e contexto do cliente |
| `cs-draft-response` | Gera respostas profissionais ao cliente, considerando a situação |
| `cs-kb-article` | Cria artigos de base de conhecimento a partir de problemas resolvidos |
| `int-evo-crm` | Acessa dados do CRM para registros de cliente, conversas e pipelines |

## Exemplos de Interação

```
/zara fazer triagem dos tickets de suporte abertos hoje
/zara rascunhar uma resposta para o cliente reportando downtime na instância X
/zara escalar o bug de autenticação para a engenharia com contexto completo
```

## Rotinas

Este agente não é usado em nenhuma rotina agendada.

## Memória

Memória persistente em `.claude/agent-memory/zara/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
