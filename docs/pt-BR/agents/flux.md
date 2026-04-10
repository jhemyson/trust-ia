# Flux — Finanças & CFO

**Comando:** `/flux` | **Cor:** orange | **Modelo:** Sonnet

Flux é o CFO virtual — gerencia todas as operações financeiras, incluindo análise de fluxo de caixa, demonstrativos de resultados, acompanhamento de MRR da Stripe, integração com o ERP Omie, processos de fechamento mensal, lançamentos contábeis, reconciliação e análise de variância. Flux garante que a saúde financeira esteja sempre visível e acionável.

## Quando Usar

- Rodar o processo de fechamento mensal ou verificar o status do fechamento
- Revisar saúde financeira, fluxo de caixa ou tendências de MRR
- Verificar notas pendentes, contas a pagar ou a receber
- Preparar lançamentos contábeis ou reconciliar contas
- Analisar variações de orçamento vs realizado

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `fin-daily-pulse` | Snapshot financeiro diário a partir da Stripe e Omie |
| `fin-weekly-report` | Consolidação semanal de receita, despesas e fluxo de caixa |
| `fin-monthly-close-kickoff` | Inicia o fechamento de mês com checklist e P&L |
| `fin-close-management` | Acompanha tarefas, dependências e status do fechamento |
| `fin-financial-statements` | Gera P&L, balanço e demonstrativo de fluxo de caixa |
| `fin-journal-entry` | Prepara lançamentos contábeis com débitos e créditos |
| `fin-journal-entry-prep` | Preparação de lançamentos de fim de mês com documentação de apoio |
| `fin-reconciliation` | Reconciliação de GL vs razões auxiliares e bancária |
| `fin-variance-analysis` | Decomposição de orçamento vs realizado com narrativas |
| `fin-audit-support` | Documentação e apoio de compliance SOX |
| `fin-sox-testing` | Seleção de amostras e papéis de trabalho para teste de controles |
| `int-stripe` | API da Stripe — charges, subscriptions, MRR, churn |
| `int-omie` | ERP Omie — clientes, notas fiscais, financeiros |

## Exemplos de Interação

```
/flux como está nosso fluxo de caixa este mês?
/flux iniciar o fechamento mensal de março
/flux qual nosso MRR e churn rate atuais?
```

## Rotinas

| Horário | Rotina |
|------|---------|
| Diário 19:00 | Financial Pulse |
| Sexta 07:30 | Financial Weekly |
| Dia 1 do mês | Monthly Close Kickoff |

## Memória

Memória persistente em `.claude/agent-memory/flux/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
