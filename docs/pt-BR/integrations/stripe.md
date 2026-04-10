# Integração com Stripe

A integração com Stripe fornece métricas financeiras para o agente @flux: acompanhamento de MRR, monitoramento de charges, detecção de churn e analytics de assinaturas.

## Configuração

### 1. Obter Sua API Key

1. Acesse [dashboard.stripe.com](https://dashboard.stripe.com)
2. Vá em **Developers > API Keys**
3. Copie sua **Secret key** (começa com `sk_live_` ou `sk_test_`)

Use a chave de teste (`sk_test_`) durante o setup para verificar a integração sem afetar dados reais.

### 2. Configurar .env

```env
STRIPE_SECRET_KEY=sk_live_your_key_here
```

Defina via terminal (`nano .env`) ou pelo editor de .env do dashboard.

### 3. Testar a Conexão

```bash
make fin-pulse
```

Isso executa a rotina diária de financial pulse. Ela consulta o Stripe por charges recentes, assinaturas e MRR, e então gera um relatório HTML. Se a chave for válida, você verá um relatório com seus dados financeiros.

## O Que Ele Rastreia

A integração com Stripe fornece dados para estas métricas:

| Métrica | Descrição |
|---|---|
| **MRR** | Monthly Recurring Revenue de assinaturas ativas |
| **Novos charges** | Charges criados no período |
| **Pagamentos recusados** | Charges que falharam ou foram recusados |
| **Reembolsos** | Reembolsos processados no período |
| **Churn** | Assinaturas canceladas no período |
| **Assinaturas ativas** | Quantidade de assinaturas atualmente ativas |
| **Contagem de clientes** | Total e novos clientes |

## Skills Que Usam o Stripe

| Skill | O que faz |
|---|---|
| `int-stripe` | Consultas diretas à API do Stripe — lista charges, clientes, assinaturas, invoices, produtos, preços. Suporta filtros e paginação. |
| `fin-daily-pulse` | Snapshot diário: MRR, charges, falhas, churn |
| `fin-weekly-report` | Consolidado semanal: receita, despesas, projeção de fluxo de caixa |
| `fin-monthly-close-kickoff` | Fechamento de mês: DRE, conciliações, action items |
| `fin-financial-statements` | Demonstração de resultados, balanço patrimonial, fluxo de caixa com análise de variância |

## Rotinas Automatizadas

| Rotina | Agendamento | Comando make |
|---|---|---|
| Financial Pulse | 19:00 BRT diário | `make fin-pulse` |
| Financial Weekly | Sexta 07:30 BRT | `make fin-weekly` |
| Monthly Close Kickoff | Dia 1 do mês | `make fin-close` |

## Stripe + Omie

Para uma visão financeira completa, o Dvelo IA combina dados do Stripe (receita, assinaturas) com dados do Omie ERP (despesas, notas fiscais, contas a pagar/receber). A skill `fin-daily-pulse` consulta as duas fontes.

Se você usa apenas o Stripe (sem Omie), as rotinas financeiras ainda funcionam — mostram métricas de receita e pulam as seções de despesas/ERP.

## Usando a Skill int-stripe Diretamente

Você pode consultar o Stripe interativamente pelo Claude Code:

```
> Liste meus últimos 10 charges
```

O Claude usa a skill `int-stripe` para chamar a API do Stripe e retornar os resultados formatados. Operações suportadas:

- Listar charges, clientes, invoices, assinaturas
- Filtrar por intervalo de datas, status, valor
- Criar e atualizar clientes
- Processar reembolsos
- Listar produtos e preços

## Notas de Segurança

- A secret key tem acesso total à sua conta Stripe. Use uma **restricted key** se precisar apenas de acesso de leitura (Developers > API Keys > Create restricted key).
- Nunca faça commit do `.env` no controle de versão. O `.gitignore` já o exclui.
- O dashboard mascara a chave no editor de .env (exibida como `*****`).
