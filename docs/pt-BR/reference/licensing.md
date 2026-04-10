# Licenciamento

## Visão Geral

O Dvelo IA inclui um sistema de licenciamento leve e com privacidade em primeiro lugar. No primeiro setup, sua instância se registra uma única vez no servidor da Dvelo. Só isso — sem heartbeats, sem monitoramento, sem pings periódicos.

## Como Funciona

### Registro

No primeiro setup (`make setup`), sua instância é silenciosamente registrada no servidor de licensing da Dvelo. Isso acontece uma única vez, automaticamente em segundo plano — você não precisa inserir uma license key nem criar conta.

O registro cria um `instance_id` único para a sua instalação com base na impressão digital de hardware da sua máquina. Esse ID é armazenado localmente no seu banco de dados.

### Quais Dados São Enviados (Uma Única Vez)

| Campo | Descrição |
|-------|-------------|
| `instance_id` | Identificador único desta instalação (hash SHA-256 de hostname + MAC) |
| `email` | E-mail do administrador (do setup) |
| `name` | Nome do administrador (do setup) |
| `version` | Versão do Dvelo IA |
| `geo` | Localização aproximada (país/cidade pelo IP, no momento do registro) |

### O Que Ele NÃO Faz

- **Sem heartbeats.** Após o registro, o sistema nunca mais se comunica com o servidor.
- **Sem monitoramento.** Sem rastreamento de uptime, sem telemetria de uso, sem pings periódicos.
- **Sem feature gates.** Se o servidor de licensing estiver inacessível, tudo continua funcionando. Não há limitações, expiração nem modo degradado.
- **Sem dados do workspace.** Seus arquivos, conversas, memória de agentes, dados financeiros e integrações nunca são transmitidos.
- **Sem kill switch.** O servidor não pode desabilitar remotamente a sua instância.

## Free Tier

O Dvelo IA vem com um free tier sem limitações. Todos os agentes, skills, rotinas e recursos do dashboard estão disponíveis sem pagar nada.

O registro existe apenas para ajudar a Dvelo a entender a adoção — quantas instâncias existem e onde — o que orienta as prioridades de desenvolvimento.

## API de Licensing

O servidor de licensing expõe uma API que a skill `int-licensing` consulta para obter dados agregados de telemetria. Ela é usada pelas rotinas diárias e semanais de licensing para gerar relatórios de crescimento open source:

- Total de instâncias registradas
- Distribuição geográfica
- Taxas de adoção por versão

Esses relatórios ajudam a acompanhar a saúde e o crescimento do ecossistema open source.

## Configuração

O licensing é configurado automaticamente durante o `make setup`. Você não precisa configurar nada manualmente.

Para verificar o status do seu licensing, use a página de Integrações do dashboard ou execute:

```bash
make licensing
```
