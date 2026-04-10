# Base de Conhecimento (MemPalace)

A página Base de Conhecimento oferece busca semântica sobre seu código, documentação e conhecimento do projeto. Ela é alimentada pelo **[MemPalace](https://github.com/milla-jovovich/mempalace)**, um sistema de memória local open-source que indexa conteúdo em um banco de dados vetorial pesquisável.

> **GitHub:** [github.com/milla-jovovich/mempalace](https://github.com/milla-jovovich/mempalace) — Licença MIT, 27k+ estrelas

Tudo roda localmente — sem APIs externas, nenhum dado sai da sua máquina.

## Habilitando o MemPalace

O MemPalace é um recurso **opcional**. Quando você visitar a página Base de Conhecimento pela primeira vez, verá um botão "Habilitar MemPalace".

1. Vá para **Dashboard > Conhecimento**
2. Clique em **Instalar MemPalace**
3. Aguarde a instalação concluir (instala via pip)

**Requisitos:** Python 3.9+

A instalação adiciona o pacote `mempalace` e sua dependência `chromadb` (o motor de banco de dados vetorial).

## Como Funciona

O MemPalace organiza o conhecimento usando a metáfora de um "palácio da memória":

| Conceito | Descrição |
|---------|-------------|
| **Wing** | Um projeto ou categoria de alto nível (ex.: `evo-ai`, `docs`) |
| **Room** | Um tópico dentro de uma wing (ex.: `technical`, `architecture`, `decisions`) |
| **Drawer** | Um trecho de conteúdo (~800 caracteres) armazenado com metadados |

Quando você indexa um diretório, o MemPalace:

1. Escaneia todos os arquivos (respeitando o `.gitignore`)
2. Divide o conteúdo em trechos de ~800 caracteres
3. Classifica cada trecho em uma room com base no conteúdo e no caminho do arquivo
4. Armazena embeddings vetoriais no ChromaDB para busca semântica

Todos os dados são armazenados localmente em `dashboard/data/mempalace/`.

## Adicionando Fontes

Fontes são diretórios que você quer indexar — código de projetos, pastas de documentação, etc.

1. Vá para a aba **Fontes**
2. Informe o **caminho do diretório** (caminho absoluto na sua máquina)
3. Opcionalmente, defina um **label** (nome de exibição) e um **wing override** (nome de projeto personalizado)
4. Clique em **Adicionar**

O MemPalace apenas reprocessa arquivos que mudaram desde a última indexação, então reindexar é rápido.

## Indexação (Mineração)

Depois de adicionar fontes, clique no botão **Play** ao lado de uma fonte para indexá-la, ou use **Indexar Tudo** para processar tudo.

A mineração roda em segundo plano — você pode navegar para outra página e verificar o progresso na aba **Status**. O indicador de status mostra quando a mineração está ativa.

## Buscando

A aba **Buscar** oferece busca semântica em todo o conteúdo indexado:

1. Digite sua consulta em linguagem natural (ex.: "como funciona a autenticação")
2. Opcionalmente, filtre por **wing** (projeto) ou **room** (categoria)
3. Pressione Enter ou clique em **Buscar**

Os resultados mostram:
- O trecho de conteúdo correspondente
- Caminho do arquivo de origem
- Score de similaridade (maior = mais relevante)
- Tags de wing e room

A busca semântica encontra resultados pelo significado, não apenas pela correspondência de palavras-chave. Por exemplo, buscar "auth" também encontrará conteúdo sobre "login", "tokens de sessão" e "JWT".

## Permissões

| Permissão | Quem tem | O que permite |
|------------|-----------|----------------|
| `mempalace:view` | admin, operator, viewer | Ver status, fontes e buscar |
| `mempalace:manage` | admin | Instalar, adicionar/remover fontes, executar indexação |

## Endpoints da API

Todos os endpoints exigem autenticação e permissões apropriadas.

| Método | Endpoint | Descrição |
|--------|----------|-------------|
| `GET` | `/api/mempalace/status` | Status de instalação, estatísticas do palácio, status da mineração |
| `POST` | `/api/mempalace/install` | Instala o pacote MemPalace |
| `GET` | `/api/mempalace/sources` | Lista as fontes configuradas |
| `POST` | `/api/mempalace/sources` | Adiciona um novo diretório de fonte |
| `DELETE` | `/api/mempalace/sources/:idx` | Remove uma fonte pelo índice |
| `POST` | `/api/mempalace/mine` | Inicia a indexação (processo em segundo plano) |
| `GET` | `/api/mempalace/search?q=...` | Busca semântica com filtros opcionais `wing`, `room`, `n` |

## Integração com MCP

Para usuários avançados, o MemPalace também pode ser registrado como um servidor MCP para acesso direto do Claude Code:

```bash
claude mcp add mempalace -- python -m mempalace.mcp_server --palace dashboard/data/mempalace
```

Isso permite que o Claude consulte sua base de conhecimento diretamente durante as conversas.
