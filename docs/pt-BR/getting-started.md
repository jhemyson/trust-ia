# Primeiros Passos com o Dvelo IA

## Pré-requisitos

- **Claude Code CLI** — [Instalar Claude Code](https://claude.ai/claude-code)
- **Python 3.11+** com [uv](https://docs.astral.sh/uv/)
- **Node.js 18+** (para o dashboard)
- **Chaves de API** para as integrações que você quiser usar

## Instalação

### 1. Instalação Rápida (recomendado)

```bash
npx @evoapi/dvelo-ia
```

Isto baixa e executa o wizard de setup interativo automaticamente.

### Alternativa: Clone Manual

```bash
git clone https://github.com/dvelo/dvelo-ia.git
cd dvelo-ia

# Wizard de setup interativo
make setup
# Ou: python setup.py
```

O wizard pergunta:
- Seu nome e empresa
- Fuso horário e idioma
- Quais agentes ativar
- Quais integrações configurar

Ele gera:
- `config/workspace.yaml` — configuração central
- `config/routines.yaml` — agendas de rotinas
- `.env` — chaves de API (preencher depois do setup)
- `CLAUDE.md` — arquivo de contexto para o Claude

### 2. Configurar Chaves de API

Edite o `.env` com suas chaves:

```bash
nano .env
```

No mínimo, você precisa:
- Nenhuma chave é obrigatória para operação básica (agentes e skills funcionam sem integrações)
- `DISCORD_BOT_TOKEN` — para monitoramento de comunidade
- `STRIPE_SECRET_KEY` — para rotinas financeiras
- Chaves de OAuth das redes sociais — pela página de Integrações do dashboard

### 3. Iniciar o Dashboard

```bash
make dashboard-app
```

Abra http://localhost:8080 — a primeira execução mostra um wizard de setup onde você cria sua conta de admin e configura o workspace.

![Dashboard](imgs/doc-overview.png)

### 4. Iniciar Rotinas Automatizadas

```bash
make scheduler
```

Isto inicia o scheduler que executa as rotinas nos horários configurados (veja `config/routines.yaml`).

### 5. Usar o Claude Code

Basta abrir o Claude Code neste diretório. Ele lê o `CLAUDE.md` automaticamente e tem acesso a todos os agentes e skills.

```bash
# Invocar agentes diretamente
/clawdia       # Hub de operações
/flux          # Análise financeira
/atlas         # Gestão de projetos
/pulse         # Pulso da comunidade
/pixel         # Redes sociais

# Ou deixe o Claude rotear automaticamente com base no seu pedido
```

## Próximos Passos

- Leia [Arquitetura](architecture.md) para entender como agentes, skills e rotinas trabalham juntos
- Navegue por `.claude/skills/CLAUDE.md` para o índice completo de skills (~130 skills)
- Confira `ROUTINES.md` para a documentação de rotinas
- Personalize `config/routines.yaml` para ajustar os agendamentos
