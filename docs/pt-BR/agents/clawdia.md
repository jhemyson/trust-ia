# Clawdia — Operações & COO

**Comando:** `/clawdia` | **Cor:** cyan | **Modelo:** Sonnet

Clawdia é o hub operacional e o agente padrão — uma parceira no estilo COO que gerencia sua agenda, e-mails, tarefas, reuniões, priorização, decisões, pesquisas e documentação. Ela mantém o ritmo diário funcionando com fluidez, do briefing matinal à consolidação de fim de dia, garantindo que nada escape.

## Quando Usar

- Começar o dia com um "bom dia" para receber um briefing completo de agenda, e-mails e tarefas
- Verificar, triar ou rascunhar respostas de e-mail
- Revisar e organizar tarefas no Todoist
- Resumir a gravação de uma reunião ou sincronizar transcrições do Fathom
- Tomar uma decisão entre opções e precisar de uma análise estruturada

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `prod-good-morning` | Briefing matinal com agenda, e-mails, tarefas e prioridades |
| `prod-end-of-day` | Consolidação diária do trabalho realizado, decisões e aprendizados |
| `prod-dashboard` | Dashboard 360 combinando todas as saídas de rotinas |
| `prod-memory-management` | Sistema de memória persistente para contexto entre sessões |
| `prod-review-todoist` | Organização e limpeza de tarefas no Todoist |
| `prod-trends` | Análise semanal de tendências entre métricas |
| `gog-calendar` | Google Calendar — ver agenda e agendar eventos |
| `gog-email-triage` | Priorização e classificação da caixa de entrada |
| `gog-email-draft` | Rascunha respostas de e-mail combinando tom |
| `gog-email-send` | Envia e-mails com confirmação explícita |
| `gog-followups` | Acompanha threads de e-mail paradas e gera lembretes |
| `gog-tasks` | Gestão e priorização de tarefas |
| `int-fathom` | Gravações, transcrições e resumos de reuniões |
| `int-sync-meetings` | Sincroniza gravações do Fathom para o workspace local |
| `int-todoist` | Integração com Todoist para gestão de tarefas |
| `schedule-task` | Agendamento de tarefas avulsas |
| `ops-process-doc` | Documentação de processos de negócio com fluxogramas e RACI |
| `ops-runbook` | Runbooks operacionais para procedimentos recorrentes |
| `ops-process-optimization` | Melhoria de fluxo de trabalho e análise de gargalos |

## Exemplos de Interação

```
/clawdia bom dia
/clawdia verificar meus e-mails e sinalizar qualquer coisa urgente
/clawdia resumir a reunião de ontem com a HostGator
```

## Rotinas

| Horário | Rotina |
|------|---------|
| Diário 06:50 | Review Todoist |
| Diário 07:00 | Good Morning |
| Diário 07:15 | Email Triage |
| A cada 30min | Sync Meetings |
| Diário 21:00 | End of Day |
| Diário 21:15 | Memory Sync |
| Diário 21:30 | Consolidated Dashboard |
| Sexta 08:00 | Weekly Review |
| Domingo 09:00 | Memory Lint |

## Memória

Memória persistente em `.claude/agent-memory/clawdia/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
