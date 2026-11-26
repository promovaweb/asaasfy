# 0001 — Catálogo sincronizado, multiconta, commands gerados, TUI, MCP e skills

Status: in-progress
Role: guarda-chuva da 0.1.0; o trabalho se divide nas specs 0002 a 0007

## Goal

Entregar a versão 0.1.0 do Asaasfy: 100% das operações da API do Asaas no
CLI, no MCP e no explorador da TUI, a partir de um catálogo gerado da
documentação oficial; contas nomeadas no cofre com escolha por `--account`;
TUI com a conta ativa, as credenciais e as listas principais; skills
`asaasfy` e `asaasfy-sync` em `skills/`.

## Behavior

### Sincronização (`bun run sync:asaas`)

1. Lê `https://docs.asaas.com/reference/asaas/llms.txt` (referência) e
   `https://docs.asaas.com/docs/português/llms.txt` (guias em português).
   Cada linha `- [Título](url.md)` é uma página; a indentação dá a hierarquia
   (grupo e operação na referência, seção e guia nos guias).
2. Baixa cada página com concorrência limitada (6), retry com espera em
   429 e 5xx (3 tentativas) e cache em `.cache/asaas-docs/` (fora do Git)
   com `--refresh` para ignorar o cache.
3. Em cada página de referência, separa o texto da página (Markdown antes
   de `# OpenAPI definition`) do bloco JSON OpenAPI. Junta todos os blocos:
   `paths` por path e método, `components.schemas` por nome (schema repetido
   com conteúdo diferente gera aviso no relatório e mantém o primeiro),
   `tags` únicas. O `servers` final lista produção e sandbox.
4. Converte o texto das páginas: `<Callout>` vira blockquote com o título,
   tags HTML de ReadMe viram Markdown, links relativos ficam absolutos.
5. Gera `spec/catalog.json`, `spec/names.json`, `spec/asaas-openapi.json`,
   `spec/sync-report.json`, `spec/CHANGES.md`, as referências por grupo em
   `skills/asaasfy/references/api/` e os guias em
   `skills/asaasfy/references/guias/`, com um `README.md` de índice em cada
   pasta.
6. `--check` compara o resultado com os arquivos versionados, imprime o
   resumo (operações novas, removidas, alteradas; guias novos e alterados) e
   sai com 1 quando há diferença, sem gravar.
7. Página sem bloco OpenAPI na referência é registrada no relatório como
   página de grupo (texto do grupo), não como operação.

### Contas

- `accounts add <name>`: lê a chave por prompt sem eco ou por stdin
  (`--stdin`), `--environment production|sandbox` opcional (padrão: pelo
  prefixo; sem prefixo conhecido, exige a option), `--label`, `--default`.
  Confere com `GET /v3/myAccount/commercialInfo` salvo `--no-verify`; chave
  recusada sai com exit code de autenticação e não grava. Nome repetido pede
  `--force`.
- A primeira conta cadastrada vira a padrão.
- `accounts remove` da conta padrão limpa `accounts.default`.
- Saída de `accounts list --json`: `[{ name, environment, label, default,
  maskedKey, addedAt }]`. Chave mascarada: prefixo `$aact_prod_` ou
  `$aact_hmlg_` visível, quatro últimos caracteres, o resto em `…`.

### Requisições

- Header `access_token: <apiKey>`, `Content-Type: application/json` (ou
  multipart), `User-Agent` do setting.
- Erro do Asaas (`{ errors: [{ code, description }] }`) vira erro do binário
  com as descrições na mensagem e o corpo original em `details`; 401 → exit
  code de autenticação, 404 → não encontrado, 400/422 → validação, 429 →
  limite (com `Retry-After` quando houver), 5xx → serviço.
- `--all` em listagens percorre `offset` até `hasMore: false` e devolve
  `{ object: "list", totalCount, data: [...] }`.
- `--dry-run` imprime `{ account, environment, method, url, query, body }`
  com a chave omitida.

### Confirmação

O catálogo marca `confirm: true` nas operações que movem dinheiro ou apagam
dados: método `DELETE`; `POST` em transferências, Pix enviado (QR Code e
chave), pagamento de contas, recargas, antecipações, estornos, saques e
qualquer operação cujo path termine em `/refund`, `/pay`, `/cancel`,
`/anticipate` ou similares. A lista final fica em `spec/names.json`
(campo `confirm`), revisável à mão. CLI sem `--yes` e MCP sem `confirm: true`
devolvem o plano e o exit code `CONFIRMATION_REQUIRED`.

### TUI

Segue `TUI.md` do Hub e as regras do `CLAUDE.md` deste repositório (paleta
ANSI, `Tab`, `shortcutBadge`). Telas e teclas conforme `CLISPEC.md`. Sem
conta cadastrada, a Home mostra só o cartão Contas ativo e a faixa de
próximo passo aponta para cadastrar a primeira conta. Toda chamada à API é
assíncrona, com estado de carregamento, erro e vazio.

## Design

### Formato de `spec/catalog.json`

```jsonc
{
  "source": "https://docs.asaas.com",
  "syncedAt": "2026-11-25T00:00:00.000Z",
  "apiVersion": "3.0.0",
  "groups": [
    {
      "slug": "customers",            // command group, kebab-case, inglês
      "title": "Clientes",            // título da documentação
      "description": "…",             // texto da página do grupo
      "docUrl": "https://docs.asaas.com/reference/clientes"
    }
  ],
  "operations": [
    {
      "id": "criar-novo-cliente",     // operationId da documentação
      "group": "customers",
      "command": "create",            // verbo, kebab-case, inglês
      "title": "Criar novo cliente",
      "method": "POST",
      "path": "/v3/customers",
      "summary": "…",                 // primeira frase da página
      "description": "…",             // texto completo da página em Markdown
      "docUrl": "https://docs.asaas.com/reference/criar-novo-cliente",
      "pathParams": [{ "name": "id", "type": "string", "required": true, "description": "…" }],
      "queryParams": [{ "name": "offset", "type": "integer", "required": false, "description": "…", "enum": null, "default": null }],
      "requestBody": {
        "contentType": "application/json",   // ou multipart/form-data
        "schemaRef": "CustomerSaveRequestDTO",
        "required": ["name", "cpfCnpj"],
        "fields": [{ "name": "name", "type": "string", "required": true, "description": "…", "enum": null, "example": "John Doe" }]
      },
      "responses": [{ "status": "200", "description": "Ok", "schemaRef": "CustomerGetResponseDTO" }],
      "paginated": true,
      "confirm": false,
      "deprecated": false,
      "relatedGuides": ["criando-um-cliente"]
    }
  ]
}
```

Campos de corpo aninhados aparecem achatados um nível (`fields`) com
`type: "object"` ou `"array"` e o `schemaRef` do filho; o contrato completo
fica em `spec/asaas-openapi.json`.

### Nomes estáveis (`spec/names.json`)

`{ "<operationId>": { "group": "customers", "command": "create", "confirm": false } }`.
O sync preserva entradas existentes e só calcula nomes para operações
novas: grupo pelo primeiro segmento após `/v3/` (kebab-case; `myAccount` →
`my-account`); verbo por método e forma do path (`GET` coleção → `list`,
`GET /{id}` → `get`, `POST` coleção → `create`, `POST /{id}` → `update`,
`PUT` → `update`, `DELETE` → `delete`, `POST /{id}/restore` → `restore`,
sub-recursos → `<sub>-<verbo>`). Colisão de nome no mesmo grupo é erro do
sync, resolvido editando `names.json`.

### Código

| Camada | Arquivos |
| --- | --- |
| sync | `scripts/sync-asaas.ts`, `scripts/sync/*.ts` (fetch, parse, merge, names, render) |
| catálogo em runtime | `src/asaas/catalog.ts` (importa `spec/catalog.json`, busca, describe) |
| contas | `src/asaas/accounts.ts` (cofre `account.<name>`, resolução da conta, máscara) |
| HTTP | `src/asaas/client.ts` (base URL por ambiente, erros, paginação, multipart, dry-run) |
| execução | `src/asaas/execute.ts` (monta path, query e corpo a partir de args; confirmação) |
| CLI | `src/cli/commands/accounts.ts`, `account.ts`, `api.ts`, `asaas-generated.ts` (registra um command por operação lendo o catálogo) |
| MCP | `src/mcp/tools/accounts.ts`, `src/mcp/tools/asaas.ts` (uma tool por grupo, gerada), resources novos |
| TUI | `src/tui/screens/home.ts`, `account.ts`, `accounts.ts`, `payments.ts`, `customers.ts`, `explorer.ts` |

`--account` é option global registrada no parser. O registry de commands
gerado alimenta `--help`, `completion`, OpenCLI e `docs:check`; a doc dos
commands gerados sai em `docs/asaas-commands.md`, gerada pelo sync, para o
`docs:check` reconhecer cada command.

## Surface

Conforme `CLISPEC.md`: commands `accounts *`, `account info`, `api *` e um
command por operação; screens `home`, `account`, `accounts`, `payments`,
`customers`, `explorer`; tools `accounts_list`, `account_info`,
`asaas_<group>`, `asaas_operations_search`, `asaas_operation_describe`,
`asaas_request`; settings `accounts.default`, `api.timeoutMs`,
`api.userAgent`; exit code `CONFIRMATION_REQUIRED` novo se ainda não existir.

## Tasks

- [x] [0002](0002-sincronizacao-documentacao.md) sincronização com a documentação
- [x] [0003](0003-contas-e-cliente-http.md) contas nomeadas e cliente HTTP
- [x] [0004](0004-commands-gerados.md) commands gerados e família `api`
- [x] [0005](0005-mcp.md) servidor MCP
- [x] [0006](0006-tui.md) TUI
- [ ] [0007](0007-skills.md) skills `asaasfy` e `asaasfy-sync`
- [x] Docs embutidas, README, CONTRIBUTING, CHANGELOG
- [x] `bun run validate` verde

## Tests

- Sync: parser de `llms.txt` com hierarquia; extração do bloco OpenAPI;
  merge com schema repetido; nomes estáveis preservados; colisão detectada;
  `--check` com e sem diferença (fixtures locais, sem rede).
- Contas: add com inferência de ambiente, chave recusada (servidor local
  `Bun.serve`), resolução nas quatro fontes, erro sem conta, máscara.
- Client: mapeamento de erros por status, `--all` com três páginas,
  multipart, dry-run sem chave na saída.
- CLI: um command gerado com path param, query e corpo; `--body @arquivo`;
  confirmação sem e com `--yes`.
- MCP por stdio: `tools/list` contém uma tool por grupo do catálogo;
  chamada com `confirm` ausente devolve o plano; nenhuma resposta contém a
  chave.
- TUI: frames de Home sem conta e com conta, accounts e explorer nos
  tamanhos de referência.
