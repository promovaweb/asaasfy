# Estornos

Os endpoints de Estornos permitem consultar devoluções vinculadas a cobranças e solicitar estornos totais ou parciais conforme a forma de pagamento e o recurso de origem.

### Operações disponíveis

* **Consulta:** recupere o histórico de estornos associados a uma cobrança para consultas e conciliação.
* **Cobranças:** estorne cobranças pagas por Pix ou cartão de crédito, utilizando o retorno completo ou a operação com dados resumidos.
* **Boleto:** inicie o estorno de uma cobrança paga por boleto. Nesse fluxo, o pagador precisa fornecer os dados e documentos necessários para concluir a devolução.
* **Parcelamentos:** estorne total ou parcialmente parcelamentos pagos com cartão de crédito.

> ### Acompanhamento do estorno
>
> Alguns estornos possuem processamento posterior. Utilize Webhooks para acompanhar estornos concluídos, parciais, em processamento ou negados, em vez de consultar repetidamente a API.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para interpretar os dados e status retornados pelos estornos, consulte [Estornos](https://docs.asaas.com/docs/estornos).

## Listar estornos de uma cobrança

`asaasfy refunds list` · `GET /v3/payments/{id}/refunds`

Tool MCP `asaas_refunds` com `operation: "list"`.

Lista os estornos vinculados a uma cobrança pelo ID.

Use esta operação para consultar o histórico de estornos de uma cobrança, incluindo devoluções totais ou parciais.

Cada item representa um estorno individual. Considere a devolução concluída somente quando o `status` do estorno for `DONE`.

> ### Acompanhamento de mudanças
>
> Para acompanhar o processamento de estornos, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Estornos](https://docs.asaas.com/docs/estornos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentRefundListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Estornos](../guias/estornos.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-estornos-de-uma-cobranca)

## Estornar boleto

`asaasfy refunds bank-slip-create` · `POST /v3/payments/{id}/bankSlip/refund`

Tool MCP `asaas_refunds` com `operation: "bank-slip-create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Inicia o estorno de uma cobrança paga por boleto.

Diferentemente do estorno de outros meios de pagamento, esta operação depende do preenchimento dos dados bancários e do envio dos documentos solicitados pelo cliente pagador. A resposta retorna `requestUrl`, que deve ser disponibilizada ao cliente para continuidade do processo.

> ### Conclusão do estorno
>
> O retorno de `requestUrl` indica apenas que a solicitação foi iniciada. O valor ainda não foi devolvido.
>
> O estorno só poderá prosseguir após o cliente preencher as informações solicitadas no link e concluir o envio da documentação necessária.

A chave de API utilizada deve possuir a permissão `PAYMENT_REFUND:WRITE`.

Para acompanhar o processamento, utilize os [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas). Considere o estorno concluído somente quando seu status for `DONE`.

#### Conteúdos relacionados

##### Guides

* [Estornos](https://docs.asaas.com/docs/estornos)
* [Cobranças via boleto](https://docs.asaas.com/docs/cobrancas-via-boleto)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentBankSlipRefundResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Estornos](../guias/estornos.md)
- [Cobranças via boleto](../guias/cobrancas-via-boleto.md)

[Documentação oficial](https://docs.asaas.com/reference/estornar-boleto)

## Estornar parcelamento

`asaasfy refunds installment-create` · `POST /v3/installments/{id}/refund`

Tool MCP `asaas_refunds` com `operation: "installment-create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

É possível estornar um parcelamento via cartão de crédito recebido ou confirmado.

Como já ocorre no processo de estorno de uma cobrança avulsa por cartão de crédito, o saldo correspondente do parcelamento é debitado de sua conta no Asaas e a cobrança é cancelada no cartão do seu cliente. O cancelamento pode levar até 10 dias úteis para aparecer na fatura de seu cliente.

Estorna total ou parcialmente um parcelamento de cartão de crédito confirmado ou recebido.

Para realizar o estorno integral, não informe valores de estorno. Para estornar parcialmente, informe `value` com o valor desejado.

O valor correspondente é debitado das contas envolvidas no recebimento. Quando houver Split, os repasses relacionados também são afetados pelo estorno.

O cancelamento no cartão pode levar até 10 dias úteis para aparecer na fatura do pagador.

> ### Retentativas
>
> Em caso de timeout ou resposta inconclusiva, consulte o parcelamento antes de repetir a operação para verificar se o estorno já foi processado.

Para acompanhar o processamento do estorno, utilize os [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Estornos](https://docs.asaas.com/docs/estornos)
* [Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do parcelamento a ser estornado. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `value` | number | não | Valor total a ser estornado | — | 5 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InstallmentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Estornos](../guias/estornos.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/estornar-parcelamento)

## Estornar cobrança com dados resumidos na resposta

`asaasfy refunds lean-payment-create` · `POST /v3/lean/payments/{id}/refund`

Tool MCP `asaas_refunds` com `operation: "lean-payment-create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Estorna total ou parcialmente uma cobrança e retorna dados resumidos da operação.

Use esta operação quando precisar realizar o estorno sem depender do retorno completo disponibilizado pelo endpoint padrão de [estorno de cobrança](https://docs.asaas.com/reference/estornar-cobranca).

O valor do estorno depende da combinação entre `value` e `splitRefunds`:

* Se apenas `splitRefunds` for informado, o valor total será a soma dos valores definidos nos Splits.
* Se `value` e `splitRefunds` forem informados, `value` define o total do estorno. Os valores definidos em `splitRefunds` são debitados dos respectivos participantes e o restante é debitado da cobrança principal.
* Se nenhum dos campos for informado, o estorno será integral.

> ### Acompanhamento do estorno
>
> A resposta da operação não deve ser usada isoladamente para acompanhar mudanças posteriores no processamento.
>
> Utilize os [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas) para acompanhar estornos concluídos, parciais, em processamento ou negados.

#### Conteúdos relacionados

##### Guides

* [Estornos](https://docs.asaas.com/docs/estornos)
* [Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `value` | number | não | Valor total a ser estornado | — | 5 |
| `description` | string | não | Motivo do estorno | — | Valor a mais |
| `splitRefunds` | array | não | Estorno de splits | — | — |
| `splitRefunds.id` | string | sim | Identificador único do split no Asaas | — | 6fba235c-3726-4e32-b4e6-85f46e10cc2e |
| `splitRefunds.value` | number | sim | Valor a ser estornado do split | — | 2.5 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLeanGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Estornos](../guias/estornos.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/estornar-cobranca-com-dados-resumidos-na-resposta)

## Estornar cobrança

`asaasfy refunds payment-create` · `POST /v3/payments/{id}/refund`

Tool MCP `asaas_refunds` com `operation: "payment-create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Estorna total ou parcialmente uma cobrança paga por cartão de crédito ou Pix.

Cobranças de cartão de crédito podem ser estornadas quando estiverem confirmadas ou recebidas. O cancelamento pode levar até 10 dias úteis para aparecer na fatura do pagador.

Cobranças recebidas via Pix permitem estorno integral ou múltiplos estornos parciais, desde que a soma dos valores estornados não ultrapasse o valor total da cobrança.

O valor do estorno depende da combinação entre `value` e `splitRefunds`:

* Se apenas `splitRefunds` for informado, o valor total será a soma dos valores definidos nos Splits.
* Se `value` e `splitRefunds` forem informados, `value` define o total. Os valores definidos em `splitRefunds` são debitados dos respectivos participantes e o restante é debitado da cobrança principal.
* Se nenhum dos campos for informado, o estorno será integral.

> ### Saldo para estorno
>
> As taxas da cobrança, como compensação e notificação, não são devolvidas no estorno.
>
> Por isso, ao estornar integralmente uma cobrança Pix logo após o recebimento, o saldo disponível pode ser insuficiente para devolver o valor total. Nesse caso, a operação retorna erro `400` e é necessário disponibilizar saldo suficiente na conta.

Quando houver processamento posterior, acompanhe o resultado pelos [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Estornos](https://docs.asaas.com/docs/estornos)
* [Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `value` | number | não | Valor total a ser estornado | — | 5 |
| `description` | string | não | Motivo do estorno | — | Valor a mais |
| `splitRefunds` | array | não | Estorno de splits | — | — |
| `splitRefunds.id` | string | sim | Identificador único do split no Asaas | — | 6fba235c-3726-4e32-b4e6-85f46e10cc2e |
| `splitRefunds.value` | number | sim | Valor a ser estornado do split | — | 2.5 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Estornos](../guias/estornos.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/estornar-cobranca)
