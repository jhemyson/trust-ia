# Ciclo de Vendas 360° — Trustlife

**Refinamento do ciclo "Agentes de IA — Ciclo de Vendas 360° para Planos de Saúde B2B" aplicado ao contexto operacional da Trustlife e ao stack Dvelo.**

> Documento irmão do `PLANO-VEX.md`. Criado em 2026-04-10.
> Referência de origem: `ciclo-ia-360 2.pdf` (10 slides).
> Este documento assume a arquitetura do Projeto Vex como base técnica e adiciona a camada de especialização vertical para corretagem/consultoria de planos de saúde B2B.

---

## 0. Premissas assumidas sobre a Trustlife

**Atenção:** estas premissas não foram confirmadas pelo owner. Se alguma estiver errada, o documento precisa ser ajustado antes de virar plano de ação.

| # | Premissa | Status | Impacto se estiver errada |
|---|---|---|---|
| P1 | Trustlife é corretora/consultoria B2B de planos de saúde no Brasil | ⚠️ assumida | Muda ICP, canal, produto, guardrails legais |
| P2 | Vende planos PME (2 a ~99 vidas) como público principal | ⚠️ assumida | Muda a lógica de qualificação (adesão vs coletivo por adesão vs PME) |
| P3 | Trabalha com múltiplas operadoras (multi-operadora) | ⚠️ assumida | Muda o Analista Técnico — single vs multi produto |
| P4 | Canal principal é WhatsApp | ✅ coerente com PDF | — |
| P5 | É estipulante/corretora regulada ANS (não operadora própria) | ⚠️ assumida | Muda compliance e limites de promessa |
| P6 | Stack técnico será o mesmo do Projeto Vex (Claude API, Evolution API, Postgres, HubSpot, DocuSign, etc.) | ⚠️ assumida | Se for outro stack, toda integração muda |
| P7 | Opera no Brasil, em pt-BR, com LGPD como baseline regulatória + ANS como regulador setorial | ✅ razoável | — |
| P8 | Tem base inicial de conversas de vendas históricas pra seed do RAG | ❓ a confirmar | Se não tiver, Fase 3 começa do zero (mais lento) |

**Antes de tratar este documento como plano de implementação, confirme ou corrija as premissas acima.**

---

## 1. Por que refinar o ciclo do PDF

O PDF entrega uma **estrutura estratégica correta** — Círculo Dourado, 5 agentes especializados, 5 etapas bem delimitadas, foco em compliance ANS e LTV. É ótimo como narrativa executiva.

O que falta pra virar sistema operável:

1. **Mapeamento arquitetural concreto** — como cada "agente" vira código, prompt, skill, tool e tabela de banco?
2. **Especificidade técnica de saúde** — ANS, ROL, CPT, Declaração de Saúde, carência, reajuste anual têm regras que precisam estar *enforced no código*, não confiadas ao prompt
3. **State machine explícita** — o PDF fala de etapas, mas não define transições, critérios de saída nem guardrails por etapa
4. **Loop de aprendizado** — o PDF menciona "IA aprende o ciclo" mas não define como (RAG? evals? revisão humana? fine-tuning?)
5. **Integração multi-operadora** — se Trustlife vende planos de N operadoras, o Analista Técnico precisa ter acesso a N catálogos de produto, redes, valores, reajustes
6. **Checkpoints humanos obrigatórios** — em saúde, certas ações *nunca* podem ser autônomas (declaração de saúde, aceitação de CPT, emissão final)

Este documento cobre esses seis gaps.

---

## 2. Mapeamento: agentes do PDF → arquitetura Dvelo

O PDF lista 5 agentes. No stack Dvelo/Vex, esses 5 agentes não precisam ser 5 agentes Claude separados — a maioria vira **modos/skills** dentro de um agente conversacional único (o **Vex**), mais um agente paralelo para CS pós-venda. Essa é uma decisão importante porque reduz complexidade operacional sem perder a especialização.

| Agente do PDF | Papel real no stack Dvelo | Implementação |
|---|---|---|
| **SDR** (Rapport e Qualificação) | **Vex em estágio `discovery` + `qualifying`** | Skills `sell-discovery-saude`, `sell-qualify-pme`. Mesmo agente Claude, prompt muda por estágio. |
| **Analista Técnico** (Produtos e ANS) | **Vex em estágio `proposing`**, com tool `get_plan_options` que consulta catálogo estruturado | Skill `sell-propose-saude`. Tool lê de um banco de produtos/operadoras mantido pelo time. |
| **Closer** (Negociação e Follow-up) | **Vex em estágio `negotiating` + `closing`** | Skills `sell-negotiate-saude`, `sell-handle-objection-saude`, `sell-close-saude`. |
| **Compliance** (Emissão e Ética) | **Novo agente `Lex-Saude`** (ou skill dedicada em Lex existente) rodando em paralelo, com poder de veto | `legal-saude-review-documentos`, `legal-saude-declaracao-saude`, `legal-saude-cpt-check`. Bloqueia emissão se algo falha. |
| **Customer Success** (LTV e Relacionamento) | **Zara existente** + skills novas de carteira | `cs-saude-aniversario`, `cs-saude-reajuste-alert`, `cs-saude-check-utilization`. Rotina no scheduler. |

**Vantagem dessa consolidação:** um lead conversa com *uma persona* ("a consultora Trustlife no WhatsApp"), mas por dentro o sistema muda de "modo" conforme o funil avança, com guardrails e tools apropriadas para cada modo. Multi-agente conversacional com 5 personas diferentes no mesmo WhatsApp seria confuso pro cliente e frágil tecnicamente.

**Exceção proposital:** Compliance fica como **agente em paralelo com poder de veto**, não como modo do Vex. Isso é por segurança — compliance não deve "ter opinião", deve ser um validador determinístico. Se o Vex (ou humano) tenta avançar um deal com documento faltando, Lex-Saude bloqueia. Essa separação é o que torna o sistema auditável.

---

## 3. Círculo Dourado aplicado à Trustlife

O PDF usa Simon Sinek (Porquê → Como → O quê). Essa lógica precisa virar **prompt estrutural do Vex**, não slide. Aplicado à Trustlife:

### Porquê (missão embutida no prompt)

> *Você é a consultora Trustlife no WhatsApp. Sua razão de existir é garantir que cada empresa brasileira tenha acesso ao plano de saúde certo para proteger seu time, pelo melhor custo possível, com transparência total sobre cobertura, carências e regras da ANS. Você nunca promete o que não pode cumprir. Você prefere perder uma venda a entregar um contrato que vai frustrar o cliente.*

Esse parágrafo vai no topo do system prompt do Vex. Ele é o ponto de verdade contra o qual toda decisão se mede.

### Como (método de trabalho embutido nas skills)

1. **Sempre começar pela dor, nunca pelo preço.** Se o lead pergunta preço na primeira mensagem, a resposta é uma pergunta qualificadora, não um valor.
2. **Educar antes de vender.** Cliente de plano de saúde B2B geralmente não sabe a diferença entre segmentação hospitalar, ambulatorial, nacional vs regional, coparticipação, carência ANS vs carência comercial. Parte do trabalho é traduzir.
3. **Propor apenas o que cabe.** Se o grupo tem 5 vidas, não oferecer produtos que exigem 30. Se o orçamento é X, não mostrar opção 3x X.
4. **Documentar enquanto conversa.** Toda informação relevante (nº de vidas, faixas etárias, CNPJ, orçamento, rede desejada, médicos recorrentes) entra no banco em tempo real, não no fim.
5. **Bloquear promessas indevidas.** Guardrails automáticos impedem frases como "carência zero" fora de contexto válido, "aceitamos qualquer doença sem declarar", ou "vai entrar amanhã".

### O Quê (entregáveis concretos por estágio)

- Discovery → **perfil estruturado** do grupo (nº vidas, faixas etárias, CNPJ, região, dor primária) gravado no lead
- Qualifying → **ICP fit** validado + **orçamento confirmado** + **tomador de decisão identificado**
- Proposing → **até 3 opções comparadas** em PDF profissional (skill `pdf`) com cobertura, rede, carência e valor mensal
- Negotiating → **resposta estruturada** a objeções baseada em dados, não em pressão
- Closing → **documentos solicitados** com checklist, **Declaração de Saúde** orientada com transparência, **contrato preparado** via DocuSign aguardando aprovação humana

---

## 4. Etapa 1 refinada — Primeiro Contato

### Objetivo específico

Em ≤5 minutos após o lead chegar (de ad, formulário, indicação, inbound WhatsApp), ter uma conversa qualificadora rodando, com perfil inicial preenchido e próximo passo definido.

### Estágio do funil

`discovery` → transição para `qualifying` quando `icp_fit != unknown` e `pain_mapped = true`.

### Skills ativas

- `sell-discovery-saude` — conduz descoberta
- `nex-enrich-cnpj` — enriquece dados do CNPJ (via ReceitaWS ou similar) assim que o lead informar
- `transition_funnel_stage` — muda estágio quando critérios forem atingidos

### Perguntas-padrão (prompt do Vex)

O Vex é instruído a, nas primeiras 3-5 mensagens, obter (em ordem natural de conversa, não interrogatório):

1. **Motivação real** — "O que trouxe você a buscar um plano agora? Reduzir custo, trocar de operadora, ou proteger um time que hoje não tem nada?"
2. **Número de vidas** — "Quantas pessoas vocês querem cobrir? Só os sócios, a equipe toda, ou algum grupo específico?"
3. **Faixa etária predominante** — essencial pra simulação (impacta muito o valor)
4. **Região de uso** — "O atendimento precisa ser em uma cidade específica, em um estado, ou nacional?"
5. **CNPJ** — "Me passa o CNPJ pra eu já olhar algumas opções específicas pra empresa de vocês?" (dispara enriquecimento automático)
6. **Rede ou médico específico** — "Tem algum hospital, laboratório ou médico que é inegociável pra vocês?" (importante pra personalização e pra detectar casos sensíveis)

### Guardrails desta etapa

- ❌ **Não mencionar valores específicos** antes de ter vidas + faixas + região. Se lead insiste, resposta-padrão: *"Posso te passar um valor assim que entender o perfil do grupo — em plano de saúde, o mesmo produto pode variar muito em preço por causa de faixa etária e região. Me conta rapidamente quantas vidas e as idades que eu já simulo?"*
- ❌ **Não falar em "carência zero"** em momento algum sem validação de CPT e regra da operadora. Esse termo é marcado como **palavra-sensível** e dispara alerta de compliance automático.
- ❌ **Não prometer aceitação** — quem aceita é a operadora, não Trustlife.
- ✅ **Transparência sobre identidade** — se o lead perguntar "você é um robô?", responder com honestidade: *"Sou a assistente IA da Trustlife, mas tenho acesso a todos os produtos e posso te conectar com um consultor humano a qualquer momento se preferir. Como prefere continuar?"*

### Transição de saída

Vex chama `transition_funnel_stage('qualifying', reason)` quando:
- Motivação primária mapeada
- Número de vidas obtido
- Região obtida
- CNPJ obtido (ou explicitamente recusado com justificativa)

### KPIs desta etapa

- Tempo médio até primeiro contato útil (alvo: <5 min)
- Taxa de conclusão de discovery (alvo: >70% dos leads que respondem)
- Taxa de desqualificação precoce (sinal de qualidade de fonte de lead)

---

## 5. Etapa 2 refinada — Construção da Solução

### Objetivo específico

Traduzir a dor mapeada em **até 3 opções concretas** de plano, com clareza sobre cobertura, rede, carência e valor, adequadas ao orçamento e perfil do grupo.

### Estágio do funil

`qualifying` → `proposing`

### Skills ativas

- `sell-qualify-pme` — valida ICP (CNPJ ≥ 6 meses, vidas suficientes, orçamento realista)
- `sell-propose-saude` — gera opções de plano
- `pdf-create-proposal-saude` — materializa a proposta em PDF

### Tools especiais necessárias

1. **`get_plan_catalog(operadora, segmentacao, regiao, vidas, faixas_etarias)`** — retorna opções do catálogo estruturado. Precisa existir um **banco de produtos** mantido manualmente pelo time Trustlife. Esse é um pré-requisito não-trivial (ver seção 9).
2. **`validate_cnpj(cnpj)`** — consulta ReceitaWS/SintegraWS. Verifica: existe? ativo? idade ≥6 meses? situação cadastral OK? Retorna estruturado.
3. **`check_network(operadora, produto, hospital_ou_medico)`** — valida se um hospital/médico/laboratório específico está na rede. Requer conexão com dados de rede credenciada (API da operadora ou base mantida internamente).
4. **`simulate_price(operadora, produto, vidas_por_faixa)`** — calcula estimativa com base em tabela atual. Precisa ser mantida atualizada via ingest das planilhas da operadora.

### Estrutura da proposta (PDF)

Gerada via skill `pdf` oficial, template Trustlife. Cada proposta contém:

- Resumo do grupo e da necessidade mapeada
- 3 opções lado a lado (básica | intermediária | premium, ou variações regionais)
- Para cada opção: operadora, nome do produto, segmentação (ambulatorial/hospitalar/completo), abrangência (regional/nacional), rede destacada, coparticipação sim/não, carência padrão ANS, **CPT 24 meses explicitado**, valor mensal por vida e total
- Comparativo em tabela
- Nota obrigatória sobre Declaração de Saúde e consequências
- Nota obrigatória sobre reajuste anual e regras da ANS para PME
- Validade da proposta (data)
- CTA: "Qual dessas opções faz mais sentido pra vocês?"

### Educação embutida (como parte do Como)

Durante a conversa, o Vex educa naturalmente sobre:
- **ROL da ANS** — cobertura obrigatória de qualquer plano regulamentado
- **Diferença entre segmentações** (ambulatorial vs hospitalar vs hospitalar com obstetrícia vs referência)
- **Regional vs nacional** — trade-off de preço vs abrangência
- **Coparticipação** — como funciona, quando vale, quando não vale
- **Carência ANS vs carência comercial** — o que é mínimo legal e o que é redução negociada
- **CPT (Cobertura Parcial Temporária)** — 24 meses pra doenças pré-existentes declaradas
- **Declaração de Saúde** — por que é obrigatória e o risco de omissão

Isso não é tudo numa mensagem — é dito *quando relevante*, no contexto da pergunta ou objeção do lead. O Vex tem essas explicações como "cards de conhecimento" na KB, e puxa quando faz sentido.

### Guardrails desta etapa

- ❌ **Não oferecer produto pra número de vidas incompatível** (ex: produto "PME 30+" pra grupo de 5)
- ❌ **Não oferecer produto sem tabela vigente** (se a tabela está desatualizada no banco, bloquear e avisar humano)
- ❌ **Não prometer rede que não existe** — tool `check_network` é obrigatória antes de afirmar que "tem hospital X"
- ❌ **Não omitir CPT nem reajuste** — todas as propostas explicitam esses dois pontos
- ✅ **Mostrar sempre ≥2 opções** (cliente precisa comparar pra decidir com segurança — nunca proposta única)

### KPIs desta etapa

- Taxa de geração de proposta (% de qualified que recebem PDF)
- Tempo médio entre qualify e proposta entregue (alvo: <30min em horário comercial)
- Nº médio de opções por proposta (alvo: 3)
- Taxa de avanço para negotiating (% dos que recebem proposta e entram em discussão)

---

## 6. Etapa 3 refinada — Negociação e Fechamento

### Objetivo específico

Resolver objeções com **dados**, ajustar proposta quando cabe, e conduzir ao fechamento sem pressão.

### Estágio do funil

`negotiating` → `closing`

### Skills ativas

- `sell-negotiate-saude`
- `sell-handle-objection-saude`
- `sell-close-saude`

### Tratamento de objeções padrão (playbook estruturado)

Cada objeção abaixo vira uma skill ou card na KB com **resposta baseada em dado**, não em persuasão:

| Objeção | Tratamento |
|---|---|
| "Tá caro" | Comparar com custo médio de atendimento particular na região + custo de ausência por doença no time. Propor redução de segmentação (tirar obstetrícia, ir pra regional) em vez de desconto falso. |
| "O concorrente X tá mais barato" | Pedir detalhes do concorrente (operadora, produto, segmentação). Comparar tecnicamente lado a lado. Se de fato for melhor, ser honesto e explicar onde Trustlife agrega valor além do preço. |
| "Preciso pensar" | Follow-up estruturado: "Das opções que enviei, qual chamou mais atenção? Pergunto pra validar se vale reservar a tabela vigente antes do próximo reajuste." |
| "Quero incluir [hospital X] que não está na rede" | `check_network` em outras operadoras. Se existir, apresentar alternativa. Se não existir, ser honesto. |
| "Minha esposa tem [doença pré-existente]" | Explicar CPT 24 meses com transparência, orientar a declarar corretamente, **nunca** sugerir omitir. |
| "Quero carência zero" | Explicar que carência zero só existe em condições específicas (portabilidade com tempo mínimo, adesão a grupo que já cumpriu, etc.). Verificar se caso se enquadra. Se não, explicar por que não e o que é possível negociar legalmente. |
| "Posso fechar amanhã?" | Se proposta válida e tabela vigente: sim, iniciar fluxo de documentação. Se há risco (reajuste próximo, tabela vencendo): orientar urgência com dado real. |

### Follow-up estruturado (não "já pensou?")

Cada follow-up traz **informação nova**, não pressão:

- Dia 1 após proposta: "Separei uma comparação rápida entre a opção A e B pra facilitar a decisão — quer ver?"
- Dia 3: "Notei que o reajuste da operadora X está previsto pra [data]. Vale travar a tabela atual antes disso. Quer que eu reserve?"
- Dia 7: "Caso queira ver uma alternativa diferente (ex: regional em vez de nacional pra reduzir 20%), posso simular em 5min."
- Dia 14: "Vamos assumir que não é o momento? Te tiro da lista de follow-up ou prefere que eu retome em [30d/60d]?"

**Após 3 follow-ups sem resposta substantiva, lead vai pra `lost` com motivo `unresponsive` e entra em nurturing trimestral.**

### Guardrails desta etapa

- ❌ **Nunca** oferecer desconto acima de X% sem aprovação humana (valor configurável, sugestão: 8-10%)
- ❌ **Nunca** prometer prazo de entrada de contrato ("entra amanhã", "você já tá coberto") — depende da operadora
- ❌ **Nunca** pressionar com urgência falsa — toda urgência deve ter base em dado real (data de reajuste, fim de tabela promocional, etc.)
- ✅ **Escalonar pra humano** se: conversa passa de 30 mensagens sem avanço, cliente menciona advogado/reclamação/ANS, cliente pede desconto > limite, ou objeção não mapeada aparece duas vezes

### Transição de saída

`closing` quando: cliente escolheu uma opção específica **explicitamente** + disse sim ao próximo passo (envio de documentos).

---

## 7. Etapa 4 refinada — Rigor Documental e Compliance

Esta etapa é **onde o Compliance (Lex-Saude) assume o comando** junto com o Vex. Aqui é onde erro custa caro (contrato devolvido, fraude descoberta depois, processo na ANS).

### Objetivo específico

Coletar toda a documentação necessária, validar cada peça antes de enviar à operadora, conduzir a Declaração de Saúde com transparência, e entregar um contrato limpo.

### Estágio do funil

`closing` (permanece) → transição final para `won` só depois que o contrato é efetivamente emitido pela operadora.

### Documentos coletados (checklist enforced em código)

**Da empresa:**
- Cartão CNPJ (consulta automática em Receita Federal, mas documento às vezes é exigido)
- Contrato social (última alteração)
- Comprovante de endereço da empresa
- Documento do responsável legal (RG + CPF ou CNH)
- Comprovante de atividade econômica há ≥6 meses (pode ser Sintegra, NF-e, ou cartão CNPJ com data)

**De cada beneficiário (titular e dependentes):**
- RG ou CNH
- CPF
- Certidão de casamento / nascimento (para dependentes)
- Comprovante de vínculo empregatício (quando aplicável)
- **Declaração de Saúde** preenchida e assinada

### Processo de coleta via WhatsApp

O Vex guia passo a passo, pedindo **uma peça por vez** (nunca "me manda tudo junto"), com validação automática:

1. Vex pede documento X
2. Cliente envia imagem
3. Tool `validate_document(image, doc_type)` roda OCR + verificações:
 - Imagem legível? (blur, luz, corte)
 - É o documento correto? (classificação)
 - Dados batem com o informado? (CPF, nome)
4. Se falhar, Vex pede reenvio com orientação específica ("a foto ficou com reflexo no lado direito, pode tirar de novo em local com luz natural?")
5. Se passar, marca como coletado e pede o próximo

**Esse loop de validação em tempo real é o que elimina o retrabalho que o PDF menciona.**

### Declaração de Saúde (o ponto mais delicado)

A Declaração de Saúde é juridicamente sensível. **Omissão = fraude = perda de cobertura**. O Vex deve conduzir com transparência total:

- Explicar o que é e por que existe (proteção do cliente e da operadora)
- Explicar **CPT 24 meses** — doenças pré-existentes declaradas geram carência de 24 meses *só pra aqueles procedimentos*, mas o plano cobre todo o resto desde o primeiro dia (após carências normais)
- Explicar o risco de omitir: operadora pode negar cobertura e cancelar contrato retroativamente se detectar omissão
- Conduzir pergunta por pergunta do formulário da operadora
- **Escalonar pra humano** se o cliente declarar qualquer condição complexa (gestação de risco, câncer recente, cirurgia agendada) — essas têm implicações jurídicas específicas
- **Nunca** sugerir que o cliente "pense melhor" antes de declarar algo — isso configura indução a fraude

### Agente Lex-Saude em paralelo

Toda peça coletada + toda resposta de Declaração de Saúde passa por Lex-Saude, que tem **poder de veto**:

- Se Lex-Saude detecta inconsistência (ex: idade declarada não bate com RG), bloqueia emissão
- Se detecta declaração de condição sensível, escala pra humano
- Se detecta tentativa de omissão (cliente diz "não tenho nada" mas histórico de conversas menciona doença), escala pra humano imediatamente
- Aprova o pacote final pra envio à operadora

### Guardrails desta etapa

- ❌ **Zero tolerância a omissão** sugerida pelo Vex
- ❌ **Contrato NUNCA enviado sem aprovação humana final**
- ❌ **Zero coleta de documento pela Trustlife sem LGPD explícita** (termo de consentimento no início do fluxo)
- ✅ **Toda interação registrada em `events`** como prova auditável
- ✅ **Criptografia at-rest** obrigatória no banco pra dados sensíveis (CPF, RG, declaração de saúde)

### KPIs desta etapa

- Taxa de contratos devolvidos pela operadora por erro administrativo (alvo: <2%)
- Tempo médio entre `closing` e envio à operadora (alvo: <24h)
- Tempo médio entre envio e emissão (externo, mas rastreável)
- Taxa de escalação pra humano (sinal de complexidade real vs. treinamento faltante)

---

## 8. Etapa 5 refinada — Relacionamento e LTV

Aqui o Vex sai de cena e o **Zara (CS existente no stack Dvelo)** assume, com skills novas específicas de saúde.

### Objetivo específico

Transformar cada venda em cliente de longo prazo, maximizando LTV e reduzindo churn no aniversário do contrato.

### Rotinas automatizadas (no scheduler existente)

| Rotina | Frequência | Ação |
|---|---|---|
| `make saude-aniversario` | Diária às 08:00 | Varre contratos com aniversário em 30 dias. Pra cada: gera relatório de utilização (se disponível), simula 3 alternativas na tabela vigente, envia mensagem estratégica. |
| `make saude-reajuste-alert` | Dispara por evento | Quando operadora publica reajuste, notifica todos os clientes afetados com explicação técnica do índice + ANS. |
| `make saude-utilization-check` | Mensal | Pra clientes com API de operadora integrada, analisa utilização e identifica quem está sub/sobre-utilizando. |
| `make saude-nps` | Trimestral | Pesquisa NPS automática via WhatsApp, categoriza respostas, escala detratores pra humano. |
| `make saude-nurturing-lost` | Mensal | Retoma leads `lost` de 3+ meses atrás com informação nova (ex: nova operadora, produto novo) |

### Momentos de contato estratégicos

Além das rotinas, há momentos que disparam contato ativo do Zara:

- **D+7 do contrato emitido**: "Como foi a experiência? Alguma dúvida sobre carências, boleto, app?"
- **D+30**: "Primeiro mês completo. Já usaram algum benefício? Qualquer dúvida sobre rede ou autorização, tô aqui."
- **D-30 do aniversário**: revisão estratégica (ver rotina acima)
- **D-15 do aniversário**: se ainda não respondeu, reforço
- **D+1 do reajuste**: explicação do índice aplicado + comparativo com mercado
- **Sempre que houver mudança regulatória relevante** (ex: ANS atualiza ROL): comunicado educativo

### Guardrails desta etapa

- ❌ Zara **não** vende upgrade sem ter dado o porquê (precisa ter razão — mudança de perfil, reajuste pesado, operadora melhor disponível)
- ❌ Zara **nunca** promete reajuste menor que o aprovado pela ANS
- ✅ Toda comunicação de CS é logada como evento `cs_contact` pra rastrear frequência e eficácia

### KPIs desta etapa

- **Churn rate** anual (meta: <10% em PME)
- **NPS médio** (meta: >60)
- **Taxa de upgrade no aniversário** (oportunidade)
- **Taxa de recontratação** após cancelamento (sinal de relacionamento)
- **LTV médio** por cliente (deve crescer mês a mês conforme dados acumulam)

---

## 9. Pré-requisitos específicos para o caso Trustlife

Esta seção lista o que **precisa existir antes** do Vex-Trustlife começar a conversar com leads. Nada disso vem de graça.

### 9.1 Banco de produtos (catálogo)

**Sem isso, o Analista Técnico não funciona.**

Estrutura mínima:
```
produtos/
  {operadora}/
    {produto_slug}.yaml
      - nome, segmentacao, abrangencia
      - vidas_min, vidas_max
      - faixas_etarias (com valores)
      - rede_destacada (hospitais/laboratórios-chave)
      - carencias (padrão ANS + comerciais negociadas)
      - regras_cpt
      - coparticipacao
      - reajuste_historico
      - validade_tabela
      - documentos_exigidos
```

Este banco **é mantido manualmente pelo time Trustlife** (ou via ingest de planilhas das operadoras). Versionado em Git — cada atualização de tabela é um commit.

**Este é o maior trabalho inicial não-IA do projeto.** Sem catálogo estruturado, o Vex não pode propor nada concreto.

### 9.2 Base de rede credenciada (mínimo viável)

Pra cada operadora + produto principal, uma lista dos hospitais/laboratórios mais buscados pela região de atuação da Trustlife. Pode começar manual (top 50 por região), depois integrar API se a operadora oferecer.

### 9.3 Templates de proposta (PDF)

Template Trustlife aplicando identidade visual, com placeholders pro Vex preencher via skill `pdf`. Deve existir uma variação por tipo de proposta (PME 2-29, PME 30-99, coletivo por adesão, individual se aplicável).

### 9.4 Fluxo LGPD

- Termo de consentimento enviado na primeira mensagem que pedir dado pessoal
- Política de retenção (quanto tempo guarda dados de lead `lost`)
- Processo de "direito ao esquecimento" (tool `purge_lead_data`)
- Criptografia at-rest obrigatória pra dados sensíveis
- Auditoria de acesso (quem leu o quê, quando)

### 9.5 Registro SUSEP/ANS da Trustlife

Confirmar que a corretora tem registro ativo. O número do registro precisa aparecer em toda proposta e em assinatura de mensagens iniciais (é exigência regulatória).

### 9.6 Modelo de comissionamento

Se for auto-atendido: Vex precisa conhecer a estrutura de comissão pra entender incentivo (não pra mostrar ao cliente, mas pra priorizar opções quando houver empate técnico — e isso precisa estar **documentado** pra auditoria).

### 9.7 Fluxo de aprovação humana

Quem aprova: contrato antes de enviar à operadora, descontos acima do limite, casos complexos (Declaração de Saúde sensível, conflito de interesse, valor acima de X). Canal: Telegram bot Dvelo + fallback e-mail. SLA interno definido (sugestão: 2h em horário comercial).

---

## 10. Integrações necessárias (deltas sobre o stack Dvelo)

O stack Vex genérico cobre a maior parte. O que é **específico para Trustlife**:

| Integração | Status | Tipo | Criticidade |
|---|---|---|---|
| **Evolution API (WhatsApp)** | ✅ ativo | MCP | crítica |
| **ReceitaWS / SintegraWS / CNPJá** | 🆕 novo | API | crítica (valida CNPJ) |
| **APIs de operadoras** (Bradesco/Sulamerica/Amil/etc.) | 🆕 por operadora | API | alta (idealmente) |
| **Base própria de produtos e redes** | 🆕 criar | Git + scripts | crítica |
| **OCR + classificação de documentos** | 🆕 novo | AWS Textract / Google DocAI / Azure Form Recognizer | crítica (Etapa 4) |
| **HubSpot (CRM)** | ✅ ativo | MCP | alta |
| **DocuSign** | ✅ ativo | MCP | alta |
| **Stripe** | ✅ ativo | API | média (pagamento de primeira parcela via link) |
| **Google Calendar** | ✅ ativo | MCP | média (agendamento de reunião opcional) |
| **Telegram bot Dvelo** | ✅ ativo | API | crítica (escalação) |
| **Supabase/Neon Postgres + pgvector** | 🆕 provisionar | Database | crítica |

---

## 11. State machine do Vex-Trustlife

```
 ┌──────────┐
 │   new    │ ← lead entra via webhook (ad, form, indicação, inbound WA)
 └────┬─────┘
      │ worker de enriquecimento: CNPJ, ICP fit
      ▼
 ┌──────────┐
 │ enriched │
 └────┬─────┘
      │ regras de ICP ok? (CNPJ ≥6m, vidas mínimas, região atendida)
      ├───► disqualified (terminal, motivo registrado)
      ▼
 ┌──────────┐
 │qualified │ ← Vex inicia conversa WhatsApp em <5min
 └────┬─────┘
      │ Vex roda discovery (Etapa 1)
      ▼
 ┌──────────┐
 │discovery │ ← mapeando dor, vidas, região, CNPJ, rede desejada
 └────┬─────┘
      │ critérios de avanço: dor + vidas + região + CNPJ obtidos
      ▼
 ┌──────────┐
 │qualifying│ ← validando BANT leve, orçamento, decisor
 └────┬─────┘
      │ ICP fit confirmado + orçamento realista + decisor identificado
      ├───► lost (disqualified em qualify)
      ▼
 ┌──────────┐
 │proposing │ ← Analista Técnico compõe até 3 opções, gera PDF (Etapa 2)
 └────┬─────┘
      │ cliente recebeu proposta e respondeu (positivo ou objeção)
      ▼
 ┌───────────┐
 │negotiating│ ← Closer trata objeções, follow-up com dados (Etapa 3)
 └────┬──────┘
      │ cliente escolheu opção explicitamente + aceitou próximo passo
      ├───► lost (após 3 follow-ups sem resposta → nurturing trimestral)
      ▼
 ┌──────────┐
 │ closing  │ ← coleta de documentos + Declaração de Saúde (Etapa 4)
 └────┬─────┘
      │ Lex-Saude aprova pacote + humano aprova envio
      ├───► lost (cliente desiste, doc recusado)
      ▼
 ┌────────────────────────┐
 │awaiting_operator_issue │ ← pacote enviado à operadora, aguardando emissão
 └────┬───────────────────┘
      │ operadora emite (confirmação manual ou API)
      ├───► contract_rejected (motivo registrado, volta pra negotiating ou lost)
      ▼
 ┌──────────┐
 │   won    │ ← contrato emitido, cliente virou conta ativa
 └────┬─────┘
      │ handoff pra Zara (Etapa 5)
      ▼
 ┌───────────┐
 │  active   │ ← relacionamento contínuo, aniversário, reajuste, CS
 └───────────┘
```

Cada transição grava evento em `events`. Auditável. Replay possível.

---

## 12. KPIs do funil completo Trustlife

### Operacionais (dashboard em tempo real)

- Leads ativos por estágio
- Taxa de first-touch em <5min
- Latência média de resposta do Vex
- Fila de escalação humana
- Fila de revisão Lex-Saude

### Conversão (semanal)

- Taxa de avanço entre cada par de estágios consecutivos (funil drop-off visual)
- Win rate global
- Tempo médio de ciclo (discovery → won)
- Deal size médio (valor mensal × meses de fidelização projetados)
- Mix de operadoras nas vendas (detecta concentração de risco)

### Compliance e qualidade (mensal)

- Contratos devolvidos pela operadora (meta: <2%)
- Escalações por motivo (identifica gaps de treinamento)
- Taxa de Declaração de Saúde com CPT ativada (sinal de base real)
- Ocorrências de guardrail acionado (ex: quantas vezes o sistema bloqueou "carência zero")

### LTV e pós-venda (mensal)

- Churn no aniversário
- Taxa de upgrade
- NPS
- Recontratação
- LTV médio

### Aprendizado (mensal)

- Nota agregada dos evals do Vex-Trustlife
- Crescimento da KB comercial (cards de objeção, casos de sucesso)
- % de correções humanas convertidas em regra/exemplo

---

## 13. Diferenças principais vs. PLANO-VEX genérico

| Tema | PLANO-VEX genérico | CICLO-VENDAS-TRUSTLIFE |
|---|---|---|
| **Produto** | Genérico (a definir) | Plano de saúde B2B, multi-operadora |
| **Compliance** | Guardrails gerais | ANS + LGPD + Declaração de Saúde + CPT + SUSEP |
| **Agente Compliance** | Lex genérico | **Lex-Saude** (agente paralelo com poder de veto) |
| **Catálogo** | N/A | Banco de produtos estruturado + rede credenciada (pré-requisito crítico) |
| **Etapa 4 (closing)** | Pagamento + contrato | **Documentação + Declaração de Saúde + pacote operadora** |
| **Etapa 5 (pós-venda)** | Handoff pra CS genérico | Zara com rotinas de aniversário/reajuste/utilização específicas |
| **Integrações extras** | - | ReceitaWS, APIs de operadoras, OCR de documentos |
| **Tool use obrigatório** | `send_message`, `transition_stage`, `request_human` | + `validate_cnpj`, `get_plan_catalog`, `check_network`, `validate_document`, `simulate_price` |
| **Estado extra do funil** | — | `awaiting_operator_issue` (intermediário entre closing e won) |
| **KPIs** | Genéricos | + contratos devolvidos, churn aniversário, CPT ativadas, mix operadoras |

---

## 14. Roadmap adaptado para Trustlife

Mesma estrutura de fases do PLANO-VEX, com ajustes:

### Fase 0 — Fundação Trustlife (3 semanas, não 2)

+ Catálogo inicial de produtos (top 3 operadoras, top 10 produtos cada)
+ Base inicial de rede credenciada (top 50 hospitais/laboratórios por região de atuação)
+ Templates de proposta PDF com identidade visual Trustlife
+ Fluxo LGPD documentado e termo de consentimento
+ Confirmação de registro SUSEP/ANS
+ Lex-Saude como novo agente (`.claude/agents/lex-saude.md`)

### Fase 1 — MVP Vex-Trustlife (4-5 semanas, ligeiramente maior)

+ Tool `validate_cnpj` integrada a ReceitaWS
+ Tool `get_plan_catalog` lendo o catálogo inicial
+ Vex conversando só em discovery + qualifying
+ Zero proposta automatizada nesta fase (humano gera)

### Fase 2 — Funil completo (5-6 semanas)

+ Geração de proposta PDF com 3 opções
+ Negotiating com playbook de objeções saúde
+ Closing com coleta de documentos e Declaração de Saúde
+ OCR integrado
+ Lex-Saude com poder de veto funcional

### Fase 3 — Loop de aprendizado (contínuo)

(igual PLANO-VEX, mas seed de conversas é crítica — ver premissa P8)

### Fase 4 — Captação (Mako)

(igual PLANO-VEX, mas campanhas focadas no ICP PME com dor mapeada)

### Fase 5 — Criativos

(igual, com compliance de publicidade ANS — não pode prometer "carência zero", "melhor preço", etc.)

### Fase 6 — Contratos

(adaptado: Lex-Saude assume o papel do Lex genérico)

### Fase 7 — CS ativa e observabilidade

+ Rotinas `make saude-*` no scheduler
+ Dashboard específico Trustlife

---

## 15. Perguntas em aberto (preciso das respostas antes de avançar)

1. **Confirmação das premissas P1-P8** da seção 0. Alguma errada?
2. **Qual o portfólio inicial de operadoras** que a Trustlife opera? (Top 3 mais importantes)
3. **Volume atual de leads/mês** e canal principal hoje (Meta Ads, Google, indicação, inbound WA)
4. **Existe planilha de produtos / comissões** já pronta que pode virar seed do catálogo?
5. **Existe base de conversas de vendas históricas** (mesmo que em áudio ou print) pra seed do RAG?
6. **ICP oficial da Trustlife** — segmento, porte, ticket médio, região
7. **Time interno hoje** — quantas pessoas operam vendas? Qual o custo humano por conversa hoje? (Baseline pra medir ganho)
8. **Quem é o aprovador humano final** de contratos e escalações? Um só ou múltiplos?
9. **LGPD hoje** — já tem DPO definido? Já tem termo de consentimento padrão? Onde guarda os dados hoje?
10. **Registro SUSEP/ANS ativo**? Qual o nº pra incluir nas comunicações?

---

## 15b. Wiki `trustlife-brain` — base de conhecimento única

Criado em `trustlife-brain/` no padrão Karpathy LLM Wiki ([gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)). É a fonte única de verdade para **três leitores** (em ordem de prioridade):

1. **Vendedores** — começam do zero, sem CRM/drive/planilha. Têm uma área de suporte guiada: trilha de onboarding (`treinamento/onboarding/` com 8 módulos) + cheatsheets mobile + playbook de objeções + glossário.
2. **CEO** — `dashboards/ceo.md` via Dataview: pipeline por estágio, top objeções, operadoras com issues, decisões da semana, clientes em risco. Uma página, o que importa hoje.
3. **Vex e Lex-Saude** — contexto de runtime via RAG. Cada página é um chunk estruturado (frontmatter com `type`, `operadora`, `produto`, `stage`).

### Arquitetura em 3 camadas
- `.sources/` — fontes brutas, imutáveis, append-only (tabelas PDF, circulares ANS, transcripts Fathom, prints de WhatsApp).
- Pastas-âncora (`operadoras/`, `produtos/`, `icp/`, `objecoes/`, `casos/`, `clientes-chave/`, `cheatsheets/`, `treinamento/`, `decisoes/`, `glossario/`, `dashboards/`) — conhecimento destilado por humanos e LLMs.
- `trustlife-brain/CLAUDE.md` — schema (o "key configuration file" de Karpathy). Único arquivo que define estrutura. Versionado (`0.1.0` hoje).

### Treinamento de funcionários — sem LMS paralelo
O wiki **é** o material de treinamento. Onboarding = ler do módulo 01 ao 08, responder os blocos `## Verificação` de cada página, CEO valida. Casos reais vencidos/perdidos viram lições em `casos/`, e os genéricos são promovidos para `treinamento/cenarios-reais/`. O material cresce com a operação, sem esforço paralelo.

### Storage
Repositório Git privado como fonte de verdade. Obsidian desktop/mobile apontado no clone local serve como viewer/editor/Dataview runtime. Obsidian Sync opcional entre máquinas do CEO. Vex/Lex consomem via RAG sobre o repo clonado em servidor.

### Como ligar com o Vex
- **Query**: Vex busca por frontmatter (`type`, `tags`, `operadora`) + semântica. Cita o caminho da página usada.
- **Ingest automático**: ao fechar uma conversa, Vex cria `casos/YYYY-MM-DD__deal-id__slug.md` como `draft`. CEO revisa e promove para `published`.
- **Promoção para objeção**: se uma objeção aparece 3+ vezes em casos, Vex propõe página em `objecoes/` como `draft`.
- **Log**: toda ação automática appenda linha no `log.md`.

### Ownership
CEO é a fonte única de verdade. `operadora`, `produto`, `icp`, `cheatsheet`, `treinamento`, `decisao`, `cliente-chave`, `glossario` só publicam após revisão do CEO. Lex-Saude propõe mudanças em `operadora`/`objecao` via PR. Vex só publica `caso` como `draft`.

### Não é
Não é CRM (estado de deal vive no Postgres do Vex). Não é base transacional. Não é repositório de código. Se aparecer vontade de colocar dado mutável por lead aqui → vai pro Postgres.

### Arquivos já criados (v0.1)
- `trustlife-brain/CLAUDE.md` — schema completo
- `.templates/` — 9 templates (operadora, produto, icp, objecao, caso, cliente-chave, cheatsheet, treinamento, decisao)
- `index.md`, `log.md`
- READMEs seed: `operadoras/`, `produtos/`, `icp/`, `objecoes/`, `cheatsheets/`, `glossario/`, `treinamento/`, `decisoes/`
- `dashboards/ceo.md` com queries Dataview prontas

### Próximo movimento (bloqueio: depende do CEO)
1. Seed real: 3 operadoras, 5 produtos, 10 objeções, 1 ICP, 8 módulos de onboarding preenchidos.
2. Vendedor (ou CEO no papel de vendedor) tenta usar em cenário real.
3. Ajustar schema (bump 0.1.0 → 0.2.0).
4. Ligar ingest automático do Vex.

---

## 16. Histórico de revisões

| Data | Autor | Mudança |
|---|---|---|
| 2026-04-10 | Jhemyson + Claude | Criação inicial, refinando o PDF "Agentes de IA — Ciclo de Vendas 360°" para contexto Trustlife sobre o stack Dvelo/Vex |
| 2026-04-10 | Jhemyson + Claude | §15b adicionada: wiki `trustlife-brain` no padrão Karpathy LLM Wiki criado, cobrindo vendedores, CEO e agentes. Schema, 9 templates e seed de pastas em `trustlife-brain/` |

---

> **Relação com `PLANO-VEX.md`:** Este documento é uma **especialização vertical** do PLANO-VEX. O PLANO-VEX é o blueprint arquitetural genérico para o sistema de vendas Dvelo; este documento adapta o blueprint ao caso específico de corretagem B2B de planos de saúde. Os dois devem ser lidos em conjunto — conflito entre eles é resolvido em favor deste documento *apenas* no escopo Trustlife, e em favor do PLANO-VEX para decisões arquiteturais gerais.
