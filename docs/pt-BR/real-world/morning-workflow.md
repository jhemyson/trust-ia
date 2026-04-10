# Uma Manhã com o Dvelo IA

Como é, na prática, começar o dia com o Dvelo IA rodando? Aqui vai um passo a passo de uma manhã típica, de acordar a estar totalmente produtivo.

## 7h00 — "Bom dia"

Você abre o Claude Code no terminal e digita duas palavras: "bom dia."

A Clawdia, agente de operações, assume o controle. Nos bastidores, o scheduler já rodou o review do Todoist às 6h50, então os dados de tarefas estão atualizados. Agora a Clawdia reúne:

- **Calendário** — reuniões do dia, notas de preparação para a primeira
- **E-mail** — quantidade de não lidos, qualquer coisa marcada como urgente durante a noite
- **Tarefas** — principais prioridades para hoje, itens em atraso
- **Log de ontem** — o que você disse que faria, o que de fato aconteceu

O resultado é um briefing matinal estruturado. Não um bloco de texto — uma lista priorizada do que importa hoje.

**Exemplo de saída:**

> 3 reuniões hoje (primeira às 10h00 — grooming com Danilo, prep: revisar EVO-589).
> 7 e-mails não lidos — 2 urgentes (alerta de falha no webhook do Stripe, contrato de parceiro da Thais).
> Top tarefas: revisar PR #412, responder à proposta da HostGator, preparar timeline do Summit.
> Ontem: 4/6 tarefas planejadas concluídas. Carregadas: rascunho de post no LinkedIn, outline da Academy.

## 7h15 — Email Triage

A rotina de triagem de e-mail é acionada automaticamente (ou você dispara com `make triage`). A Clawdia lê sua caixa do Gmail e classifica cada mensagem:

- **Urgente / Requer ação** — sinalizada com resposta sugerida
- **FYI / Baixa prioridade** — resumida em uma linha
- **Spam / Marketing** — marcado para arquivar

Para e-mails urgentes, a Clawdia rascunha uma resposta. Você revisa, ajusta se necessário e confirma com "YES, SEND" — ou salva como rascunho para refinar depois.

A triagem não apenas lista e-mails. Ela conecta cada um ao contexto: "Este e-mail da Samara se refere à fatura que você discutiu na reunião do Fathom ontem." Isso é memória persistente em ação.

## 7h30 — Meeting Sync

A cada 30 minutos ao longo do dia, a rotina de sync de reuniões verifica o Fathom por novas gravações. Se você teve calls ontem à noite ou no início da manhã, as transcrições já estão processadas.

Para cada reunião você recebe:
- Um resumo conciso (não a transcrição completa)
- Itens de ação extraídos e atribuídos às pessoas
- Tarefas criadas no Todoist com prioridade e categoria apropriadas
- Notas da reunião salvas no workspace

Chega de assistir gravações para lembrar do que foi decidido. Chega de "acho que combinamos que..." em e-mails de follow-up.

## 8h00 — Checagem de Projetos

Você pergunta: "Qual o status da nossa sprint?" O Atlas, agente de projetos, verifica Linear e GitHub:

- **Linear** — progresso da sprint atual, issues em revisão, bloqueios, quem está designado para o quê
- **GitHub** — PRs abertos aguardando revisão, issues da comunidade que precisam de triagem, status de CI

O Atlas conhece seu time. Quando diz "Guilherme tem 3 PRs aguardando revisão", está puxando da memória de pessoas, não só de dados da API. Ele sabe que o Guilherme é do backend, então esses PRs provavelmente são mudanças no core da Evolution API.

## 8h30 — Pronto para Trabalhar

Em menos de 90 minutos, sem abrir um único dashboard ou rolar manualmente por qualquer caixa de entrada, você sabe:

1. O que está na sua agenda e o que precisa preparar
2. Quais e-mails precisam de resposta (e já têm rascunhos prontos)
3. O que aconteceu nas reuniões de ontem e quais follow-ups estão pendentes
4. Como está sua sprint e o que está bloqueado
5. Sua lista priorizada de tarefas do dia

Você escolhe a primeira tarefa e começa a trabalhar. Quando alguém perguntar sobre uma issue da comunidade às 14h, a Pulse já tem o contexto. Quando surgirem perguntas financeiras às 16h, o Flux tem os números de hoje. Quando você encerrar às 21h, a rotina de fim de dia loga tudo automaticamente.

## O Que Torna Isso Diferente

Isso não é "pedir ajuda para a IA." As rotinas rodaram antes mesmo de você abrir o laptop. A memória persistiu desde ontem. Os agentes já conhecem seu time, seus projetos, suas preferências.

Você não configurou um workflow. Você disse "bom dia" e recebeu um briefing que leva em conta sua agenda, seus e-mails, suas tarefas, suas reuniões e suas prioridades — cruzados com memória persistente sobre sua empresa, seu time e seus projetos.

Essa é a diferença entre um chatbot e uma camada operacional.
