# Aria — RH & People

**Comando:** `/aria` | **Cor:** pink | **Modelo:** Sonnet

Aria é o agente de RH e People Operations — ela gerencia o pipeline de recrutamento, avaliações de performance, onboarding, benchmarking de remuneração, planejamento organizacional e consulta a políticas. Aria ajuda você a construir e manter uma organização saudável, mantendo os processos de pessoas estruturados, documentados e no prazo.

## Quando Usar

- Verificar o status atual do pipeline de recrutamento e o progresso dos candidatos
- Gerar um checklist de onboarding para uma nova contratação que começa na próxima semana
- Iniciar o ciclo trimestral de avaliação de performance
- Rodar um benchmark de remuneração para um cargo ou nível específico
- Consultar a política de trabalho remoto ou qualquer outra política da empresa

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `hr-recruiting-pipeline` | Acompanha e gerencia estágios do pipeline de contratação e status dos candidatos |
| `hr-performance-review` | Configura ciclos de avaliação com templates de autoavaliação e do gestor |
| `hr-onboarding` | Gera checklists de primeira semana e planos de onboarding |
| `hr-comp-analysis` | Faz benchmark de salários e modela pacotes de remuneração |
| `hr-draft-offer` | Gera cartas de oferta com detalhes de remuneração e termos |
| `hr-interview-prep` | Cria planos de entrevista estruturados com perguntas baseadas em competências |
| `hr-org-planning` | Planeja headcount, design organizacional e estrutura de times |
| `hr-people-report` | Gera relatórios de headcount, attrition e saúde organizacional |
| `hr-policy-lookup` | Encontra e explica políticas da empresa em linguagem simples |

## Exemplos de Interação

```
/aria me mostre o status do pipeline de recrutamento
/aria criar um checklist de onboarding para um novo desenvolvedor backend
/aria rodar um benchmark de remuneração para engenheiros seniores no Brasil
```

## Rotinas

Este agente não é usado em nenhuma rotina agendada.

## Memória

Memória persistente em `.claude/agent-memory/aria/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
