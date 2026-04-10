# Usuários e Papéis

O Dvelo IA usa um sistema de controle de acesso baseado em papéis (RBAC). Todo usuário tem exatamente um papel, e cada papel define quais recursos o usuário pode acessar e quais ações pode executar.

## Papéis Padrão

Três papéis embutidos vêm com toda instalação:

| Papel | Descrição |
|------|-------------|
| **admin** | Acesso total a todos os recursos e ações |
| **operator** | Pode visualizar e executar (rodar rotinas, usar o chat, gerenciar serviços), mas não pode gerenciar usuários, auditoria ou configuração |
| **viewer** | Acesso somente leitura a dashboards, relatórios, memória e skills |

Papéis embutidos não podem ser deletados, mas você pode criar papéis customizados com qualquer combinação de permissões.

### Comparação de Permissões

| Recurso | admin | operator | viewer |
|----------|-------|----------|--------|
| chat | view, execute, manage | view, execute | -- |
| services | view, execute, manage | view, execute | view |
| systems | view, execute, manage | view, execute | view |
| integrations | view, execute, manage | view, execute | view |
| reports | view, manage | view | view |
| agents | view, manage | view | view |
| memory | view, manage | view | view |
| skills | view, manage | view | view |
| costs | view, manage | view | view |
| config | view, manage | view | view |
| users | view, manage | -- | -- |
| audit | view | -- | -- |
| files | view, manage | view | view |
| templates | view | view | view |
| routines | view, execute | view, execute | view |
| scheduler | view, execute | view, execute | view |

## Criando Usuários

### Pelo Dashboard

1. Navegue até **Users** na barra lateral (requer permissão `users:manage`)
2. Clique em **Add User**
3. Preencha:
   - **Username** (único, usado para login)
   - **Email** (opcional)
   - **Display name** (mostrado na UI)
   - **Password** (mínimo de 8 caracteres, com hash via bcrypt)
   - **Role** (selecione entre os papéis disponíveis)
4. Clique em **Create**

O novo usuário pode fazer login imediatamente na URL do dashboard.

### Primeiro Usuário (Setup Wizard)

O primeiro usuário é criado durante o assistente de setup, quando o dashboard inicia com um banco de dados vazio. Esse usuário é sempre atribuído ao papel `admin`.

## Papéis Customizados

### Criando um Papel Customizado

1. Vá para **Roles** na barra lateral
2. Clique em **Create Role**
3. Informe um **nome** e uma **descrição**
4. Use a matriz de permissões para alternar ações por recurso
5. Clique em **Save**

![Roles permission matrix](../imgs/doc-roles.png)

### Matriz de Permissões

Cada célula da matriz é uma combinação de recurso + ação:

**Recursos** (16 no total):
`chat`, `services`, `systems`, `integrations`, `reports`, `agents`, `memory`, `skills`, `costs`, `config`, `users`, `audit`, `files`, `templates`, `routines`, `scheduler`

**Ações** (3 tipos):
- **view** -- ler dados, ver páginas
- **execute** -- rodar rotinas, usar o chat, iniciar/parar serviços
- **manage** -- criar, atualizar, deletar (usuários, configuração, arquivos de memória)

Nem todos os recursos suportam todas as ações. Por exemplo, `audit` só suporta `view` e `templates` só suporta `view`.

### Exemplo: Papel "Finance Viewer"

Um papel que só pode ver relatórios financeiros e custos:

```json
{
  "reports": ["view"],
  "costs": ["view"],
  "integrations": ["view"]
}
```

### Exemplo: Papel "Community Manager"

Um papel que pode executar rotinas de comunidade e visualizar relatórios:

```json
{
  "reports": ["view"],
  "routines": ["view", "execute"],
  "services": ["view"],
  "integrations": ["view"],
  "memory": ["view"]
}
```

## Como as Permissões São Aplicadas

Todo endpoint da API verifica permissões usando a função `has_permission(role, resource, action)`. Se o papel do usuário atual não incluir a permissão necessária, a API retorna `403 Forbidden`.

O frontend também usa permissões para renderizar condicionalmente itens da barra lateral e botões de ação -- se você não tiver `users:view`, a página Users não aparece na navegação.

## Trilha de Auditoria

Todas as ações relacionadas a usuários são registradas na trilha de auditoria:
- Criação e atualização de usuários
- Mudanças de papel
- Tentativas de login (bem-sucedidas e falhas)
- Mudanças de configuração (incluindo edições no `.env`)

Veja o log completo de auditoria em **Audit Log** na barra lateral (requer `audit:view`).
