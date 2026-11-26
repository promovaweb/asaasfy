# 0003 — Contas nomeadas e cliente HTTP

Status: done
Parent: [0001](0001-catalogo-multiconta-tui-mcp.md)
Depends on: none

## Goal

Guardar várias contas do Asaas no cofre com nome escolhido pela pessoa,
resolver a conta de cada execução e falar com a API com erros claros.

## Behavior

- Credencial `account.<name>` com JSON `{ apiKey, environment, label,
  addedAt }`; nome `[a-z0-9][a-z0-9_-]{0,47}`.
- Ambiente pelo prefixo (`$aact_prod_`, `$aact_hmlg_`) ou `--environment`.
- Resolução: `--account`/`-a`, `ASAASFY_ACCOUNT`, `accounts.default`, única
  conta; sem nenhuma, exit code de uso listando as contas.
- `accounts add|list|show|use|rename|remove|test` conforme a 0001;
  primeira conta vira padrão; remover a padrão limpa o setting.
- Máscara: prefixo visível, quatro últimos caracteres, `…` no meio.
- Cliente: header `access_token`, `User-Agent`, timeout do setting; base por
  ambiente; `ASAASFY_API_BASE` para testes.
- Erros `{ errors: [{ code, description }] }` mapeados por status (401, 404,
  400/422, 429 com `Retry-After`, 5xx); corpo original em `details`.
- `--all` pagina por `offset` até `hasMore: false`; multipart para upload;
  `--dry-run` sem a chave.

## Design

`src/asaas/accounts.ts`, `src/asaas/client.ts`, settings em
`src/config/settings.ts`, famílias de erro em `src/app/errors.ts` e
`exit-codes.ts`, commands em `src/cli/commands/accounts.ts`.

## Tasks

- [x] Cofre `account.<name>`, validação e máscara
- [x] Resolução da conta e option global `--account`
- [x] Commands `accounts *`
- [x] Cliente HTTP com erros, paginação, multipart e dry-run
- [x] Settings `accounts.default`, `api.timeoutMs`, `api.userAgent`

## Tests

Add com inferência; chave recusada (Bun.serve); resolução nas quatro fontes;
erro sem conta; máscara; erros por status; `--all` com três páginas;
multipart; dry-run sem chave.
