# MCP

`asaasfy mcp` sobe o servidor por stdio. A configuração nos clientes está em
`instalacao.md`.

## Tools do Asaasfy

| Tool | Argumentos | Retorno |
| --- | --- | --- |
| `accounts_list` | nenhum | contas com nome, ambiente, rótulo, padrão e chave mascarada; nunca a chave |
| `account_info` | `account?` | dados comerciais, saldo, status de aprovação, wallet id e taxas |
| `asaas_operations_search` | `search?`, `group?`, `method?`, `offset?`, `limit?` | até 20 operações por chamada (padrão), com id, grupo, command, método, path, resumo e `confirm`; pagine com `offset` |
| `asaas_operation_describe` | `operation` (id do catálogo ou `"<grupo> <command>"`) | contrato completo: parâmetros, corpo, respostas, texto oficial, guias |
| `asaas_<grupo>` | `operation`, `account?`, `path?`, `query?`, `body?`, `all?`, `dryRun?`, `confirm?` (e `saveAs?` em `asaas_subaccounts` com `create`) | corpo da resposta do Asaas, ou o plano |
| `asaas_request` | `method`, `path`, `account?`, `query?`, `body?`, `dryRun?`, `confirm?` | requisição livre |

Há uma tool `asaas_<grupo>` para cada um dos 34 grupos, com hífen trocado por
sublinhado: `asaas_payments`, `asaas_pix_transactions`,
`asaas_mobile_phone_recharges`. O campo `operation` aceita os mesmos nomes de
command do CLI (`create`, `list`, `pix-qr-code-get`). A descrição de cada tool
lista as operações do grupo com método, path, resumo e se pedem
confirmação, então dá para escolher sem chamar o describe.

Antes de enviar, o Asaasfy confere campos obrigatórios, tipos e valores de
enum. Um problema volta como `VALIDATION` com a lista em
`details.problems`, sem chamar a API. Dados de cartão e segredos nunca
aparecem no plano nem nas respostas.

## Argumentos

- `path`: objeto com os parâmetros de path pelo nome da API
  (`{ "id": "pay_123" }`).
- `query`: objeto com os nomes originais da API, inclusive colchetes
  (`{ "paymentDate[ge]": "2026-11-01", "status": "RECEIVED" }`).
- `body`: o corpo JSON da operação, com os nomes da API.
- `all`: em listagens, percorre todas as páginas.
- `dryRun`: devolve o plano sem enviar.
- `confirm`: obrigatório (`true`) nas operações marcadas. Sem ele, a tool
  devolve o plano e não chama a API. Mostre o plano à pessoa e chame de novo
  com `confirm: true` só depois da aprovação.
- Upload em operações multipart: o arquivo vai como conteúdo base64 no campo
  correspondente do `body`; confira o contrato com
  `asaas_operation_describe`.

Tools de grupos com operações de escrita levam `destructiveHint`; grupos só
de leitura levam `readOnlyHint`.

## Exemplo

```json
{ "name": "asaas_payments", "arguments": {
  "account": "loja-sandbox", "operation": "list",
  "query": { "status": "OVERDUE", "dueDate[le]": "2026-11-30" }, "all": true } }
```

## Resources

| URI | Conteúdo |
| --- | --- |
| `asaasfy://catalog` | catálogo completo em JSON |
| `asaasfy://operation/{id}` | contrato de uma operação |
| `asaasfy://guide/{slug}` | guia oficial em Markdown |

## Erros

Erro da API volta com `isError: true`, a mensagem com as descrições do
Asaas e o nome da família (`AUTHENTICATION`, `VALIDATION`, `RATE_LIMIT`,
`SERVICE`, `NOT_FOUND`). Detalhes em `erros.md`.
