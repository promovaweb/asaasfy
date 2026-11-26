# 0007 — Skills `asaasfy` e `asaasfy-sync`

Status: in-progress
Parent: [0001](0001-catalogo-multiconta-tui-mcp.md)
Depends on: [0002](0002-sincronizacao-documentacao.md), [0005](0005-mcp.md)

## Goal

Ensinar agentes a operar o Asaas pelo Asaasfy, com todas as referências da
API, e a manter o projeto sincronizado com a documentação.

## Behavior

- `skills/asaasfy/SKILL.md`: instalação, contas nomeadas e escolha da conta
  (`--account`, `account` no MCP), quando usar CLI ou MCP, sandbox antes de
  produção, regras de dinheiro e `confirm`, paginação, erros, receitas
  (cobrança, assinatura, Pix, split, webhook, subconta) e mapa das
  referências.
- `skills/asaasfy/references/api/<group>.md` e `references/guias/` gerados
  pela 0002; referências escritas à mão: `contas.md`, `cli.md`, `mcp.md`,
  `erros.md`, `receitas.md`.
- `skills/asaasfy-sync/SKILL.md`: rodar `bun run sync:asaas`, ler
  `spec/CHANGES.md`, ajustar `names.json` e `confirm`, regenerar, rodar
  `bun run validate`, atualizar docs e changelog, publicar a versão.
- Instalação por `npx skills add promovaweb/asaasfy`.

## Tasks

- [x] SKILL.md e referências manuais da `asaasfy`
- [x] SKILL.md da `asaasfy-sync`
- [ ] `skills:check` reconhece as skills do projeto

## Tests

Frontmatter válido; todo link de referência resolve; nenhum segredo nos
exemplos.
