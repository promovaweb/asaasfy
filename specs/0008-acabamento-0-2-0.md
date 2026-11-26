# 0008 — Acabamento da 0.2.0: correções, saída legível e TUI com dados reais

Status: done
Depends on: [0001](0001-catalogo-multiconta-tui-mcp.md)

## Goal

Levar o Asaasfy do primeiro uso com conta real ao nível de produto
acabado: corrigir os defeitos achados no uso e na auditoria, tornar a saída
em texto legível, deixar a TUI bonita com dados reais e dar aos agentes
descrições que dispensam tentativa e erro.

## Achados do orquestrador (conta real, só leituras, 26/11/2026)

1. **Account: contagem de aprovações errada.** A tela conta o campo `id` de
   `/v3/myAccount/status` como estado (mostra `2/4 · 50%` e uma linha com o
   UUID), enquanto a Home mostra `3/4`. Os estados são só
   `commercialInfo`, `bankAccountInfo`, `documentation` e `general`.
2. **Account: despejo cru.** Chave e valor brutos, `null` à mostra, `city`
   em JSON. Esperado: blocos desenhados (identidade com CNPJ/CPF, telefone,
   CEP e endereço formatados em uma linha com cidade/UF; status com
   medidor e as quatro linhas nomeadas; saldo em destaque; wallet id; taxas
   resumidas em tabela: Pix, boleto, cartão à vista e parcelado,
   transferências TED e Pix, notificações), sem campos vazios.
3. **CLI: saída em texto é JSON cru.** Listagens imprimem um objeto JSON
   por linha; `account info` imprime blobs JSON. Esperado: listas em tabela
   com colunas úteis por grupo (id, nome ou descrição, valor em BRL,
   status com símbolo, datas), objetos em chave e valor achatado e
   legível, valores monetários formatados, `--json` intacto.
4. **Help global sem `-a, --account`** e com exemplos do template
   (`credentials set openai.api_key`, `config set output.format json`).
5. **Home em terminal grande:** os painéis de baixo esticam até o fim da
   tela vazios. Esperado: painéis do tamanho do conteúdo e o espaço extra
   com as últimas cobranças e o extrato recente.
6. **Ícones dos cartões invisíveis** em terminal sem Nerd Font. `TUI.md`
   pede ícone com reserva.
7. **Payments:** mostrar o nome do cliente (não só o id), descrição vazia
   vira `—` ou o tipo da cobrança, datas e valor líquido.
8. **Duplicatas do catálogo:** 4 rotas documentadas por duas páginas
   (`sandbox confirm-refund`/`fail-refund` são as páginas em inglês das
   mesmas rotas em português; `my-account bc-protege-*` e
   `opening-permission-*`). Decidir uma por rota no sync e registrar a
   escolha.
9. **`skills:check` não confere `skills/asaasfy` e `skills/asaasfy-sync`**
   (frontmatter, links internos, referências geradas presentes).
10. **`docs/README.md` com placeholders** do template.

## Achados da auditoria independente (Codex, 26/11/2026)

Numeração do relatório da auditoria. Gravidade entre parênteses.

| Nº | Achado | Lote |
| --- | --- | --- |
| 1 (alto) | diagnóstico HTTP do Bun (`BUN_CONFIG_VERBOSE_FETCH`) escreve a chave em stderr | F |
| 2 (alto) | plano e erros mostram número, CCV e token de cartão (`creditCard.*`, `creditCardToken`) | F |
| 3 (alto) | `invoices cancel`, `checkouts cancel`, `payment-dunnings cancel` sem confirmação | I |
| 4 (alto) | cadastros concorrentes perdem contas no cofre | F |
| 5 (alto) | a chave de uso único da subconta criada é descartada | F (núcleo e MCP), G (option do CLI) |
| 6 (alto) | `ASAASFY_API_BASE` aceita HTTP remoto e vale para produção | F |
| 7 (alto) | 200 com JSON inválido conta como conta verificada e como sucesso | F |
| 8 (alto) | `--all` sem detecção de página repetida nem limite | F |
| 9 (médio) | nove listagens paginadas sem `--all` (transferências e outras) | I |
| 10 (médio) | executor não valida obrigatórios, enum e tipos | F |
| 11 (médio) | prefixo da chave e `--environment` contraditórios aceitos | F |
| 12 (médio) | `credentials status` esconde cofre corrompido | F |
| 13 (médio) | uma seção com erro derruba `account info` inteiro | F (núcleo), H (TUI) |
| 14 (médio) | respostas MCP de descoberta grandes demais (95 kB na busca vazia) | F |
| 15 (médio) | descrições das tools MCP não distinguem operações próximas | F |
| 16 (médio) | texto das listas e de `account info` em JSON cru | G |
| 17 (médio) | detalhe de cobranças e contas some abaixo de 120 colunas | H |
| 18 (médio) | revelar a chave na TUI contradiz a regra geral | orquestrador: manter o `v` como exceção documentada |
| 19 (médio) | `skills:check` não confere as skills do projeto | I |
| 20 (médio) | duplicatas e avisos de merge do sync sem rota canônica | I |
| 21 (médio) | falha de rede encerra o sync sem relatório | I |
| 22 (baixo) | help sem exemplo e sem sugestão de command parecido | G |
| 23 (baixo) | completion sem nomes de conta | G |
| 24 (baixo) | `docs/README.md` com placeholders; tabela de erros incompleta | I (docs), orquestrador (skill) |
| 25 (baixo) | confirmação extra do Explorer em toda escrita | orquestrador: manter e documentar |
| 26 (melhoria) | caminho curto para `--version` | G |
| 27 (melhoria) | temas night/day e multisseleção do TUI.md | orquestrador: exceção pela regra Termfy (só ANSI); Account na matriz de quadros vai para H |

## Contratos entre lotes

- `getAccountInfo()` (src/asaas/accounts.ts) passa a devolver
  `{ name, environment, commercialInfo, balance, status, walletId, fees, errors }`:
  seção que falhou fica `null` e ganha `errors.<seção> = { code, name, message }`.
  O exit code do CLI é 0 quando pelo menos uma seção veio; o MCP marca
  `isError` só quando todas falharam.
- `saveSubaccountKey(response, name, options?)` (src/asaas/accounts.ts)
  grava a `apiKey` da resposta de `subaccounts create` como conta nomeada
  com o ambiente da conta que criou, valida o nome antes do envio e devolve
  `{ saved: true, account: <metadados sem a chave> }`. O CLI expõe
  `--save-as <nome>` em `subaccounts create`; o MCP, o argumento
  `saveAs` na tool `asaas_subaccounts` (operação `create`).
- `validateRequest(op, request)` (src/asaas/execute.ts) roda em CLI, MCP e
  TUI antes do plano e do envio e lança `VALIDATION` (exit 12) com a
  lista de problemas.
- `redactPlan(plan)` (src/asaas/execute.ts ou client.ts) remove valores de
  cartão e segredos por caminho; CLI, MCP e TUI usam só o plano redigido.
- Formatação de texto: novo `src/cli/render.ts`, usado pelos commands
  gerados, por `account info` e pela família `api`. BRL como
  `R$ 129,90`, datas civis `26/11/2026`; `--json` intacto.

## Tasks

- [x] F: segurança e correção do núcleo (1, 2, 4, 5, 6, 7, 8, 10, 11, 12, 13 núcleo) e MCP (5, 14, 15)
- [x] G: saída legível, help, completion, `--save-as` e caminho curto (16, 22, 23, 26, 5 CLI e achados 3 e 4 do orquestrador)
- [x] H: TUI com dados reais (achados 1, 2, 5, 6, 7 do orquestrador; 13 TUI, 17, Account na matriz)
- [x] I: sync e checagens (3, 9, 19, 20, 21, 24 docs e achado 8 do orquestrador): confirmação nos três `cancel`, `paginated` pelo `hasMore` da resposta, uma operação por rota com 4 aliases, retry de transporte com relatório `failed`, `skills:check` nas duas skills do projeto e `docs/README.md` sem placeholder
- [x] Orquestrador: exceções 18, 25 e 27 no CLAUDE.md, CLISPEC e docs; tabela de erros da skill; revisão de cada lote; validate; release 0.2.0

## Tests

Cada lote cobre seus achados com regressão: stderr do runtime com marcador
sintético, plano com dados de cartão, os três cancelamentos pelo catálogo
real, 24 processos cadastrando contas, JSON inválido na resposta, página
repetida, validação de enum e obrigatório, cofre truncado, seção parcial
de `account info`, captura da chave de subconta, tamanho da busca MCP,
saída em texto de lista e de objeto, sugestão de command, completion de
conta, frames da tela Account e do detalhe por Enter em 80×24.
