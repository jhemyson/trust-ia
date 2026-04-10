# Guia do CLAUDE.md

## O Que É

O `CLAUDE.md` é um arquivo de contexto que o Claude Code lê automaticamente no início de cada sessão. É o mecanismo principal para dar ao Claude conhecimento persistente sobre você, sua empresa, seus projetos e suas preferências.

No Dvelo IA, o `CLAUDE.md` é gerado pelo assistente de setup (`make setup`). O `setup.py` gera o CLAUDE.md inline — sem necessidade de arquivo de template. Ele atua como a camada de "memória de trabalho" — o hot cache que todo agente lê antes de fazer qualquer coisa.

## O Que Vai Nele

O arquivo gerado inclui estas seções:

### Identidade

Quem você é, sua empresa, seu cargo, seu fuso horário, seus endereços de e-mail.

```markdown
## Quem Sou Eu
**Nome:** Davidson Gomes
**Empresa:** Evolution API LTDA
**Fuso horário:** Brasília (BRT, UTC-3)
```

### Estrutura de Pastas

Onde as coisas ficam no workspace. Os agentes usam isso para saber de onde ler e onde escrever.

### Projetos Ativos

Projetos atuais com status. Os agentes consultam isso para entender o que está em andamento.

### Agentes

A tabela completa de agentes — nomes, comandos, domínios. Isso diz ao Claude para qual agente encaminhar cada solicitação.

### Rotinas

Cronograma de todas as rotinas automatizadas com horários e agentes responsáveis.

### Skills

Índice de skills organizado por prefixo. Os agentes usam isso para encontrar a skill certa para cada tarefa.

### Integrações

Serviços conectados (Google Calendar, Gmail, GitHub, Stripe etc.) e o que cada um faz.

### Memória (Hot Cache)

Pessoas, termos e preferências importantes que os agentes precisam com frequência. Isso evita buscar a mesma informação a cada sessão.

### Regras de Comportamento

O que o Claude deve e não deve fazer — preferências de idioma, convenções de arquivos, limites de permissão.

## Como os Agentes Usam

Todo agente lê o `CLAUDE.md` no início da sessão. Isso dá a eles:

1. **Contexto** — quem você é, no que está trabalhando, quem é seu time
2. **Roteamento** — qual agente cuida de qual domínio
3. **Convenções** — nomenclatura de arquivos, idioma, preferências de tom
4. **Consciência de integrações** — quais ferramentas estão conectadas e disponíveis

Quando você digita `/flux` para invocar o agente de finanças, o Flux já sabe o nome da sua empresa, seu setup no Stripe, seu sistema ERP e suas convenções financeiras — porque ele leu o `CLAUDE.md`.

## O Sistema de Memória em Dois Níveis

O `CLAUDE.md` é o nível um — rápido, sempre carregado, limitado em tamanho.

O diretório `memory/` é o nível dois — mais profundo, carregado sob demanda:

```
memory/
  people/        — perfis detalhados dos membros do time
  glossary.md    — termos internos e siglas
  projects/      — histórico e decisões de projetos
  trends/        — snapshots semanais de tendências
```

Os agentes carregam do `memory/` quando precisam de detalhes além do que está no hot cache. Por exemplo, o `CLAUDE.md` pode dizer "Guilherme — Dev backend (Brius)" enquanto o `memory/people/guilherme.md` tem o perfil completo dele, preferências de comunicação e trabalhos recentes.

## Boas Práticas

**Mantenha conciso.** O `CLAUDE.md` é carregado a cada sessão. Se for muito longo, desperdiça janela de contexto. Coloque informações detalhadas em arquivos dentro de `memory/`.

**Use tabelas para dados estruturados.** Pessoas, projetos, agentes, integrações — tabelas são densas e fáceis de escanear.

**Atualize conforme as coisas mudam.** Quando o status de um projeto mudar ou um novo membro entrar no time, atualize a seção relevante. A rotina de memory sync (`make memory`) faz isso automaticamente ao fim do dia.

**Não coloque segredos nele.** Chaves de API vão no `.env`. O `CLAUDE.md` é versionado no controle de versão.

**Prefixe arquivos criados pelo Claude com [C].** Essa convenção (definida no próprio `CLAUDE.md`) permite distinguir entre arquivos que você escreveu e arquivos gerados pelo Claude.

## Regenerando

Para regerar o `CLAUDE.md`:

```bash
make setup
```

O wizard executa o `setup.py`, que gera o CLAUDE.md inline a partir dos valores do `config/workspace.yaml` — sem necessidade de arquivo de template. Se você editou manualmente o `CLAUDE.md`, faça backup antes — o setup sobrescreve.

## Arquivos Relacionados

| Arquivo | Finalidade |
|------|---------|
| `setup.py` | Gera o CLAUDE.md inline (sem arquivo de template) |
| `config/workspace.yaml` | Valores usados para popular o CLAUDE.md |
| `memory/` | Memória persistente de segundo nível (carregada sob demanda) |
| `.claude/agent-memory/` | Arquivos de memória por agente |
