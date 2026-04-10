# Sage — Estratégia

**Comando:** `/sage` | **Cor:** orange | **Modelo:** Sonnet

Sage é o agente estrategista sênior. Ele cuida de acompanhamento de OKRs, análise competitiva, planejamento de roadmap, frameworks de decisão e digests semanais de estratégia que sintetizam dados financeiros, de produto e de comunidade em insights estratégicos acionáveis. Use o Sage quando precisar pensar no panorama geral, pesar trade-offs ou tomar decisões embasadas sobre a direção da empresa.

## Quando Usar

- Você precisa decidir se prioriza a iniciativa X em vez da Y
- Você quer revisar o progresso de OKRs ou definir novos objetivos trimestrais
- Você precisa de uma análise do cenário competitivo ou revisão de posicionamento de mercado
- Você quer um digest de estratégia que consolide dados de todos os domínios
- Você precisa de um framework de decisão para uma parceria, abordagem de monetização ou negociação

## Skills Pré-carregadas

| Skill | O que faz |
|-------|-------------|
| `sage-strategy-digest` | Síntese estratégica semanal de dados financeiros, de produto, comunidade e mercado |
| `sage-okr-review` | Acompanha o progresso de OKRs, atualiza key results e sinaliza objetivos em risco |
| `sage-competitive-analysis` | Analisa concorrentes e avalia posicionamento de mercado |

## Exemplos de Interação

```
/sage devemos priorizar o plano self-hosted ou a oferta managed cloud?
/sage progresso de OKRs — como estamos para o Q2?
/sage análise competitiva do espaço de CRM com IA
```

## Rotinas

| Dia | Rotina | Comando |
|-----|---------|---------|
| Sexta 09:00 | Strategy Digest | `make strategy` |

## Memória

Memória persistente em `.claude/agent-memory/sage/`. Armazena contexto de projetos, preferências do usuário e feedback entre sessões.
