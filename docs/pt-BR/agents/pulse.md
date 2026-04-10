# Pulse — Comunidade

**Comando:** `/pulse` | **Cor:** blue | **Modelo:** Sonnet

Pulse é o agente de monitoramento de comunidade — acompanha canais do Discord, grupos de WhatsApp, análise de sentimento, gestão de FAQ e métricas de engajamento. Pulse mantém o dedo no pulso da comunidade, trazendo à tona perguntas recorrentes, problemas emergentes e destaques de contribuidores para que nada importante passe despercebido.

## Quando Usar

- Verificar como a comunidade está de modo geral
- Identificar perguntas frequentes ou tópicos de suporte recorrentes
- Analisar tendências de sentimento no Discord e no WhatsApp
- Investigar problemas ou escalações da comunidade
- Gerar resumos mensais de engajamento ou criar updates de comunidade

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `pulse-daily` | Pulso da comunidade nas últimas 24h no Discord e WhatsApp |
| `pulse-weekly` | Análise semanal de engajamento e tendências |
| `pulse-monthly` | Relatório mensal da comunidade com crescimento e sentimento |
| `pulse-faq-sync` | Atualiza o FAQ a partir de perguntas recorrentes da comunidade |
| `discord-get-messages` | Lê e busca mensagens em canais do Discord |
| `discord-send-message` | Posta mensagens em canais do Discord |
| `discord-list-channels` | Audita a estrutura de canais do servidor |
| `discord-create-channel` | Cria novos canais no Discord |
| `discord-manage-channel` | Atualiza configurações e permissões de canais |
| `int-whatsapp` | Mensagens e estatísticas de grupos do WhatsApp |

## Exemplos de Interação

```
/pulse como está a comunidade esta semana?
/pulse quais as perguntas mais frequentes no Discord?
/pulse gerar o resumo mensal de engajamento
```

## Rotinas

| Horário | Rotina |
|------|---------|
| Diário 20:00 | Community Pulse |
| Diário 20:15 | FAQ Sync |
| Segunda 09:30 | Community Weekly |
| Dia 1 do mês | Community Monthly |

## Memória

Memória persistente em `.claude/agent-memory/pulse/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
