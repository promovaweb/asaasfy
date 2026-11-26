# 0002 — Sincronização com a documentação do Asaas

Status: done
Parent: [0001](0001-catalogo-multiconta-tui-mcp.md)
Depends on: none

## Goal

Gerar, a partir de https://docs.asaas.com, o catálogo de operações, a spec
OpenAPI única, as referências da skill e os guias em português, de forma
repetível e com relatório de mudanças.

## Behavior

1. `bun run sync:asaas` lê `reference/asaas/llms.txt` e
   `docs/português/llms.txt`; a indentação dá grupo e operação na
   referência, seção e guia nos guias.
2. Baixa com concorrência 6, três tentativas em 429 e 5xx, cache em
   `.cache/asaas-docs/`; `--refresh` ignora o cache.
3. Separa o texto da página do bloco `# OpenAPI definition`; junta paths,
   schemas e tags; schema repetido e diferente gera aviso e mantém o
   primeiro; `servers` final com produção e sandbox.
4. Converte o texto: `<Callout>` em blockquote com título, HTML do ReadMe em
   Markdown, links absolutos.
5. Grava `spec/catalog.json`, `spec/names.json`, `spec/asaas-openapi.json`,
   `spec/sync-report.json`, `spec/CHANGES.md`,
   `skills/asaasfy/references/api/<group>.md`,
   `skills/asaasfy/references/guias/<slug>.md`, índices `README.md` e
   `docs/asaas-commands.md`.
6. `--check` compara sem gravar e sai com 1 se houver diferença.
7. Página da referência sem bloco OpenAPI vira texto do grupo.

## Design

- `scripts/sync-asaas.ts` orquestra; `scripts/sync/` separa `fetch.ts`,
  `llms.ts`, `page.ts`, `merge.ts`, `names.ts`, `catalog.ts`, `render-*.ts`.
- Formato de `catalog.json` e `names.json`: seção Design da 0001, que é o
  contrato com o runtime.
- Saída determinística: chaves ordenadas, grupos e operações na ordem da
  documentação, `syncedAt` só muda quando o conteúdo muda.

## Tasks

- [x] Parser de `llms.txt` com hierarquia
- [x] Fetch com cache, concorrência e retry
- [x] Extração do texto e do bloco OpenAPI
- [x] Merge da OpenAPI com avisos
- [x] Nomes estáveis e confirm em `names.json`
- [x] Catálogo, relatório e `CHANGES.md`
- [x] Referências por grupo, guias e `docs/asaas-commands.md`
- [x] `--check` e `--refresh`
- [x] Sync real versionado

## Tests

Fixtures locais, sem rede: parser de `llms.txt`; extração; merge com schema
repetido; nomes preservados; colisão; `--check` com e sem diferença.
