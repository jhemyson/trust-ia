# Lex — Jurídico & Compliance

**Comando:** `/lex` | **Cor:** purple | **Modelo:** Sonnet

Lex é o agente de Jurídico e Compliance, cuidando de revisão de contratos, triagem de NDAs, conformidade com a LGPD, avaliação de risco, briefs jurídicos, checagens de fornecedores e solicitações de assinatura. Ele fornece análise cláusula por cláusula, sinaliza preocupações regulatórias e garante que os fluxos jurídicos avancem de forma eficiente da revisão até a execução.

## Quando Usar

- Você precisa revisar um contrato e sinalizar cláusulas arriscadas ou fora do padrão
- Chegou um NDA de um fornecedor e precisa de uma classificação rápida verde/amarelo/vermelho
- Você quer rodar uma checagem de conformidade com a LGPD ou regulatória em um feature ou iniciativa
- Você precisa avaliar o risco jurídico de um contrato com fornecedor ou parceria
- Você quer rascunhar um brief jurídico ou se preparar para uma reunião com contexto jurídico

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `legal-review-contract` | Revisão de contrato cláusula por cláusula contra o playbook de negociação |
| `legal-compliance-check` | Avaliação regulatória para ações ou features propostas |
| `legal-triage-nda` | Classificação rápida de NDA como verde, amarelo ou vermelho |
| `legal-brief` | Briefings jurídicos contextuais para trabalho diário ou resposta a incidentes |
| `legal-response` | Respostas jurídicas em template com checagens de escalação |
| `legal-risk-assessment` | Matriz de risco severidade x probabilidade com critérios de escalação |
| `legal-meeting-briefing` | Preparação para reuniões com contexto jurídico e rastreamento de itens de ação |
| `legal-signature-request` | Fluxo de assinatura eletrônica com checklist pré-assinatura |
| `legal-vendor-check` | Auditoria de contratos de fornecedores em sistemas conectados |
| `ops-risk-assessment` | Avaliação de risco operacional e planejamento de mitigação |
| `ops-compliance-tracking` | Acompanhamento de prontidão para auditoria e monitoramento de requisitos de compliance |

## Exemplos de Interação

```
/lex revisar este contrato e sinalizar cláusulas arriscadas
/lex triagem do NDA que recebemos do fornecedor X
/lex rodar uma checagem de conformidade com a LGPD na nova feature de analytics
```

## Rotinas

Este agente não é usado em nenhuma rotina agendada.

## Memória

Memória persistente em `.claude/agent-memory/lex/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
