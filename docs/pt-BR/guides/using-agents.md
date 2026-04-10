# Usando Agentes

O Dvelo IA vem com 16 agentes especializados, cada um responsável por um domínio específico. Você não precisa memorizar comandos — basta descrever o que precisa e o Claude roteia para o agente certo.

## Começando

1. Abra o Claude Code no diretório do workspace
2. Comece a conversar — agentes ativam automaticamente com base no contexto

## Exemplos Rápidos

### Briefing Matinal

Basta dizer:

```
bom dia
```

Clawdia verifica seu calendário, e-mails e tarefas, e então entrega um briefing priorizado para o dia.

### Pulso Financeiro

```
/flux pulso financeiro
```

Flux consulta Stripe e Omie, então gera um relatório HTML com MRR, cobranças, churn, recebíveis e pagáveis.

### Revisão do GitHub

```
/atlas verificar github
```

Atlas revisa PRs abertos, issues da comunidade, stars/forks e releases recentes em todos os repositórios Evolution.

### Pulso da Comunidade

```
/pulse pulso da comunidade
```

Pulse lê mensagens do Discord e WhatsApp das últimas 24 horas, analisa sentimento, identifica tópicos principais e sinaliza perguntas de suporte sem resposta.

### Conteúdo para Redes Sociais

```
/pixel escrever um post sobre nossa nova release
```

Pixel elabora posts específicos por plataforma (LinkedIn, Twitter/X, Threads) seguindo sua voz de marca, pilares de conteúdo e contexto de audiência.

### Strategy Digest

```
/sage digest de estratégia
```

Sage consolida dados financeiros, de produto, comunidade e mercado em um resumo estratégico semanal com insights e ações recomendadas.

## Como Funciona o Roteamento de Agentes

Você não precisa usar slash commands. O Claude lê sua intenção e escolhe o agente certo:

| Você diz... | Agente ativado |
|---|---|
| "verificar minha caixa de entrada" | Clawdia |
| "como está o MRR este mês?" | Flux |
| "algum PR aberto?" | Atlas |
| "sobre o que a comunidade está falando?" | Pulse |
| "rascunhar um post no LinkedIn" | Pixel |
| "revisar nossos OKRs" | Sage |
| "agendar uma reunião" | Clawdia |
| "quem são nossos concorrentes?" | Sage |
| "verificar meus dados de saúde" | Kai |
| "criar um módulo de curso" | Mentor |

## Todos os 16 Agentes

| Agente | Comando | Domínio |
|---|---|---|
| **Clawdia** | `/clawdia` | Hub — calendário, e-mails, tarefas, decisões |
| **Flux** | `/flux` | Finanças — fluxo de caixa, Stripe, Omie |
| **Atlas** | `/atlas` | Projetos — GitHub, Linear, milestones |
| **Pulse** | `/pulse` | Comunidade — Discord, WhatsApp, sentimento |
| **Pixel** | `/pixel` | Redes sociais — conteúdo, analytics |
| **Sage** | `/sage` | Estratégia — OKRs, roadmap, concorrência |
| **Kai** | `/kai` | Pessoal — saúde, hábitos, rotina |
| **Nex** | `/nex` | Vendas — pipeline, propostas |
| **Mentor** | `/mentor` | Cursos — Evo Academy, módulos |
| **Oracle** | `/oracle` | Conhecimento — docs do workspace, how-to, config |
| **Mako** | `/mako` | Marketing — campanhas, SEO, marca |
| **Aria** | `/aria` | HR / Pessoas — recrutamento, onboarding, performance |
| **Zara** | `/zara` | Customer Success — triagem, escalação, saúde |
| **Lex** | `/lex` | Legal — contratos, compliance, NDA, risco |
| **Nova** | `/nova` | Produto — specs, roadmaps, métricas |
| **Dex** | `/dex` | Dados / BI — análise, SQL, dashboards |

## Dicas

- **Agentes compartilham memória.** O contexto de uma sessão fica disponível na próxima via o diretório `memory/`. Se você contou a Clawdia sobre um prazo, Sage pode referenciá-lo ao gerar estratégia.
- **Combine agentes naturalmente.** Diga "verifique o github e depois escreva um post sobre a última release" — Atlas revisa os repos, depois Pixel elabora o post.
- **Agentes respeitam suas preferências.** Todas as respostas são em pt-BR, usam o fuso horário de Brasília e seguem seu tom profissional.
- **Verifique as definições de agentes** em `.claude/agents/` para ver exatamente o que cada agente pode fazer.
