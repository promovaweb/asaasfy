# CLI

## Convenções

- `{{bin}} <command> [subcommand] [arguments] [options]`.
- Options aceitam `--key value` e `--key=value`. Não há agrupamento de flags
  curtas (`-abc`).
- `--` encerra a leitura de options; o que vem depois é argument.
- Options globais valem em qualquer posição, antes ou depois do command.
- Sem argumentos, em terminal interativo, o binário abre a TUI. Sem TTY,
  imprime o help e sai com exit code 2.
- Toda saída de dados vai para stdout. Avisos, progresso e erros em modo
  texto vão para stderr.
- Nomes de commands, subcommands, options, arguments, keys e campos de saída
  são em inglês. Mensagens do binário também.

## Options globais

| Option | Efeito |
| --- | --- |
| `-a`, `--account <name>` | Seleciona a conta para a execução. |
| `-h`, `--help` | Help do command atual. Exit code 0. |
| `-V`, `--version` | Imprime `{{bin}} <version>`. Exit code 0. |
| `--json` | Saída em JSON com envelope estável. Erros também saem em JSON, em stdout. |
| `--skill [topic]` | Documentação embutida. Topics: `cli`, `tui`, `mcp`, `config`, `exit-codes`, `reference`. |
| `--opencli` | Descrição OpenCLI 0.1 da árvore de commands em JSON. |
| `--no-color` | Desliga cores ANSI. `NO_COLOR=1` tem o mesmo efeito. |

## Saída em texto e em JSON

Texto é o padrão quando `output.format` em settings.json é `text`. Com
`--json`, ou com `output.format = json`, a saída segue este envelope:

```json
{ "ok": true, "command": "{{bin}} config get", "data": { "key": "tui.theme", "value": "terminal" } }
```

Em erro:

```json
{
  "ok": false,
  "command": "{{bin}} credentials get",
  "error": { "code": 4, "name": "CREDENTIALS", "message": "Credential \"x\" not found.", "details": { "name": "x" } }
}
```

O exit code do processo é sempre o mesmo de `error.code`. Um agente deve ler
os dois: o envelope para a mensagem, o code para a classe da falha.

## Texto legível

Sem `--json`, a saída é para leitura humana e nunca repete o JSON da API:

- listagens viram tabela alinhada, com colunas escolhidas por grupo do
  catálogo. `payments` mostra ID, cliente, status, vencimento e valor;
  `customers` mostra nome, ID, documento mascarado e e-mail; `transfers`
  mostra ID, data, status, destino resumido e valor; `subscriptions`,
  `installments`, `payment-links`, `pix`, `webhooks` e `subaccounts` têm
  colunas próprias. Grupo sem regra usa ID, nome ou descrição, status, valor
  e data quando existirem.
- o status vem com símbolo: `✓` para aprovado ou recebido, `✗` para
  recusado, vencido ou cancelado e `!` para o que ainda está pendente. O
  símbolo continua visível sem cor.
- valores monetários saem em BRL (`R$ 129,90`), datas civis saem como
  `26/11/2026` sem conversão de fuso e documentos aparecem mascarados nas
  listagens (`***.***.***-00`).
- objetos saem em chave e valor, com seção própria para cada objeto aninhado
  (`body`, `creditCard`, `split`). Campo vazio ou `null` é omitido; nenhum
  valor é JSON dentro de célula.
- a tabela se ajusta à largura do terminal, cortando as colunas mais largas
  com reticências. `--no-color` e `NO_COLOR=1` desligam as cores.
- o plano impresso antes de uma operação de confirmação usa o mesmo formato
  de seções, em vez de um bloco JSON.

`account info` em texto tem cinco seções: `Account` (nome, documento,
telefone, endereço em uma linha com cidade e UF, CEP), `Balance`, `Status`
(medidor e as quatro linhas `Commercial info`, `Bank account`,
`Documentation` e `General`, sem contar o `id` da conta), `Wallet` e `Fees`
(Pix, boleto, cartão à vista e parcelado, débito, TED, Pix de transferência e
notificações). Quando uma seção falha, ela mostra o erro e as demais
continuam; o comando só falha quando todas falham.


## Contas e API do Asaas

| Command | Uso |
| --- | --- |
| `accounts add <name>` | Lê a chave sem eco ou da primeira linha de stdin (`--stdin`), confere os dados comerciais e grava no cofre. |
| `accounts list` | Lista nomes, ambientes, rótulos, máscaras, datas e conta padrão. |
| `accounts show <name>` | Exibe uma conta. A opção local `--reveal` inclui o segredo. |
| `accounts use <name>` | Seleciona a conta padrão. |
| `accounts rename <from> <to>` | Troca o nome local e acompanha a seleção padrão. |
| `accounts remove <name> --yes` | Remove a credencial e limpa a seleção se ela era a padrão. |
| `accounts test [name]` | Consulta os dados comerciais para conferir a credencial. |
| `account info` | Busca dados comerciais, saldo, status, wallet id e taxas da conta selecionada. |
| `api operations` | Filtra o catálogo por `--group`, `--search` ou `--method`. |
| `api describe <operation>` | Mostra o contrato pelo id ou pelo grupo e command. `api describe listar-clientes` e `api describe customers list` consultam a mesma operação. |
| `api call <operation>` | Aceita objetos JSON em `--path` e `--query`, além de `--body`. |
| `api request <METHOD> <path>` | Envia uma requisição à origem da conta, com `--query` e `--body` opcionais. Métodos de escrita exigem `--yes`. |

No cadastro, `--label` define o rótulo, `--default` seleciona a conta, `--force` substitui uma entrada e `--no-verify` pula a consulta. Use `--environment production` ou `--environment sandbox` para definir o ambiente quando a chave não tem um prefixo reconhecido. A primeira conta vira a padrão.

Cada operação do catálogo tem um command. Por exemplo, `{{bin}} customers get cus_123 -a loja` consulta um cliente. Passe os parâmetros de path em ordem e use options em kebab-case para os campos de query e corpo. O help de cada command traz as options e a página oficial. O catálogo completo está em [Commands do Asaas](asaas-commands.md).

| Option | Efeito |
| --- | --- |
| `--body <json\|@arquivo\|->` | Substitui os campos de corpo individuais. O hífen lê JSON de stdin. |
| `--<campo> @arquivo` | Envia um arquivo em operações multipart. |
| `--offset`, `--limit`, `--all` | Definem a página inicial, seu tamanho e a coleta até a última página. |
| `--dry-run` | Mostra conta, ambiente, método, URL, query e corpo antes do envio. |
| `--yes` | Autoriza uma operação marcada no catálogo. A falta de confirmação devolve o plano e o código 10. |
| `--save-as <name>` | Só em `subaccounts create`: grava a chave de uso único da subconta como conta nomeada e devolve apenas os metadados. Exige que a requisição rode, então não combina com `--dry-run`. |

`subaccounts create --save-as cliente-x` salva a chave emitida no cofre com o
ambiente da conta que criou a subconta, valida o nome antes do envio e imprime
`Saved as cliente-x` com os metadados da conta. A chave não aparece no texto,
no `--json` nem no stderr.


## Commands do esqueleto

| Command | Função |
| --- | --- |
| `tui [--tab <tab>]` | Abre a TUI. Exige TTY. |
| `about` | Version, executable, runtime, platform e credits. |
| `config list\|get\|set\|unset\|path\|schema` | Preferências em settings.json. |
| `credentials set\|get\|list\|remove\|status\|clear\|rotate-key` | Cofre cifrado em credentials.json. |
| `mcp [--list]` | Servidor MCP via stdio, ou listagem do que ele registra. |
| `skill [topic]` | Mesmo efeito de `--skill`. |
| `skills install [--agent <ids>] [--global] [--dry-run]` | Instala as skills `asaasfy` e `asaasfy-sync` pelo `npx skills`. |
| `doctor` | Confere runtime, TTY, pasta, settings, chave e cofre. |
| `completion <shell>` | Gera script para `bash`, `zsh` ou `fish`. |

## Como adicionar um command

1. Copie `template/command/example.ts` para `src/cli/commands/<name>.ts`.
2. Preencha `name`, `description`, `arguments`, `options`, `examples` e
   `exitCodes`. Toda option precisa de `description`; é ela que aparece no
   `--help`, no `--skill` e no OpenCLI.
3. Implemente `run(ctx)` devolvendo `{ data, text }`. `data` é o que sai em
   `--json`; `text` é o que sai para humanos. Lance `AppError` (ou use
   `error.*`) para falhas previstas, com o exit code certo.
4. Registre o command em `src/cli/commands.ts`.
5. Rode `bun test`, `bun run opencli` e confira `docs/opencli.json`.

Segredos nunca entram por argument de linha de comando. Leia pelo stdin ou
por `readSecret()`; grave com `setCredential()`; recupere com
`getCredential()`, que encerra com exit code 4 quando o valor não existe.

## Skills dos agentes

`{{bin}} skills install` roda `npx -y skills add promovaweb/asaasfy` e instala
as skills `asaasfy` e `asaasfy-sync` nos agentes escolhidos. Sem `--agent`,
entram `claude-code`, `codex`, `antigravity-cli` e `opencode`; a option aceita
uma lista separada por vírgulas com os ids do `npx skills`. Sem `--global`, a
instalação vai para a pasta atual; com `--global` (`-g`), para a pasta do
usuário de cada agente. `--dry-run` imprime o comando sem rodar.

O progresso do `npx` vai para stderr, e stdout recebe só o resultado. Em
JSON, `data` contém `{ source, agents, global, command, dryRun }`. Sem
Node.js no `PATH`, o command encerra com exit code 6 e mostra o comando para
rodar à mão; falha do próprio `npx skills` encerra com 1.

## Diagnóstico e completion

`{{bin}} doctor` confere Bun 1.4.4 ou superior, TTY de stdin/stdout,
pasta de dados com 0700, leitura de settings.json, origem da master key,
decifragem do cofre, versão e plataforma. Cada linha usa ✓, ! ou ✗.
Em JSON, `data` contém `{ checks, ok }`; cada check tem `name`, `status`
e `detail`. Ausência de TTY ou de arquivos ainda não criados gera `warn`.
Uma verificação com `fail` produz exit code 3; as demais retornam 0.
O diagnóstico não cria arquivos nem mostra segredos.

`{{bin}} completion <shell>` imprime o script em stdout. O argument `shell`
aceita `bash`, `zsh` ou `fish`; subcommands, options locais e globais e valores
de enum vêm do registry. Com `--json`, `data` contém `{ shell, script }`.
O script Zsh usa `compdef` e `compadd`, sem `bashcompinit`.
Instale na sessão atual ou acrescente a linha ao arquivo de inicialização:

```bash
eval "$({{bin}} completion bash)"
eval "$({{bin}} completion zsh)"
# fish
{{bin}} completion fish | source
```

Além dos verbos e opções, o script completa valores dinâmicos chamando
`{{bin}} __complete <kind>` no momento da tecla `Tab`: nomes de conta para
`-a`/`--account` e para `accounts show`, `use`, `rename`, `remove` e `test`,
e ids de operação para `api describe` e `api call`. A chamada lê só os nomes
do cofre, nunca a chave, e responde vazio quando o cofre não abre.

`{{bin}} --version` e `{{bin}} -V` respondem antes de montar o registry,
carregar o catálogo e importar a documentação embutida, então a versão sai
sem o custo de inicialização dos demais commands. Um verbo errado recebe a
sugestão mais próxima (`Did you mean "list"?`) e o help do grupo certo.


`{{bin}} --skill reference` retorna somente a referência gerada, com
commands, arguments, options e exit codes. `skill reference` tem o mesmo
resultado, sem os capítulos da documentação.

## Filtros com colchetes

Nos commands gerados, `paymentDate[ge]` vira `--payment-date-ge` e `dateCreated[le]` vira `--date-created-le`. Por exemplo, `{{bin}} payments list --payment-date-ge 2026-11-01 --date-created-le 2026-11-25` envia os dois parâmetros com os nomes originais na query HTTP. Ao usar `api call --query` ou a tool MCP, escreva os nomes com colchetes no objeto JSON.

## Índice de operações por grupo

| Grupo | Commands |
| --- | --- |
| `customers` | create, list, get, update, delete, restore, notifications-list |
| `payments` | create, list, create-with-credit-card, capture-authorized, pay-with-credit-card, pay-with-card, billing-info-get, viewing-info-get, get, update, delete, restore, status-get, identification-field-get, pix-qr-code-get, receive-in-cash, undo-received-in-cash, simulate, limits-get |
| `lean-payments` | create, list, create-with-credit-card, capture-authorized, get, update, delete, restore, receive-in-cash, undo-received-in-cash |
| `payment-documents` | create, list, update, get, delete |
| `installments` | create, list, create-with-credit-card, get, delete, payments-list, payment-book-get, splits-update, payments-delete |
| `subscriptions` | create, list, create-with-credit-card, get, update, delete, credit-card-update, payments-list, payment-book-get, invoice-settings-create, invoice-settings-get, invoice-settings-delete, invoice-settings-update, invoices-list |
| `payment-links` | create, list, update, get, delete, restore, images-create, images-list, images-get, images-delete, images-set-main |
| `checkouts` | create, cancel |
| `credit-card` | tokenize, pre-authorization-config-update, pre-authorization-config-get |
| `anticipations` | get, create, list, simulate, configurations-update, configurations-get, limits-get, cancel |
| `refunds` | list, bank-slip-create, installment-create, lean-payment-create, payment-create |
| `chargebacks` | dispute, list, get |
| `splits` | paid-get, paid-list, received-get, received-list |
| `escrow` | default-create, finish, subaccount-update, subaccount-get, default-get, payment-get |
| `notifications` | update, batch-update |
| `credit-bureau-report` | create, list, get |
| `payment-dunnings` | create, list, simulate, get, history-list, partial-payments-list, eligible-payments-list, documents-upload, cancel |
| `invoices` | create, list, update, get, authorize, cancel |
| `fiscal-info` | municipal-options-list, update, get, services-list, nbs-codes-list, national-portal-update, federal-service-codes-list, operation-indicator-codes-list, tax-classification-codes-list, tax-situation-codes-list |
| `pix` | address-keys-create, address-keys-list, address-keys-get, address-keys-delete, static-qr-code-create, static-qr-code-delete, token-bucket-get, external-key-get |
| `pix-transactions` | pay-qr-code, decode-qr-code, get, list, cancel |
| `pix-automatic` | authorizations-create, authorizations-list, authorizations-get, authorizations-delete, payment-instructions-list, payment-instructions-get, payment-instructions-retry |
| `pix-recurring` | list, get, cancel, items-list, items-cancel |
| `transfers` | create, list, create-to-asaas-account, get, cancel |
| `bill` | create, list, simulate, get, cancel |
| `mobile-phone-recharges` | create, list, get, cancel, provider-get |
| `financial-transactions` | list |
| `finance` | balance-get, payment-statistics-get, split-statistics-get |
| `my-account` | commercial-info-get, commercial-info-update, payment-checkout-config-update, payment-checkout-config-get, account-number-get, fees-get, status-get, wallet-id-get, delete, opening-permission-get, opening-permission-query, bc-protege-status, bc-protege-query |
| `webhooks` | create, list, get, update, delete, remove-backoff |
| `subaccounts` | create, resend-activation-link, list, get, access-tokens-create, access-tokens-list, access-tokens-update, access-tokens-delete, delete |
| `account-documents` | list, upload, get, update, delete |
| `sandbox` | approve-account, confirm-payment, force-overdue, confirm-payment-refund, fail-payment-refund, confirm-refund, fail-refund |
| `receivables` | contractual-effect-restrictions-get |
