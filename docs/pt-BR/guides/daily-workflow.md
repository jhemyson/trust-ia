# Fluxo de Trabalho Diário

Um guia prático para conduzir seu dia de negócios com o Dvelo IA — do briefing matinal ao fechamento do dia.

## Manhã (7:00 - 8:00)

### 1. Briefing de Bom Dia

```
bom dia
```

Clawdia gera seu briefing diário:

- Eventos do calendário de hoje
- E-mails não lidos (priorizados)
- Tarefas abertas no Todoist
- Itens inacabados de ontem
- Snapshot de métricas-chave

### 2. Triagem de E-mails

```
fazer triagem da minha caixa de entrada
```

Clawdia lê e-mails não lidos, classifica por urgência e propõe ações:

- **Responder agora** — itens urgentes precisando de resposta imediata
- **Agendar** — itens que precisam de resposta, mas não imediatamente
- **Arquivar** — e-mails informativos, sem ação necessária
- **Criar tarefa** — e-mails que representam trabalho a ser feito

### 3. Revisão de Tarefas

```
revisar todoist
```

Clawdia organiza suas tarefas: itens sem categoria são ordenados, prioridades são definidas e você recebe uma lista clara do que atacar hoje.

## Durante o Dia (9:00 - 17:00)

### Atualizações de Projetos

```
/atlas verificar linear
/atlas verificar github
```

Atlas mostra progresso da sprint, issues em review, bloqueios, PRs abertos e qualquer coisa que precise da sua atenção.

### Monitoramento da Comunidade

```
/pulse pulso da comunidade
```

Pulse analisa atividade no Discord e WhatsApp: tópicos em alta, perguntas sem resposta, mudanças de sentimento e destaques de contribuidores.

### Criação de Conteúdo

```
/pixel escrever um post sobre [tópico]
```

Pixel elabora conteúdo específico para cada plataforma seguindo sua voz de marca. Suporta LinkedIn, Twitter/X, Threads e Bluesky.

### Reuniões

Fathom sincroniza automaticamente a cada 30 minutos. Após qualquer reunião:

```
sincronizar reuniões
```

Obtenha transcrições, resumos e itens de ação das suas últimas chamadas.

### Perguntas Ad-hoc

Apenas pergunte naturalmente:

- "Como está a tendência do MRR?" (Flux responde)
- "Algum bloqueio na EVO-589?" (Atlas verifica o Linear)
- "Qual o sentimento da comunidade hoje?" (Pulse analisa)
- "Rascunhar uma resposta àquele e-mail do Marcelo" (Clawdia ajuda)

## Noite (18:00 - 21:00)

### Analytics de Redes Sociais (18:00)

```
analytics de redes sociais
```

Pixel gera um relatório multiplataforma: engajamento e crescimento no YouTube, Instagram e LinkedIn.

### Relatório de Licensing (18:30)

```
licensing diário
```

Atlas reporta sobre telemetria open source: instâncias ativas, distribuição geográfica, adoção de versões.

### Pulso Financeiro (19:00)

```
pulso financeiro
```

Flux consulta Stripe e Omie para produzir um snapshot de saúde financeira: MRR, cobranças, churn, recebíveis, pagáveis.

### Pulso da Comunidade (20:00)

```
pulso da comunidade
```

Pulse gera o relatório diário completo da comunidade com análise de Discord e WhatsApp.

### Fim do Dia (21:00)

```
fim do dia
```

Clawdia faz o fechamento: resume o que foi realizado, registra decisões, anota itens pendentes e prepara contexto para amanhã.

### Dashboard (21:30)

```
dashboard
```

Clawdia consolida todas as saídas do dia em um dashboard 360 unificado.

## Cadência Semanal

| Dia | Rotina | Agente |
|---|---|---|
| Segunda | Revisão do Linear, Revisão do GitHub | Atlas |
| Quarta | Revisão do Linear, Revisão do GitHub | Atlas |
| Sexta | Financeiro semanal | Flux |
| Sexta | Licensing semanal | Atlas |
| Sexta | Revisão semanal | Clawdia |
| Sexta | Analytics semanal de redes sociais | Pixel |
| Sexta | Digest de estratégia | Sage |
| Domingo | Check-in de saúde | Kai |

### Mergulhos Profundos de Sexta

Sexta é o dia de síntese semanal:

```
revisão semanal
```

Clawdia gera um review-da-semana abrangente. Complemente com:

```
digest de estratégia
```

Sage consolida tudo em insights estratégicos e recomendações.

## Fechamento Mensal (dia 1 de cada mês)

```
fechamento mensal
```

Flux dá o pontapé inicial no processo de fechamento mensal:

- P&L simplificado
- Reconciliações pendentes
- Resumo de recebíveis e pagáveis
- Itens de ação para o time financeiro

Também executa:

- Relatório mensal da comunidade (Pulse)
- Relatório mensal de licensing (Atlas)
- Analytics mensal de redes sociais (Pixel)

## Automação

Todas essas rotinas podem rodar automaticamente via scheduler:

```bash
make scheduler
```

Veja [Criando Rotinas](creating-routines.md) para detalhes sobre agendamento e customização.
