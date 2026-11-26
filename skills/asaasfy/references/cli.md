# CLI

## Forma dos commands

```text
asaasfy [-a <conta>] <grupo> <command> [argumentos de path] [options] [--json]
```

- Um command por operação da API. O grupo vem do path (`/v3/customers` é
  `customers`) e o command do método e da forma do path (`list`, `get`,
  `create`, `update`, `delete`, `restore`, `<sub-recurso>-<verbo>`). A lista
  completa está em `api/<grupo>.md` e em `asaasfy api operations`.
- Parâmetros de path são argumentos posicionais, na ordem do path:
  `asaasfy payments get pay_123`, `asaasfy payment-links images-get <linkId> <imageId>`.
- Parâmetros de query e campos do corpo são options em kebab-case:
  `dueDate` é `--due-date`, `cpfCnpj` é `--cpf-cnpj`.
- Filtros com colchetes na API perdem os colchetes: `paymentDate[ge]` é
  `--payment-date-ge`, `dateCreated[le]` é `--date-created-le`.
- Objetos e listas vão em JSON: `--split '[{"walletId":"…","percentualValue":10}]'`.
- `<command> --help` mostra o texto oficial da página, os parâmetros e o
  link da documentação.

## Options comuns

| Option | Efeito |
| --- | --- |
| `-a`, `--account <nome>` | escolhe a conta da execução (option global, vale antes do grupo) |
| `--body <json\|@arquivo\|->` | envia o corpo inteiro; prevalece sobre as options de campo; `-` lê de stdin |
| `--<campo> @arquivo` | envia arquivo em operações `multipart/form-data` (documentos, imagens) |
| `--offset`, `--limit` | paginação manual das listagens |
| `--all` | percorre todas as páginas e devolve `{ object: "list", totalCount, data }` |
| `--dry-run` | mostra conta, ambiente, método, URL, query e corpo, sem enviar e sem a chave |
| `--yes` | autoriza operação marcada com confirmação |
| `--json` | envelope `{ ok, command, data }` ou `{ ok, command, error }` |
| `--save-as <nome>` | só em `subaccounts create`: grava a chave da subconta criada como conta nomeada, sem mostrá-la |

## Confirmação

Operações que movem dinheiro, revertem valores ou apagam dados exigem
`--yes`. Sem ele, o plano vai para stderr e o processo sai com o código 10
(`CONFIRMATION_REQUIRED`), sem chamar a API. Quem confirma é a pessoa: mostre
o plano e repita com `--yes` só depois da aprovação. A lista das operações
marcadas está nas referências de cada grupo (linha "Exige confirmação").

## Saída

- Texto: listas em tabela com as colunas úteis de cada grupo e objetos em
  chave e valor por seção; valores em `R$ 129,90` e datas em `26/11/2026`.
  Progresso e avisos vão para stderr.
- Validação: campos obrigatórios, tipos e enums são conferidos antes do
  envio; um problema sai com o código 12 e a lista em `error.details.problems`.
- `--all` para em página repetida ou depois de 100 páginas
  (`asaasfy config set api.maxPages <n>` muda o limite).
- `--json`: em sucesso, `data` traz o corpo original do Asaas; em erro,
  `error` traz `code`, `name`, `message` e `details` (com os `errors` do
  Asaas quando houver).

## Família `api`

| Command | Uso |
| --- | --- |
| `api operations [--group <g>] [--search <texto>]` | lista o catálogo |
| `api describe <operação>` | contrato completo; aceita o id do catálogo (`criar-nova-cobranca`) ou `"<grupo> <command>"` |
| `api call <operação>` | executa pelo id, com `--path`, `--query` e `--body` em JSON |
| `api request <METHOD> <path>` | requisição livre para endpoint fora do catálogo, com `--query`, `--body`, `--dry-run`; métodos de escrita exigem `--yes` |

## Exemplos

```bash
asaasfy -a loja customers list --name Maria --json
asaasfy -a loja payments get pay_000000000001
asaasfy -a loja payments create --body @cobranca.json --json
asaasfy -a loja account-documents upload <id> --type IDENTIFICATION --document-file @rg.pdf
asaasfy -a loja financial-transactions list --start-date 2026-11-01 --finish-date 2026-11-30 --all --json
asaasfy -a loja api request GET /v3/myAccount/accountNumber
```

Nomes de options de upload e de sub-recursos variam por operação: confira
sempre em `<command> --help` ou em `api/<grupo>.md`.
