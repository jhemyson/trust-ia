# Integração com Obsidian

O Obsidian é usado como o vault local para notas, base de conhecimento e gerenciamento de workspace. O Claude interage com o Obsidian via uma CLI que se comunica com a instância do Obsidian em execução.

## Configuração

### 1. Instalar o Obsidian

Baixe e instale em [obsidian.md](https://obsidian.md). Abra seu vault.

### 2. Garantir Que a CLI Está Disponível

A CLI `obsidian` deve estar instalada e acessível pelo terminal. Rode:

```bash
obsidian help
```

Se funcionar, a integração está pronta. Nenhuma variável `.env` é necessária.

## Comandos Disponíveis

A skill `obs-obsidian-cli` fornece interação com o vault:

| Comando | O que faz |
|---|---|
| `obsidian read file="Note"` | Lê uma nota pelo nome |
| `obsidian create name="Note" content="..."` | Cria uma nova nota |
| `obsidian append file="Note" content="..."` | Anexa conteúdo a uma nota |
| `obsidian search query="term" limit=10` | Busca no conteúdo do vault |
| `obsidian daily:read` | Lê a daily note de hoje |
| `obsidian daily:append content="..."` | Anexa conteúdo à daily note de hoje |
| `obsidian property:set name="key" value="val"` | Define propriedades do frontmatter |
| `obsidian tasks daily todo` | Lista tarefas diárias |
| `obsidian tags sort=count counts` | Lista tags com contagens |
| `obsidian backlinks file="Note"` | Mostra backlinks de uma nota |

## Skills Relacionadas

O Dvelo IA inclui várias skills específicas para o Obsidian:

| Skill | O que faz |
|---|---|
| `obs-obsidian-cli` | Operações principais do vault — ler, criar, buscar, gerenciar notas |
| `obs-obsidian-markdown` | Obsidian Flavored Markdown — wikilinks, callouts, embeds, propriedades |
| `obs-json-canvas` | Cria e edita arquivos `.canvas` (nós, arestas, grupos) |
| `obs-obsidian-bases` | Cria e edita arquivos `.base` (visões de banco de dados, filtros, fórmulas) |
| `obs-defuddle` | Extrai markdown limpo de páginas web usando a CLI do Defuddle |

## Principais Recursos

- **Targeting de arquivo:** Use `file=<name>` (estilo wikilink) ou `path=<path>` (caminho exato a partir da raiz do vault)
- **Targeting de vault:** Use `vault="Name"` para mirar um vault específico
- **Modo silencioso:** Adicione a flag `silent` para evitar que arquivos abram na UI
- **Clipboard:** Adicione `--copy` para copiar a saída para o clipboard
- **Desenvolvimento de plugins:** Suporta recarregar plugins, executar JavaScript, capturar erros e tirar screenshots
