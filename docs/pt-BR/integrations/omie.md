# Integração com Omie ERP

O Omie é um ERP em nuvem brasileiro usado para gerenciar clientes, produtos, pedidos de venda, notas fiscais (NF-e), financeiro (contas a receber/pagar) e estoque. O agente @flux usa dados do Omie junto com Stripe para ter uma visão financeira completa.

## Configuração

### 1. Obter Suas Credenciais de API

1. Acesse [omie.com.br](https://omie.com.br)
2. Vá em **Settings > Integrations > API**
3. Copie sua **App Key** e **App Secret**

### 2. Configurar .env

```env
OMIE_APP_KEY=your_app_key_here
OMIE_APP_SECRET=your_app_secret_here
```

### 3. Testar a Conexão

```bash
make fin-pulse
```

Isso executa o financial pulse diário, que consulta tanto Stripe quanto Omie. Se as credenciais do Omie forem válidas, você verá dados de contas a pagar/receber no relatório.

## Comandos Disponíveis

A skill `int-omie` fornece estas operações através de um cliente Python:

| Categoria | Comandos |
|---|---|
| **Clientes** | `clientes_listar`, `clientes_buscar` (por CNPJ/CPF ou código), `clientes_detalhar` |
| **Produtos** | `produtos_listar`, `produtos_detalhar` |
| **Pedidos de Venda** | `pedidos_listar`, `pedidos_detalhar`, `pedidos_status` |
| **Financeiro** | `contas_receber`, `contas_pagar`, `resumo_financeiro` |
| **Notas Fiscais (NF-e)** | `nfe_listar`, `nfe_detalhar` |
| **Estoque** | `estoque_posicao`, `estoque_produto` |

Todos os comandos suportam paginação com os argumentos `[pagina] [por_pagina]`.

## Suporte a Webhooks

O Omie pode enviar eventos em tempo real via webhooks. Os eventos suportados incluem criação/atualização de pedido, emissão/cancelamento de nota fiscal, pagamento recebido/enviado e criação/atualização de cliente.

## Skills Que Usam o Omie

| Skill | O que faz |
|---|---|
| `int-omie` | Consultas diretas à API do Omie — clientes, pedidos, notas fiscais, financeiro, estoque |
| `fin-daily-pulse` | Snapshot diário combinando receita do Stripe + despesas do Omie |
| `fin-monthly-close-kickoff` | Fechamento de mês com DRE, conciliações, action items |
| `fin-financial-statements` | Demonstrações financeiras completas com análise de variância |

## Rotinas Automatizadas

| Rotina | Agendamento | Comando make |
|---|---|---|
| Financial Pulse | 19:00 BRT diário | `make fin-pulse` |
| Financial Weekly | Sexta 07:30 BRT | `make fin-weekly` |
| Monthly Close Kickoff | Dia 1 do mês | `make fin-close` |
