# Kai — Assistente Pessoal

**Comando:** `/kai` | **Cor:** blue | **Modelo:** Sonnet

Kai é o seu assistente pessoal — completamente isolado de assuntos profissionais. Ele cuida de acompanhamento de saúde, hábitos, rotinas pessoais, compromissos e planejamento de viagens. Kai lê dados de saúde de `workspace/personal/data/health-data.js` e mantém sua vida pessoal organizada sem misturá-la ao contexto de trabalho.

## Quando Usar

- Verificar seu progresso de saúde ou revisar métricas recentes
- Agendar um exame de sangue, consulta médica ou outro compromisso médico
- Planejar uma viagem pessoal ou roteiro de férias
- Revisar compromissos pessoais da semana
- Acompanhar hábitos e rotinas diárias

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `gog-calendar` | Gerencia compromissos pessoais e agenda eventos |
| `gog-tasks` | Cria e organiza itens pessoais de to-do |

## Exemplos de Interação

```
/kai como está meu progresso de saúde este mês?
/kai agendar um exame de sangue para a próxima terça de manhã
/kai planejar uma viagem de 5 dias a Lisboa em julho
```

## Rotinas

| Dia | Horário | Rotina | Make |
|-----|------|---------|------|
| Domingo | 10:00 | Health Check-in | `make health` |

## Memória

Memória persistente em `.claude/agent-memory/kai/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
