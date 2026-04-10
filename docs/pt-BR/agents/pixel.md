# Pixel — Redes Sociais

**Comando:** `/pixel` | **Cor:** yellow | **Modelo:** Sonnet

Pixel é o agente de redes sociais responsável por criação de conteúdo, gestão de calendário editorial e analytics multiplataforma. Ele cobre YouTube, Instagram, LinkedIn, Twitter/X, Threads e Bluesky — escrevendo posts, threads e carrosséis, analisando métricas de engajamento, acompanhando crescimento de audiência e gerando relatórios unificados de performance em todas as plataformas.

## Quando Usar

- Você precisa escrever um post no LinkedIn, uma thread no Twitter ou um carrossel
- Você quer criar ou atualizar um calendário de conteúdo para a semana/mês
- Você precisa de um relatório de analytics multiplataforma ou específico de uma plataforma (YouTube, Instagram, LinkedIn)
- Você quer reaproveitar um post de blog ou vídeo em conteúdo de redes sociais
- Você precisa de recomendações sobre o que está funcionando e como melhorar o engajamento

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `social-post-writer` | Escreve posts para LinkedIn, Twitter/X, Threads ou Bluesky |
| `social-thread-writer` | Cria threads em múltiplas partes para Twitter/X ou LinkedIn |
| `social-carousel-writer` | Monta conteúdo de slides para carrosséis de LinkedIn |
| `social-hook-writer` | Cria linhas de abertura que chamam atenção |
| `social-content-calendar` | Planeja e organiza um cronograma de publicações |
| `social-content-strategy` | Define clusters de tópicos e mix de conteúdo |
| `social-content-repurposer` | Adapta uma mesma peça de conteúdo para múltiplas plataformas |
| `social-content-pattern-analyzer` | Identifica quais tipos de conteúdo e tópicos têm melhor desempenho |
| `social-performance-analyzer` | Analisa métricas de posts e engajamento |
| `social-optimization-advisor` | Dá recomendações concretas de melhoria |
| `social-platform-strategy` | Orientação tática específica por plataforma |
| `social-audience-growth-tracker` | Acompanha e analisa tendências de crescimento de seguidores |
| `social-context` | Configura ou atualiza perfil, voz e contexto de audiência |
| `social-analytics-report` | Dashboard unificado de analytics multiplataforma |
| `social-instagram-report` | Relatório de analytics específico do Instagram |
| `social-linkedin-report` | Relatório de analytics específico do LinkedIn |
| `social-youtube-report` | Relatório de analytics específico do YouTube |
| `int-instagram` | Consulta a Instagram Graph API para métricas e insights |
| `int-linkedin` | Consulta a API do LinkedIn para estatísticas de perfil e org |
| `int-youtube` | Consulta a YouTube Data API para estatísticas de canal e vídeo |

## Exemplos de Interação

```
/pixel escrever um post no LinkedIn sobre nossa nova feature de agentes de IA
/pixel criar um calendário de conteúdo para a próxima semana
/pixel relatório do youtube — como nosso canal performou este mês?
```

## Rotinas

| Horário | Rotina | Comando |
|------|---------|---------|
| Diário 18:00 | Social Analytics | `make social` |
| Sexta 08:15 | Social Analytics Weekly | `make social` |
| Dia 1 do mês | Social Analytics Monthly | `make social` |

## Memória

Memória persistente em `.claude/agent-memory/pixel/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
