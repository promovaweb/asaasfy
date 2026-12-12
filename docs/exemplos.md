# Guia de exemplos

Exemplos prontos para copiar, do primeiro uso à conciliação do mês. Eles
usam a conta `loja-sandbox`: troque pelo nome que você deu à sua conta. Rode
cada fluxo no sandbox antes de repetir em produção.

Os campos completos de cada operação aparecem em `asaasfy <grupo> <command>
--help` e na referência de cada grupo, em
[skills/asaasfy/references/api/](../skills/asaasfy/references/api/).

## Instalar e conferir

```bash
npm install -g @promovaweb/asaasfy   # ou: npx @promovaweb/asaasfy <command>
asaasfy --version
asaasfy doctor                       # runtime, terminal, configuração e cofre
asaasfy skills install --global      # skills para os agentes de IA
```

No primeiro uso, o pacote npm baixa o binário da sua plataforma na GitHub
Release da mesma versão, confere o `SHA256SUMS` e guarda a cópia em
`~/.asaasfy/bin/`. Para atualizar:

```bash
npm install -g @promovaweb/asaasfy@latest
```

## Contas

```bash
asaasfy accounts add loja-sandbox    # pede a chave sem eco e confere no Asaas
asaasfy accounts list                # chaves mascaradas, ambiente e conta padrão
asaasfy accounts use loja-sandbox    # define a conta padrão
asaasfy accounts test loja-sandbox   # confere a chave de novo
asaasfy -a loja-sandbox account info # dados comerciais, saldo, status e taxas
```

Com mais de uma conta, passe `-a <nome>` em toda chamada. A ordem de
resolução é `-a`, a variável `ASAASFY_ACCOUNT`, a conta padrão e, por fim, a
única conta cadastrada.

## Cliente e cobrança Pix

```bash
asaasfy -a loja-sandbox customers list --cpf-cnpj 24971563792 --json
asaasfy -a loja-sandbox customers create --name "Maria Souza" \
  --cpf-cnpj 24971563792 --email maria@example.com --json
asaasfy -a loja-sandbox payments create --customer cus_000005219613 \
  --billing-type PIX --value 129.90 --due-date 2026-12-20 \
  --description "Pedido 1042" --json
```

Procure o cliente antes de criar: a API aceita duplicados. Guarde os `id`
devolvidos (`cus_…`, `pay_…`) para as próximas chamadas.

Para entregar a cobrança a quem paga:

```bash
asaasfy -a loja-sandbox payments get pay_000000000001 --json            # campo invoiceUrl
asaasfy -a loja-sandbox payments pix-qr-code-get pay_000000000001 --json # QR Code e copia e cola
asaasfy -a loja-sandbox payments identification-field-get pay_000000000001 # linha digitável do boleto
asaasfy -a loja-sandbox payments status-get pay_000000000001
```

## Ver o pedido antes de enviar

`--dry-run` mostra o método, o caminho e o corpo sem chamar o Asaas:

```bash
asaasfy -a loja-sandbox payments create --customer cus_000005219613 \
  --billing-type BOLETO --value 129.90 --due-date 2026-12-20 --dry-run
```

Operações que movem dinheiro ou apagam dados mostram o plano e só seguem com
`--yes`.

## Parcelamento e assinatura

```bash
asaasfy -a loja-sandbox payments create --customer cus_000005219613 \
  --billing-type BOLETO --installment-count 6 --total-value 600.00 \
  --due-date 2026-12-20 --json
asaasfy -a loja-sandbox installments payment-book-get ins_000000000001 > carne.pdf

asaasfy -a loja-sandbox subscriptions create --customer cus_000005219613 \
  --billing-type PIX --value 49.90 --next-due-date 2027-01-05 --cycle MONTHLY --json
asaasfy -a loja-sandbox subscriptions payments-list sub_000000000001 --json
```

## Transferência Pix

```bash
asaasfy -a loja transfers create --value 150.00 \
  --pix-address-key maria@example.com --pix-address-key-type EMAIL \
  --description "Reembolso"
```

Sem `--yes`, o comando mostra conta, ambiente, valor e destino. Confira e
repita com `--yes` para enviar.

## Saldo e conciliação

```bash
asaasfy -a loja finance balance-get --json
asaasfy -a loja payments list --status RECEIVED \
  --payment-date-ge 2026-11-01 --payment-date-le 2026-11-30 --all --json
asaasfy -a loja financial-transactions list \
  --start-date 2026-11-01 --finish-date 2026-11-30 --all --json
```

`--all` percorre todas as páginas. Filtros com colchetes na API
(`paymentDate[ge]`) viram options em kebab-case (`--payment-date-ge`).

## Scripts com `jq`

A saída `--json` segue o envelope `{ ok, command, data }`, com o corpo
original do Asaas em `data`:

```bash
# total recebido em novembro
asaasfy -a loja payments list --status RECEIVED \
  --payment-date-ge 2026-11-01 --payment-date-le 2026-11-30 --all --json \
  | jq '[.data.data[].value] | add'

# id e vencimento das cobranças vencidas
asaasfy -a loja payments list --status OVERDUE --all --json \
  | jq -r '.data.data[] | "\(.id)\t\(.dueDate)\t\(.value)"'
```

O exit code diz o que aconteceu: `0` é sucesso, e os demais estão em
[exit-codes.md](exit-codes.md).

## Testar no sandbox

```bash
asaasfy -a loja-sandbox sandbox confirm-payment pay_000000000001 --yes
asaasfy -a loja-sandbox sandbox force-overdue pay_000000000001
asaasfy -a loja-sandbox sandbox approve-account
```

Esses commands só funcionam em contas sandbox e servem para testar webhooks
e mudanças de status sem dinheiro real.

## Requisição livre

Quando precisar de um endpoint pelo caminho da API:

```bash
asaasfy api --help                     # describe, search e request
asaasfy -a loja-sandbox api request GET /v3/payments --json
```

## Com um agente de IA

Instale as skills pelo próprio binário e ligue o servidor MCP no seu agente:

```bash
asaasfy skills install --global     # Claude Code, Codex, Antigravity e OpenCode
claude mcp add asaasfy -- asaasfy mcp
```

Depois, peça em linguagem natural. Exemplos:

- "Liste as cobranças vencidas da conta loja e some o total por cliente."
- "Crie uma cobrança Pix de R$ 129,90 para a Maria Souza, vencendo dia 20,
  na conta loja-sandbox, e me mande o copia e cola."
- "Mostre o saldo e o extrato de novembro da conta loja."
- "Prepare a transferência de R$ 150 por Pix para `maria@example.com` e me
  mostre o plano antes de enviar."

O agente usa a conta que você nomear, mostra o plano antes de mover dinheiro
ou apagar dados e nunca vê a chave de API. Detalhes do MCP em
[mcp.md](mcp.md).
