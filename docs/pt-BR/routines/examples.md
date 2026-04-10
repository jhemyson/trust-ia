# Exemplos de Rotinas

Passo a passo de duas rotinas reais mostrando como todas as peças se encaixam.

## Exemplo 1: Community Pulse

**O que faz**: Lê mensagens do Discord e WhatsApp das últimas 24 horas, analisa atividade, sentimento e dúvidas de suporte, e então gera um relatório HTML.

**Agent**: Pulse (`pulse-community`)
**Skill**: `pulse-daily`
**Agendamento**: Diário às 20:00

### O script

`ADWs/routines/examples/community_daily.py`:

```python
#!/usr/bin/env python3
"""ADW: Community Daily Pulse -- Relatório diário da comunidade via Pulse"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(
    os.path.abspath(__file__)))))
from runner import run_skill, banner, summary

def main():
    banner("Community Pulse", "Discord - Atividade - Sentimento - Suporte | @pulse")
    results = []
    results.append(run_skill(
        "pulse-daily",
        log_name="community-daily",
        timeout=600,
        agent="pulse-community"
    ))
    summary(results, "Community Daily Pulse")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nCancelado.")
```

### Como o fluxo funciona

1. O **Runner** chama `claude --print --agent pulse-community` com um prompt para executar `/pulse-daily`
2. O **Claude** carrega o system prompt do agent Pulse
3. O **Pulse** lê as instruções do SKILL.md de `pulse-daily`
4. A skill diz ao Pulse para:
   - Buscar mensagens do Discord via Discord API
   - Buscar mensagens do WhatsApp via Evolution API
   - Analisar atividade, sentimento, principais tópicos, dúvidas de suporte
   - Ler o template HTML de `.claude/templates/html/`
   - Preencher o template com os dados coletados
   - Salvar em `workspace/community/reports/daily/`
   - Enviar uma notificação no Telegram com o resumo
5. O **Runner** registra o resultado e atualiza métricas

### A entrada de agendamento

Em `config/routines.yaml`:

```yaml
daily:
  - name: "Community Pulse"
    script: community_daily.py
    time: "20:00"
    enabled: true
```

### Saída

Um relatório HTML salvo em:
```
workspace/community/reports/daily/[C] 2026-04-08-community-pulse.html
```

Mais uma mensagem no Telegram com um resumo breve.

---

## Exemplo 2: Financial Pulse

**O que faz**: Consulta o Stripe para MRR, cobranças, churn e falhas. Consulta o Omie para contas a pagar, a receber e notas fiscais. Gera um snapshot financeiro em HTML.

**Agent**: Flux (`flux-finance`)
**Skill**: `fin-daily-pulse`
**Agendamento**: Diário às 19:00

### O script

`ADWs/routines/examples/financial_pulse.py`:

```python
#!/usr/bin/env python3
"""ADW: Financial Pulse -- Snapshot financeiro diário via Flux"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(
    os.path.abspath(__file__)))))
from runner import run_skill, banner, summary

def main():
    banner("Financial Pulse", "Stripe - Omie - MRR - Churn | @flux")
    results = []
    results.append(run_skill(
        "fin-daily-pulse",
        log_name="financial-pulse",
        timeout=600,
        agent="flux-finance"
    ))
    summary(results, "Financial Pulse")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nCancelado.")
```

### O que a skill faz (passo a passo)

O SKILL.md de `fin-daily-pulse` instrui o Flux a:

1. **Coletar dados do Stripe** -- MRR de assinaturas ativas, cobranças de hoje (bem-sucedidas vs falhas), taxa de churn em 30 dias, reembolsos em 7 dias, novos clientes
2. **Coletar dados do Omie** -- recebíveis em atraso, contas a pagar nos próximos 7 dias, notas fiscais pendentes
3. **Consolidar transações** -- todas as movimentações financeiras do dia
4. **Classificar saúde** -- verde (saudável), amarelo (alerta) ou vermelho (risco) com base em taxa de churn, valores em atraso e tendência do MRR
5. **Gerar alertas** -- falhas de pagamento, contas em atraso, notas fiscais faltantes, anomalias
6. **Preencher template HTML** -- lê `.claude/templates/html/custom/financial-pulse.html` e substitui os placeholders
7. **Salvar** em `workspace/finance/reports/daily/[C] YYYY-MM-DD-financial-pulse.html`
8. **Notificar via Telegram** -- envia um resumo curto com MRR e contagem de alertas

---

## Adaptando um Exemplo para o Seu Caso de Uso

Para criar uma rotina parecida com estas:

### 1. Identifique os componentes

| Componente | Sua versão |
|-----------|-------------|
| **Agent** | Qual agent deve rodar isso? (ou crie um novo) |
| **Skill** | Existe uma skill ou você precisa criar uma? |
| **Fonte de dados** | Qual API ou integração fornece os dados? |
| **Saída** | Relatório HTML? Arquivo markdown? Notificação no Telegram? |

### 2. Crie ou reutilize uma skill

Se uma skill existente cobre seu caso de uso, reutilize-a. Caso contrário, crie um novo SKILL.md em `.claude/skills/my-skill/SKILL.md` com instruções passo a passo.

### 3. Crie o script da rotina

Copie um dos exemplos acima e troque:
- O nome da skill em `run_skill()`
- O nome do agent
- O log name
- O texto do banner

### 4. Registre o agendamento

Adicione uma entrada em `config/routines.yaml` e, opcionalmente, um target no Makefile:

```makefile
my-routine:         ## Descrição da minha rotina (@agent)
	$(PYTHON) $(ADW_DIR)/examples/my_routine.py
```

### 5. Teste manualmente

```bash
make my-routine
# ou
python3 ADWs/routines/examples/my_routine.py
```

Verifique com `make logs` e `make metrics` se rodou corretamente.

### Usando a skill create-routine

Em vez de fazer isso manualmente, rode `/create-routine` no Claude Code. Ele gera o script, o target do Makefile e a entrada de agendamento para você.
