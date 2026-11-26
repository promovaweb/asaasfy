# Splits

Os endpoints de Splits permitem consultar e conciliar os repasses relacionados ao Split de Pagamentos, considerando o papel da conta na operação.

Essas operações são destinadas à consulta. A configuração do Split é realizada nos recursos que originam a cobrança, como cobranças, parcelamentos e assinaturas.

### Operações disponíveis

* **Splits pagos:** consulte os valores que sua conta deve repassar ou já repassou para outras contas Asaas.
* **Splits recebidos:** consulte os valores que sua conta tem a receber ou já recebeu de outras contas Asaas.

> ### Acompanhamento da liquidação
>
> Para acompanhar a liquidação de Splits, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem ou recuperação.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para configurar e entender o funcionamento do recurso, consulte [Introdução - Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos).

## Recuperar um único split pago

`asaasfy splits paid-get` · `GET /v3/payments/splits/paid/{id}`

Tool MCP `asaas_splits` com `operation: "paid-get"`.

Recupera os dados de um Split da categoria de Splits pagos da conta pelo ID.

Essa categoria reúne valores que a conta deve repassar ou já repassou a outras contas Asaas. Use esta operação para consultar pontualmente um Split específico ou conciliá-lo com os registros da sua aplicação.

> ### Acompanhamento da liquidação
>
> Para acompanhar a liquidação de Splits, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> O evento `PAYMENT_SPLIT_DONE` é enviado individualmente para cada Split liquidado e informa o ID correspondente em `additionalInfo.splitId`.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para consultar Splits pagos por filtros, utilize [Listar splits pagos](https://docs.asaas.com/reference/listar-splits-pagos).

#### Conteúdos relacionados

##### Guides

* [Introdução - Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do split pago no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentSplitGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-split-pago)

## Listar splits pagos

`asaasfy splits paid-list` · `GET /v3/payments/splits/paid`

Tool MCP `asaas_splits` com `operation: "paid-list"`.

Lista os Splits pagos da conta conforme os filtros informados.

A categoria **Splits pagos** reúne valores que a conta deve repassar ou já repassou a outras contas Asaas. Use esta operação para consultas, conciliação e recuperação de conjuntos de Splits enviados pela conta.

> ### Acompanhamento da liquidação
>
> Para acompanhar a liquidação de Splits, utilize Webhooks em vez de consultar esta listagem repetidamente.
>
> O evento `PAYMENT_SPLIT_DONE` é enviado individualmente quando um Split é liquidado e informa seu ID em `additionalInfo.splitId`.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para consultar um Split específico pelo ID, utilize [Recuperar um único split pago](https://docs.asaas.com/reference/recuperar-um-unico-split-pago).

#### Conteúdos relacionados

##### Guides

* [Introdução - Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `paymentId` | string | não | Filtrar pelo ID da cobrança | — | — |
| `status` | string | não | Filtrar por status | — | — |
| `paymentConfirmedDate[ge]` | string | não | Filtrar a partir da data de confirmação da cobrança inicial | — | — |
| `paymentConfirmedDate[le]` | string | não | Filtrar a partir da data de confirmação da cobrança final | — | — |
| `creditDate[ge]` | string | não | Filtrar a partir da data de envio do split inicial | — | — |
| `creditDate[le]` | string | não | Filtrar a partir da data de envio do split final | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentSplitListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-splits-pagos)

## Recuperar um único split recebido

`asaasfy splits received-get` · `GET /v3/payments/splits/received/{id}`

Tool MCP `asaas_splits` com `operation: "received-get"`.

Recupera os dados de um Split da categoria de Splits recebidos da conta pelo ID.

A categoria **Splits recebidos** reúne valores que a conta tem a receber ou já recebeu de outras contas Asaas. Use esta operação para consultar pontualmente um Split específico ou conciliá-lo com os registros da sua aplicação.

> ### Acompanhamento da liquidação
>
> Para acompanhar a liquidação de Splits, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> O evento `PAYMENT_SPLIT_DONE` é enviado individualmente quando um Split é liquidado e informa o ID correspondente em `additionalInfo.splitId`.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para consultar Splits recebidos por filtros, utilize [Listar splits recebidos](https://docs.asaas.com/reference/listar-splits-recebidos).

#### Conteúdos relacionados

##### Guides

* [Introdução - Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do split pago no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentSplitReceivedGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-split-recebido)

## Listar splits recebidos

`asaasfy splits received-list` · `GET /v3/payments/splits/received`

Tool MCP `asaas_splits` com `operation: "received-list"`.

Lista os Splits recebidos da conta conforme os filtros informados.

A categoria **Splits recebidos** reúne valores que a conta tem a receber ou já recebeu de outras contas Asaas. Use esta operação para consultas, conciliação e recuperação de conjuntos de Splits destinados à conta.

> ### Acompanhamento da liquidação
>
> Para acompanhar a liquidação de Splits, utilize Webhooks em vez de consultar esta listagem repetidamente.
>
> O evento `PAYMENT_SPLIT_DONE` é enviado individualmente quando um Split é liquidado e informa seu ID em `additionalInfo.splitId`.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

Para consultar um Split específico pelo ID, utilize [Recuperar um único split recebido](https://docs.asaas.com/reference/recuperar-um-unico-split-recebido).

#### Conteúdos relacionados

##### Guides

* [Introdução - Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `paymentId` | string | não | Filtrar pelo ID da cobrança | — | — |
| `status` | string | não | Filtrar por status | — | — |
| `paymentConfirmedDate[ge]` | string | não | Filtrar a partir da data de confirmação da cobrança inicial | — | — |
| `paymentConfirmedDate[le]` | string | não | Filtrar a partir da data de confirmação da cobrança final | — | — |
| `creditDate[ge]` | string | não | Filtrar a partir da data de recebimento do split inicial | — | — |
| `creditDate[le]` | string | não | Filtrar a partir da data de recebimento do split final | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentSplitReceivedListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-splits-recebidos)
