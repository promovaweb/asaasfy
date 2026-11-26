# 0004 — Commands gerados do catálogo e família `api`

Status: done
Parent: [0001](0001-catalogo-multiconta-tui-mcp.md)
Depends on: [0002](0002-sincronizacao-documentacao.md), [0003](0003-contas-e-cliente-http.md)

## Goal

Um command por operação da API, sem código escrito à mão por endpoint, mais
`account info` e a família `api` para descobrir e chamar operações.

## Behavior

- `asaasfy <group> <command> [path args] [options]`: path params
  posicionais na ordem do path; query e corpo em options kebab-case; JSON
  para objetos e listas; `--body <json|@arquivo|->` prevalece; `--<campo>
  @arquivo` em multipart; `--offset`, `--limit`, `--all` nas listagens.
- Os filtros `paymentDate[ge]` e `dateCreated[le]` viram `--payment-date-ge` e `--date-created-le`. A query HTTP e o objeto `query` do MCP conservam os nomes originais.
- Operações com `confirm` pedem `--yes`; sem ele, plano e exit code
  `CONFIRMATION_REQUIRED`.
- `account info`: dados comerciais, saldo, status, wallet id e taxas.
- `api operations [--group] [--search]`, `api describe <op>`, `api call
  <op>`, `api request <METHOD> <path>`.
- `--help` de cada command mostra a descrição da página, parâmetros e o link
  da documentação.

## Design

`src/asaas/catalog.ts` (importa `spec/catalog.json`), `src/asaas/execute.ts`,
`src/cli/commands/asaas-generated.ts` registra os commands no registry a
partir do catálogo; `account.ts` e `api.ts` à parte. OpenCLI e
`docs:check` reconhecem os commands gerados (`docs/asaas-commands.md`).

## Tasks

- [x] Catálogo em runtime (busca e describe)
- [x] Execução: path, query, corpo, multipart, confirmação
- [x] Registro dos commands gerados com help completo
- [x] `account info`
- [x] Família `api`
- [x] OpenCLI e docs:check com os commands gerados

## Tests

Command gerado com path param, query e corpo; `--body @arquivo`;
confirmação sem e com `--yes`; `api describe`; `api request` com dry-run.
