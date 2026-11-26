# Receitas

Fluxos comuns, com o CLI e a tool MCP equivalente. Os exemplos usam a conta
`loja-sandbox`; troque pelo nome da conta da pessoa. Antes de cada fluxo em
produção, rode o mesmo em sandbox. Os campos completos de cada operação
estão em `api/<grupo>.md`.

Regras de forma usadas abaixo (detalhes em `cli.md`):

- campos do corpo e da query viram options em kebab-case (`dueDate` →
  `--due-date`);
- objetos e listas vão em JSON (`--discount '{"value":10,"dueDateLimitDays":5}'`);
- `--body` envia o corpo inteiro e prevalece sobre as options;
- no MCP, `path`, `query` e `body` levam os nomes originais da API.

## 1. Cliente e cobrança avulsa

```bash
asaasfy -a loja-sandbox customers list --cpf-cnpj 24971563792 --json
asaasfy -a loja-sandbox customers create --name "Maria Souza" --cpf-cnpj 24971563792 \
  --email maria@example.com --json
asaasfy -a loja-sandbox payments create --customer cus_000005219613 \
  --billing-type PIX --value 129.90 --due-date 2026-12-10 --description "Pedido 1042" --json
```

Consulte antes de criar o cliente: a API aceita duplicados. Guarde o `id`
devolvido (`cus_…`, `pay_…`) para as próximas chamadas.

MCP:

```json
{ "tool": "asaas_payments", "arguments": { "account": "loja-sandbox", "operation": "create",
  "body": { "customer": "cus_000005219613", "billingType": "PIX", "value": 129.90, "dueDate": "2026-12-10" } } }
```

`billingType`: `BOLETO`, `CREDIT_CARD`, `PIX` ou `UNDEFINED` (o pagador
escolhe na fatura).

## 2. Entregar a cobrança ao pagador

| Precisa de | Command |
| --- | --- |
| link da fatura | campo `invoiceUrl` da cobrança (`payments get <id>`) |
| QR Code e copia e cola do Pix | `payments pix-qr-code-get <id>` |
| linha digitável do boleto | `payments identification-field-get <id>` |
| status atual | `payments status-get <id>` |

## 3. Parcelamento

```bash
asaasfy -a loja-sandbox payments create --customer cus_000005219613 --billing-type BOLETO \
  --installment-count 6 --total-value 600.00 --due-date 2026-12-10 --json
asaasfy -a loja-sandbox installments payments-list ins_000000000001 --json
asaasfy -a loja-sandbox installments payment-book-get ins_000000000001 > carne.pdf
```

Informe `installmentCount` com apenas um entre `installmentValue` e
`totalValue`. Com `totalValue`, a diferença de arredondamento vai para a
última parcela.

## 4. Assinatura

```bash
asaasfy -a loja-sandbox subscriptions create --customer cus_000005219613 \
  --billing-type PIX --value 49.90 --next-due-date 2026-12-05 --cycle MONTHLY --json
asaasfy -a loja-sandbox subscriptions payments-list sub_000000000001 --json
```

`cycle`: `WEEKLY`, `BIWEEKLY`, `MONTHLY`, `BIMONTHLY`, `QUARTERLY`,
`SEMIANNUALLY`, `YEARLY`. Para notas fiscais automáticas, veja
`subscriptions invoice-settings-*` em `api/subscriptions.md`.

## 5. Cartão de crédito

Cobrança com cartão envia dados sensíveis e cobra na hora: exige `--yes`.
Prefira tokenizar (`credit-card tokenize`, em `api/credit-card.md`) e usar o
`creditCardToken` nas próximas cobranças. Nunca grave número de cartão em
arquivo ou log.

## 6. Split

O split vai no corpo da cobrança, do parcelamento ou da assinatura, com o
`walletId` de cada destinatário:

```bash
asaasfy -a loja payments create --customer cus_000005219613 --billing-type PIX \
  --value 200.00 --due-date 2026-12-10 \
  --split '[{"walletId":"7b2b4c1e-0000-0000-0000-000000000000","percentualValue":10}]' --dry-run
```

O `walletId` de uma conta sai de `my-account wallet-id-get` (ou do campo
`walletId` em `account info`). Consulte os repasses com `splits paid-list` e
`splits received-list`.

## 7. Webhook

```bash
asaasfy -a loja webhooks create --body @webhook.json --json
asaasfy -a loja webhooks list --json
```

`webhook.json` traz `name`, `url`, `email`, `enabled`, `interrupted`,
`authToken`, `sendType` e `events`. A lista de eventos e o formato de cada
notificação estão nos guias `guias/` (busque por `webhook`). Webhook
interrompido por falhas volta com `webhooks remove-backoff <id>`.

## 8. Transferência e Pix por chave

```bash
asaasfy -a loja transfers create --value 150.00 --pix-address-key maria@example.com \
  --pix-address-key-type EMAIL --description "Reembolso"
```

Sem `--yes`, o Asaasfy mostra o plano. Mostre à pessoa conta, ambiente,
valor e destino, e só repita com `--yes` depois da aprovação. Para pagar um
QR Code: `pix-transactions pay-qr-code`, também com confirmação.

## 9. Conciliação e saldo

```bash
asaasfy -a loja finance balance-get --json
asaasfy -a loja financial-transactions list --start-date 2026-11-01 --finish-date 2026-11-30 --all --json
asaasfy -a loja payments list --status RECEIVED --payment-date-ge 2026-11-01 --all --json
```

`--all` percorre todas as páginas e devolve `{ object, totalCount, data }`.
Filtros com colchetes na API (`paymentDate[ge]`) viram `--payment-date-ge`; os demais estão em `api/payments.md`.

## 10. Subconta BaaS

```bash
asaasfy -a matriz subaccounts create --body @subconta.json --save-as subconta-loja-1 --yes --json
```

A resposta do Asaas traz a `apiKey` da subconta uma única vez. Com
`--save-as` (ou `saveAs` no MCP), o Asaasfy grava a chave no cofre com esse
nome e no ambiente da conta que criou, e devolve só os metadados. O nome é
conferido antes do envio. Depois, envie os documentos pela própria subconta
(`asaasfy -a subconta-loja-1 account-documents *`).

## 11. Simular eventos no sandbox

```bash
asaasfy -a loja-sandbox sandbox confirm-payment pay_000000000001 --yes
asaasfy -a loja-sandbox sandbox force-overdue pay_000000000001
asaasfy -a loja-sandbox sandbox approve-account
```

Esses commands só funcionam em contas sandbox e servem para testar webhooks
e fluxos de status sem dinheiro real.
