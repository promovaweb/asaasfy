---
name: asaasfy-sync
description: Sincroniza o Asaasfy com a documentação oficial do Asaas (docs.asaas.com) e propaga a mudança para o catálogo, os commands do CLI, as tools do MCP, o explorador da TUI e as referências da skill asaasfy, até a release. Use quando a pessoa pedir para atualizar, sincronizar ou varrer a documentação do Asaas; quando o Asaas lançar endpoint, parâmetro, campo, evento ou guia novo; quando uma operação citada não existir no catálogo do Asaasfy ou divergir da API; quando pedir para conferir se o Asaasfy está em dia com a API; ou quando citar asaasfy-sync.
---

# Sincronizar o Asaasfy com a documentação do Asaas

O catálogo do Asaasfy (`spec/catalog.json`) sai da documentação oficial, e
dele saem os commands, as tools MCP, o explorador da TUI e as referências da
skill `asaasfy`. Sincronizar é rodar o script, revisar o que mudou, ajustar o
que é escolha humana e publicar uma versão. Esta skill roda dentro do
repositório `promovaweb/asaasfy`.

## Fontes

| Fonte | Uso |
| --- | --- |
| `https://docs.asaas.com/reference/asaas/llms.txt` | índice da referência: grupos e operações |
| `https://docs.asaas.com/docs/português/llms.txt` | índice dos guias em português |
| página `.md` de cada item | texto da página e bloco `# OpenAPI definition` |

## O que o script gera

| Arquivo | Conteúdo |
| --- | --- |
| `spec/catalog.json` | uma entrada por operação; o binário embute este arquivo |
| `spec/names.json` | grupo, command e `confirm` de cada `operationId`; preservado entre sincronizações |
| `spec/asaas-openapi.json` | OpenAPI única, com paths e schemas de todas as páginas |
| `spec/sync-report.json`, `spec/CHANGES.md` | o que entrou, saiu e mudou, e os avisos de merge |
| `skills/asaasfy/references/api/<grupo>.md` | referência completa de cada grupo |
| `skills/asaasfy/references/guias/` | guias em português |
| `docs/asaas-commands.md` | tabela de todos os commands gerados |

Os arquivos `skills/asaasfy/SKILL.md` e as referências escritas à mão
(`contas.md`, `cli.md`, `mcp.md`, `erros.md`, `receitas.md`,
`instalacao.md`) não são gerados. Atualize-os à mão quando a mudança pedir.

## Fluxo

1. **Conferir o estado.** `git status --short` limpo ou com mudanças
   conhecidas. Anote a versão atual em `package.json`.
2. **Medir a diferença.** `bun run sync:asaas -- --check --refresh`. O
   comando baixa tudo de novo, compara sem gravar e sai com 1 quando há
   diferença. Saída 0 encerra o trabalho: o Asaasfy está em dia.
3. **Gravar.** `bun run sync:asaas -- --refresh`.
4. **Ler o relatório.** Abra `spec/CHANGES.md` e `spec/sync-report.json`.
   Para cada item, decida:

   | Mudança | O que fazer |
   | --- | --- |
   | operação nova | conferir o nome calculado em `names.json` (grupo e command em inglês, kebab-case, coerentes com o grupo); conferir `confirm` |
   | operação removida | registrar no `CHANGELOG.md` como mudança incompatível; procurar o command em `skills/asaasfy/references/receitas.md` e nos testes |
   | operação alterada | ler o diff do catálogo; campo obrigatório novo ou enum alterado vai para o changelog |
   | grupo novo | conferir o slug; acrescentar a linha no mapa de `skills/asaasfy/SKILL.md` e o cartão na TUI quando fizer sentido |
   | guia novo ou alterado | ver se muda uma regra citada em `skills/asaasfy/SKILL.md` ou em `receitas.md` |
   | aviso de schema divergente | aceitar quando o primeiro schema cobre o uso; senão, registrar no relatório da versão |

5. **Ajustar nomes e confirmação.** Edite `spec/names.json` à mão e rode o
   sync de novo para regenerar. Além de uma entrada por `operationId`, o
   arquivo tem três campos de controle:

   | Campo | Uso |
   | --- | --- |
   | `aliases` | nomes antigos de commands que continuam funcionando quando duas páginas descrevem a mesma rota; o catálogo guarda uma operação por método e path |
   | `confirmExceptions` | operações que fogem da regra automática de confirmação, com o motivo; o sync falha se uma rota de dinheiro ficar sem `confirm` fora desta lista |
   | `acceptedWarnings` | avisos de merge já revisados; o `--check` só aponta avisos novos |
 Regra de `confirm`: `true` em todo
   `DELETE` e em toda operação que move dinheiro, reverte valor, cancela,
   cobra cartão, abre negativação ou consulta paga (Serasa). O sync aplica a
   regra sozinho às operações novas (`requiresConfirmation` em
   `scripts/sync/names.ts`). Colisão de nome no
   mesmo grupo é erro do sync e se resolve neste arquivo.
6. **Testar.** `bun run validate` (typecheck, testes, skills, OpenCLI, docs e
   build). Quando o registry de commands mudar, `bun run opencli` antes, e
   revise o diff de `docs/opencli.json`.
7. **Conferir os três modos com uma operação nova.**

   ```bash
   bun run dev -- api describe <operationId>
   bun run dev -- <grupo> <command> --help
   bun run dev -- -a <conta-sandbox> <grupo> <command> --dry-run ...
   bun run dev -- mcp --list
   ```

8. **Atualizar a documentação.** `CHANGELOG.md` com as operações novas,
   removidas e alteradas; referências escritas à mão quando a regra mudou.
9. **Publicar.** Versão nova em `package.json`: patch para texto e guias,
   minor para operação ou grupo novo, major para operação removida ou
   campo obrigatório novo que quebre chamadas. Tag, GitHub Release com os
   binários e, no Hub da Promovaweb, gitlink, versão, changelog, tag e
   release do Hub. O fluxo completo está em `docs/release.md`.

## Regras

- O script é a única forma de alterar `spec/catalog.json`,
  `spec/asaas-openapi.json` e os arquivos gerados. Mudança à mão nesses
  arquivos se perde na próxima sincronização.
- `spec/names.json` é a exceção: é gerado na primeira vez e depois editado à
  mão. O script nunca renomeia uma operação que já está nele.
- Nunca troque o nome de um command existente sem registrar a quebra no
  changelog: scripts e agentes dependem dele.
- O cache fica em `.cache/asaas-docs/`, fora do Git. `--refresh` ignora o
  cache; use sempre que o objetivo for atualizar.
- Página que falha no download aparece no relatório. Não publique com página
  faltando: rode de novo ou investigue.
- Só Bun no repositório. Nada de Python ou Node em scripts.
