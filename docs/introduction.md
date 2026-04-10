# O que é a Dvelo IA

> **Nota:** Dvelo IA é um workspace interno da Dvelo construído sobre o [Claude Code](https://docs.anthropic.com/en/docs/claude-code) da Anthropic. "Claude" e "Claude Code" são marcas registradas da Anthropic, PBC. Este projeto integra com o Claude Code como ferramenta de terceiros e requer que os usuários forneçam sua própria instalação e credenciais.

## O Problema

Tocar um negócio significa gerenciar dezenas de ferramentas, dashboards e canais de comunicação todos os dias. E-mail, calendário, gestão de projetos, financeiro, moderação de comunidade, redes sociais — cada um exige atenção, e nenhum conversa entre si.

A maioria dos "assistentes de IA" são chatbots. Você faz uma pergunta, recebe uma resposta, e volta a copiar dados manualmente entre ferramentas. Isso não escala.

## O que é a Dvelo IA

Dvelo IA é um workspace multi-agente compatível com [Claude Code](https://docs.anthropic.com/en/docs/claude-code) e outras ferramentas de LLM. Ela transforma uma única instalação do Claude Code em um time de agentes especializados que executam trabalho operacional real — não apenas respondem perguntas.

Cada agente é dono de um domínio (financeiro, projetos, comunidade, redes sociais, estratégia, vendas, cursos, bem-estar pessoal) e tem as skills, memória e integrações necessárias para operar de forma independente. Um scheduler roda rotinas em cadência diária, semanal e mensal, produzindo entregas reais: relatórios HTML, caixas de entrada triadas, notas de reunião sincronizadas, snapshots financeiros e health checks da comunidade.

**Isto não é um chatbot.** É uma camada operacional para o seu negócio.

## Para Quem É

- **Founders solo** que precisam tocar operações sem montar um time de ops
- **CEOs de empresas pequenas** gerenciando múltiplos produtos e comunidades
- **Times pequenos** que querem relatórios e coordenação automatizados
- **Desenvolvedores** que já usam Claude Code e querem estendê-lo

## Como É Diferente

| Chatbot | Dvelo IA |
|---------|----------|
| Você pergunta, ele responde | Agentes rodam rotinas em horário fixo |
| Esquece entre sessões | Memória persistente entre sessões |
| Uma única thread de conversa | 16 agentes com domínios isolados |
| Sem integrações | 18+ integrações (Google, GitHub, Stripe, Discord, etc.) |
| Saída em texto | Relatórios HTML, dashboards, dados estruturados |
| Manual toda vez | Workflows automatizados diários/semanais/mensais |

## Conceitos-Chave

### Agentes

16 agentes especializados, cada um com system prompt, slash command, memória persistente e skills específicas do domínio:

| Agente | Domínio | Comando |
|--------|---------|---------|
| Clawdia | Operações — agenda, e-mails, tarefas, decisões | `/clawdia` |
| Flux | Financeiro — Stripe, ERP, fluxo de caixa, relatórios | `/flux` |
| Atlas | Projetos — Linear, GitHub, sprints | `/atlas` |
| Pulse | Comunidade — Discord, WhatsApp, sentimento | `/pulse` |
| Pixel | Redes sociais — conteúdo, calendário, analytics | `/pixel` |
| Sage | Estratégia — OKRs, roadmap, priorização | `/sage` |
| Nex | Vendas — pipeline, propostas, qualificação | `/nex` |
| Mentor | Cursos — trilhas de aprendizado, módulos | `/mentor` |
| Kai | Pessoal — saúde, hábitos, rotina | `/kai` |
| Oracle | Conhecimento — docs do workspace, how-to, config | `/oracle` |
| Mako | Marketing — campanhas, SEO, marca, conteúdo | `/mako` |
| Aria | RH / People — recrutamento, onboarding, performance | `/aria` |
| Zara | Customer Success — triagem, escalação, health | `/zara` |
| Lex | Jurídico — contratos, compliance, NDA, risco | `/lex` |
| Nova | Produto — specs, roadmaps, métricas, pesquisa | `/nova` |
| Dex | Dados / BI — análise, SQL, dashboards | `/dex` |

### Skills

~130 capacidades reutilizáveis organizadas por prefixo (`fin-`, `social-`, `int-`, `prod-`, `hr-`, `legal-`, `ops-`, `cs-`, `data-`, `pm-`, `mkt-`, etc.). Skills são arquivos markdown que ensinam agentes a executar tarefas específicas — sem plugins, sem código.

### Rotinas

Workflows automatizados (ADWs) que rodam em cadência via um scheduler Python. Briefings matinais, triagem de e-mails, snapshots financeiros, monitoramento de comunidade, consolidação de fim de dia. Cada rotina registra métricas de execução (tokens, custo, duração) em formato JSONL.

### Dashboard

Uma UI web (React + Flask) para gerenciar tudo: visualizar relatórios, iniciar/parar serviços, navegar por agentes e skills, gerenciar usuários e permissões, e interagir com o Claude Code através de um terminal embutido.

![Web Dashboard](imgs/doc-overview.png)

### Base de Conhecimento

Busca semântica opcional via [MemPalace](https://github.com/milla-jovovich/mempalace). Indexe código do projeto, documentação e conhecimento para busca em linguagem natural — tudo roda localmente com ChromaDB. Habilite com um clique no Dashboard.

### Memória

Persistência em duas camadas. `CLAUDE.md` mantém a memória operacional (quem você é, projetos ativos, pessoas-chave). O diretório `memory/` armazena contexto mais profundo (perfis de pessoas, glossário, histórico de projetos). Ambos sobrevivem entre sessões.

## Sobre

Dvelo IA é o workspace multi-agente interno da [Dvelo](https://dvelo.com.br), construído sobre o Claude Code da Anthropic. A arquitetura é markdown-first — sem sistemas de plugins complexos, apenas arquivos que o Claude Code lê. Foi desenhado para ser adaptado: adicione seus próprios agentes, skills, rotinas e integrações.
