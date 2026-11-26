# Informações financeiras

Os endpoints de Informações financeiras permitem consultar o saldo atual da conta e obter indicadores consolidados de cobranças e Splits para acompanhamento financeiro, conciliação e relatórios.

### Operações disponíveis

* **Saldo:** consulte o valor disponível na conta Asaas em um determinado momento.
* **Estatísticas de cobranças:** obtenha quantidades e valores agregados de cobranças conforme o recorte necessário, sem precisar listar os registros individualmente.
* **Estatísticas de Split:** consulte valores consolidados de Splits para utilizar em relatórios, dashboards e conciliações.

## Recuperar saldo da conta

`asaasfy finance balance-get` · `GET /v3/finance/balance`

Tool MCP `asaas_finance` com `operation: "balance-get"`.

Recupera o saldo atual da conta Asaas.

Use esta operação para consultar pontualmente o valor disponível na conta, inclusive antes de operações que dependem de saldo. Para consultar as movimentações que compõem o histórico financeiro da conta, utilize [Recuperar extrato](https://docs.asaas.com/reference/recuperar-extrato).

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FinanceBalanceResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-saldo-da-conta)

## Estatísticas de cobranças

`asaasfy finance payment-statistics-get` · `GET /v3/finance/payment/statistics`

Tool MCP `asaas_finance` com `operation: "payment-statistics-get"`.

Retorna valores totais das cobranças da sua conta Asaas de acordo com os filtros informados.
 ### Exemplos de filtros: 
 Valor total a receber: `GET https://api.asaas.com/v3/finance/payment/statistics?status=PENDING` 

 Valor total a receber com cobranças por boleto bancário: `GET https://api.asaas.com/v3/finance/payment/statistics?billingType=BOLETO&status=PENDING`

 Valor total recebido por cobranças por cartão de crédito: `GET https://api.asaas.com/v3/finance/payment/statistics?billingType=CREDIT_CARD&status=RECEIVED`

Retorna estatísticas agregadas das cobranças da conta Asaas conforme os filtros informados.

Use esta operação para obter a quantidade de cobranças e os valores total e líquido de um recorte específico sem precisar listar os registros individualmente. Os filtros podem ser combinados, e o resultado considera apenas as cobranças correspondentes aos critérios informados.

Para consultar as cobranças que compõem o resultado, utilize [Listar cobranças](https://docs.asaas.com/reference/listar-cobrancas).

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `customer` | string | não | Filtrar pelo identificador único do cliente | — | — |
| `billingType` | string | não | Filtrar por forma de pagamento | — | — |
| `status` | string | não | Filtrar por status | — | — |
| `anticipated` | boolean | não | Filtrar registros antecipados ou não | — | — |
| `dateCreated[ge]` | string | não | Filtrar a partir da data de criação inicial | — | — |
| `dateCreated[le]` | string | não | Filtrar a partir da data de criação final | — | — |
| `dueDate[ge]` | string | não | Filtrar a partir da data de vencimento inicial | — | — |
| `dueDate[le]` | string | não | Filtrar a partir da data de vencimento final | — | — |
| `estimatedCreditDate[ge]` | string | não | Filtrar a partir da data estimada de crédito inicial | — | — |
| `estimatedCreditDate[le]` | string | não | Filtrar a partir da data estimada de crédito final | — | — |
| `externalReference` | string | não | Filtrar pelo identificador do seu sistema | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FinanceGetPaymentStatisticsResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/estatisticas-de-cobrancas)

## Recuperar valores de split

`asaasfy finance split-statistics-get` · `GET /v3/finance/split/statistics`

Tool MCP `asaas_finance` com `operation: "split-statistics-get"`.

Recupera os valores consolidados de Split da conta Asaas.

A resposta informa em `income` os valores a receber via Split e em `value` os valores a enviar para outras contas Asaas.

Esta operação não possui filtros. Para consultar Splits específicos ou delimitar a consulta por cobrança, status ou período, utilize [Listar splits pagos](https://docs.asaas.com/reference/listar-splits-pagos) ou [Listar splits recebidos](https://docs.asaas.com/reference/listar-splits-recebidos).

> ### Acompanhamento de liquidações
>
> Para acompanhar a liquidação de Splits, utilize o evento `PAYMENT_SPLIT_DONE` em vez de consultar esta operação repetidamente.
>
> Use este `GET` para consultar os valores consolidados.
>
> [Consulte os eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Introdução - Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)
* [Consulta de splits via interface](https://docs.asaas.com/docs/consulta-de-splits-via-interface)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FinanceGetSplitStatisticsResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)
- [Consulta de splits via interface](../guias/consulta-de-splits-via-interface.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-valores-de-split)
