# Webhooks

Os endpoints de Webhooks permitem criar e gerenciar configurações responsáveis pelo envio automático de eventos da conta Asaas para uma URL da integração, além de atuar sobre penalizações de entrega.

### Operações disponíveis

* **Criação:** configure um novo Webhook para receber os eventos necessários à integração.
* **Consulta:** liste as configurações existentes ou recupere um Webhook específico.
* **Gerenciamento:** atualize configurações existentes ou remova Webhooks que não devem mais receber eventos.
* **Penalização de entrega:** remova o backoff de uma configuração penalizada para permitir uma nova tentativa após a correção da falha. Essa operação não reativa uma fila já interrompida.

Para implementar o recebimento dos eventos e entender tipos de envio, idempotência e tratamento de falhas, consulte [Webhooks](https://docs.asaas.com/docs/webhooks-2).

## Criar novo webhook

`asaasfy webhooks create` · `POST /v3/webhooks`

Tool MCP `asaas_webhooks` com `operation: "create"`.

Cria um novo Webhook na conta Asaas autenticada para enviar notificações dos eventos configurados à URL informada.

Use esta operação para provisionar Webhooks programaticamente. Cada conta pode possuir até 10 Webhooks.

O `sendType` define o comportamento de entrega: `SEQUENTIALLY` preserva a ordem dos eventos, enquanto `NON_SEQUENTIALLY` permite entregas em paralelo sem garantia de ordem.

> ### Token de autenticação
>
> Se `authToken` não for informado, o Asaas gera automaticamente um token seguro. O token gerado é retornado somente na resposta de criação e deve ser armazenado para validar as notificações recebidas.

#### Conteúdos relacionados

##### Guides

* [Criar novo Webhook pela API](https://docs.asaas.com/docs/criar-novo-webhook-pela-api)
* [Eventos de Webhooks](https://docs.asaas.com/docs/eventos-de-webhooks)
* [Tipos de envio](https://docs.asaas.com/docs/tipos-de-envio)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | sim | Nome do Webhook | — | Nome exemplo |
| `url` | string | sim | URL de destino dos eventos | — | https://www.example.com/webhook/asaas |
| `email` | string | sim | E-mail que receberá notificações sobre o Webhook | — | john.doe@asaas.com.br |
| `interrupted` | boolean | sim | Definir se a fila de sincronização está interrompida | — | false |
| `enabled` | boolean | sim | Definir se o Webhook está ativo | — | true |
| `authToken` | string | não | Token de autenticação do Webhook | — | whsec_Pxeh17yy3LQbLVpnzz6I1chB7mtzYk5F7pg8bRR80pE |
| `events` | array | sim | Lista de eventos enviados pelo Webhook | ["PAYMENT_AUTHORIZED","PAYMENT_AWAITING_RISK_ANALYSIS","PAYMENT_APPROVED_BY_RISK_ANALYSIS","PAYMENT_REPROVED_BY_RISK_ANALYSIS","PAYMENT_CREATED","PAYMENT_UPDATED","PAYMENT_CONFIRMED","PAYMENT_RECEIVED","PAYMENT_ANTICIPATED","PAYMENT_OVERDUE","PAYMENT_DELETED","PAYMENT_RESTORED","PAYMENT_REFUNDED","PAYMENT_REFUND_IN_PROGRESS","PAYMENT_REFUND_DENIED","PAYMENT_RECEIVED_IN_CASH_UNDONE","PAYMENT_CHARGEBACK_REQUESTED","PAYMENT_CHARGEBACK_DISPUTE","PAYMENT_AWAITING_CHARGEBACK_REVERSAL","PAYMENT_DUNNING_RECEIVED","PAYMENT_DUNNING_REQUESTED","PAYMENT_BANK_SLIP_CANCELLED","PAYMENT_BANK_SLIP_VIEWED","PAYMENT_CHECKOUT_VIEWED","PAYMENT_CREDIT_CARD_CAPTURE_REFUSED","PAYMENT_CREDIT_CARD_INVALID","PAYMENT_PARTIALLY_REFUNDED","PAYMENT_SPLIT_CANCELLED","PAYMENT_SPLIT_DIVERGENCE_BLOCK","PAYMENT_SPLIT_DIVERGENCE_BLOCK_FINISHED","PAYMENT_SPLIT_DONE","INVOICE_CREATED","INVOICE_UPDATED","INVOICE_SYNCHRONIZED","INVOICE_AUTHORIZED","INVOICE_PROCESSING_CANCELLATION","INVOICE_CANCELED","INVOICE_CANCELLATION_DENIED","INVOICE_ERROR","TRANSFER_CREATED","TRANSFER_PENDING","TRANSFER_IN_BANK_PROCESSING","TRANSFER_BLOCKED","TRANSFER_DONE","TRANSFER_FAILED","TRANSFER_CANCELLED","BILL_CREATED","BILL_PENDING","BILL_BANK_PROCESSING","BILL_PAID","BILL_CANCELLED","BILL_FAILED","BILL_REFUNDED","RECEIVABLE_ANTICIPATION_CANCELLED","RECEIVABLE_ANTICIPATION_SCHEDULED","RECEIVABLE_ANTICIPATION_PENDING","RECEIVABLE_ANTICIPATION_CREDITED","RECEIVABLE_ANTICIPATION_DEBITED","RECEIVABLE_ANTICIPATION_DENIED","RECEIVABLE_ANTICIPATION_OVERDUE","MOBILE_PHONE_RECHARGE_PENDING","MOBILE_PHONE_RECHARGE_CANCELLED","MOBILE_PHONE_RECHARGE_CONFIRMED","MOBILE_PHONE_RECHARGE_REFUNDED","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_APPROVED","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_AWAITING_APPROVAL","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_PENDING","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_REJECTED","ACCOUNT_STATUS_COMMERCIAL_INFO_APPROVED","ACCOUNT_STATUS_COMMERCIAL_INFO_AWAITING_APPROVAL","ACCOUNT_STATUS_COMMERCIAL_INFO_EXPIRED","ACCOUNT_STATUS_COMMERCIAL_INFO_EXPIRING_SOON","ACCOUNT_STATUS_COMMERCIAL_INFO_PENDING","ACCOUNT_STATUS_COMMERCIAL_INFO_REJECTED","ACCOUNT_STATUS_DOCUMENT_APPROVED","ACCOUNT_STATUS_DOCUMENT_AWAITING_APPROVAL","ACCOUNT_STATUS_DOCUMENT_PENDING","ACCOUNT_STATUS_DOCUMENT_REJECTED","ACCOUNT_STATUS_GENERAL_APPROVAL_APPROVED","ACCOUNT_STATUS_GENERAL_APPROVAL_AWAITING_APPROVAL","ACCOUNT_STATUS_GENERAL_APPROVAL_PENDING","ACCOUNT_STATUS_GENERAL_APPROVAL_REJECTED","SUBSCRIPTION_CREATED","SUBSCRIPTION_UPDATED","SUBSCRIPTION_INACTIVATED","SUBSCRIPTION_DELETED","SUBSCRIPTION_SPLIT_DISABLED","SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK","SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED","CHECKOUT_CREATED","CHECKOUT_CANCELED","CHECKOUT_EXPIRED","CHECKOUT_PAID","BALANCE_VALUE_BLOCKED","BALANCE_VALUE_UNBLOCKED","INTERNAL_TRANSFER_CREDIT","INTERNAL_TRANSFER_DEBIT","ACCESS_TOKEN_CREATED","ACCESS_TOKEN_DELETED","ACCESS_TOKEN_DISABLED","ACCESS_TOKEN_ENABLED","ACCESS_TOKEN_EXPIRED","ACCESS_TOKEN_EXPIRING_SOON","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CREATED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_ACTIVATED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_EXPIRED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_REFUSED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CREATED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_SCHEDULED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_REFUSED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CANCELLED","PIX_AUTOMATIC_RECURRING_ELIGIBILITY_UPDATED"] | ["PAYMENT_RECEIVED","PAYMENT_CONFIRMED"] |
| `sendType` | string | sim | Sequencial (SEQUENTIALLY) ou não sequencial (NON_SEQUENTIALLY) | ["NON_SEQUENTIALLY","SEQUENTIALLY"] | SEQUENTIALLY |
| `apiVersion` | integer (int32) | não | Versão da API | — | 3 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | WebhookConfigGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Criar novo Webhook pela API](../guias/criar-novo-webhook-pela-api.md)
- [Eventos de Webhooks](../guias/eventos-de-webhooks.md)
- [Tipos de envio](../guias/tipos-de-envio.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-novo-webhook)

## Listar webhooks

`asaasfy webhooks list` · `GET /v3/webhooks`

Tool MCP `asaas_webhooks` com `operation: "list"`.

Endpoint para listar todos os Webhooks cadastrados na sua conta.

Lista os Webhooks cadastrados na conta Asaas autenticada.

Use esta operação para consultar as configurações existentes ou localizar o `id` de um Webhook para operações posteriores, como consulta individual, atualização ou remoção.

#### Conteúdos relacionados

##### Guides

* [Webhooks](https://docs.asaas.com/docs/webhooks-2)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | WebhookConfigListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Webhooks](../guias/webhooks-2.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-webhooks)

## Recuperar um único webhook

`asaasfy webhooks get` · `GET /v3/webhooks/{id}`

Tool MCP `asaas_webhooks` com `operation: "get"`.

Este endpoint recupera um único webhook de acordo com o ID informado.

Recupera as configurações de um Webhook pelo ID.

Use esta operação para consultar a configuração atual de um Webhook específico. Se o ID não estiver disponível, utilize a listagem de Webhooks para localizá-lo.

A API retorna `404` quando o ID informado não existe ou o Webhook não pertence à conta autenticada.

#### Conteúdos relacionados

##### Guides

* [Webhooks](https://docs.asaas.com/docs/webhooks-2)

##### References

* [Listar webhooks](https://docs.asaas.com/reference/listar-webhooks)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do webhook | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | WebhookConfigGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Webhooks](../guias/webhooks-2.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-webhook)

## Atualizar webhook existente

`asaasfy webhooks update` · `PUT /v3/webhooks/{id}`

Tool MCP `asaas_webhooks` com `operation: "update"`.

Utilize este endpoint para atualizar informações de um webhook já cadastrado.

Atualiza as configurações de um Webhook existente pelo ID.

Use esta operação para alterar somente os campos necessários da configuração. Os campos omitidos permanecem com os valores atuais.

As alterações passam a ser aplicadas aos próximos eventos enviados. Eventos já processados não são afetados.

> ### Fila interrompida
>
> Ao definir `interrupted` como `false`, uma fila interrompida é reativada e os eventos pendentes voltam a ser enviados. Corrija a causa da interrupção antes de reativá-la.
>
> [Consulte como reativar uma fila interrompida](https://docs.asaas.com/docs/como-reativar-fila-interrompida).

#### Conteúdos relacionados

##### Guides

* [Webhooks](https://docs.asaas.com/docs/webhooks-2)
* [Tipos de envio](https://docs.asaas.com/docs/tipos-de-envio)
* [Receba eventos do Asaas no seu endpoint de Webhook](https://docs.asaas.com/docs/receba-eventos-do-asaas-no-seu-endpoint-de-webhook)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do Webhook | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | não | Nome do Webhook | — | Nome Exemplo |
| `url` | string | não | URL de destino dos eventos | — | https://www.example.com/webhook/asaas |
| `sendType` | string | não | Sequencial (SEQUENTIALLY) ou não sequencial (NON_SEQUENTIALLY) | ["NON_SEQUENTIALLY","SEQUENTIALLY"] | SEQUENTIALLY |
| `enabled` | boolean | não | Definir se o Webhook está ativo | — | true |
| `interrupted` | boolean | não | Definir se a fila de sincronização está interrompida | — | false |
| `authToken` | string | não | Token de autenticação do Webhook | — | whsec_Pxeh17yy3LQbLVpnzz6I1chB7mtzYk5F7pg8bRR80pE |
| `events` | array | não | Lista dos eventos que este Webhook irá observar | ["PAYMENT_AUTHORIZED","PAYMENT_AWAITING_RISK_ANALYSIS","PAYMENT_APPROVED_BY_RISK_ANALYSIS","PAYMENT_REPROVED_BY_RISK_ANALYSIS","PAYMENT_CREATED","PAYMENT_UPDATED","PAYMENT_CONFIRMED","PAYMENT_RECEIVED","PAYMENT_ANTICIPATED","PAYMENT_OVERDUE","PAYMENT_DELETED","PAYMENT_RESTORED","PAYMENT_REFUNDED","PAYMENT_REFUND_IN_PROGRESS","PAYMENT_REFUND_DENIED","PAYMENT_RECEIVED_IN_CASH_UNDONE","PAYMENT_CHARGEBACK_REQUESTED","PAYMENT_CHARGEBACK_DISPUTE","PAYMENT_AWAITING_CHARGEBACK_REVERSAL","PAYMENT_DUNNING_RECEIVED","PAYMENT_DUNNING_REQUESTED","PAYMENT_BANK_SLIP_CANCELLED","PAYMENT_BANK_SLIP_VIEWED","PAYMENT_CHECKOUT_VIEWED","PAYMENT_CREDIT_CARD_CAPTURE_REFUSED","PAYMENT_CREDIT_CARD_INVALID","PAYMENT_PARTIALLY_REFUNDED","PAYMENT_SPLIT_CANCELLED","PAYMENT_SPLIT_DIVERGENCE_BLOCK","PAYMENT_SPLIT_DIVERGENCE_BLOCK_FINISHED","PAYMENT_SPLIT_DONE","INVOICE_CREATED","INVOICE_UPDATED","INVOICE_SYNCHRONIZED","INVOICE_AUTHORIZED","INVOICE_PROCESSING_CANCELLATION","INVOICE_CANCELED","INVOICE_CANCELLATION_DENIED","INVOICE_ERROR","TRANSFER_CREATED","TRANSFER_PENDING","TRANSFER_IN_BANK_PROCESSING","TRANSFER_BLOCKED","TRANSFER_DONE","TRANSFER_FAILED","TRANSFER_CANCELLED","BILL_CREATED","BILL_PENDING","BILL_BANK_PROCESSING","BILL_PAID","BILL_CANCELLED","BILL_FAILED","BILL_REFUNDED","RECEIVABLE_ANTICIPATION_CANCELLED","RECEIVABLE_ANTICIPATION_SCHEDULED","RECEIVABLE_ANTICIPATION_PENDING","RECEIVABLE_ANTICIPATION_CREDITED","RECEIVABLE_ANTICIPATION_DEBITED","RECEIVABLE_ANTICIPATION_DENIED","RECEIVABLE_ANTICIPATION_OVERDUE","MOBILE_PHONE_RECHARGE_PENDING","MOBILE_PHONE_RECHARGE_CANCELLED","MOBILE_PHONE_RECHARGE_CONFIRMED","MOBILE_PHONE_RECHARGE_REFUNDED","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_APPROVED","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_AWAITING_APPROVAL","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_PENDING","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_REJECTED","ACCOUNT_STATUS_COMMERCIAL_INFO_APPROVED","ACCOUNT_STATUS_COMMERCIAL_INFO_AWAITING_APPROVAL","ACCOUNT_STATUS_COMMERCIAL_INFO_EXPIRED","ACCOUNT_STATUS_COMMERCIAL_INFO_EXPIRING_SOON","ACCOUNT_STATUS_COMMERCIAL_INFO_PENDING","ACCOUNT_STATUS_COMMERCIAL_INFO_REJECTED","ACCOUNT_STATUS_DOCUMENT_APPROVED","ACCOUNT_STATUS_DOCUMENT_AWAITING_APPROVAL","ACCOUNT_STATUS_DOCUMENT_PENDING","ACCOUNT_STATUS_DOCUMENT_REJECTED","ACCOUNT_STATUS_GENERAL_APPROVAL_APPROVED","ACCOUNT_STATUS_GENERAL_APPROVAL_AWAITING_APPROVAL","ACCOUNT_STATUS_GENERAL_APPROVAL_PENDING","ACCOUNT_STATUS_GENERAL_APPROVAL_REJECTED","SUBSCRIPTION_CREATED","SUBSCRIPTION_UPDATED","SUBSCRIPTION_INACTIVATED","SUBSCRIPTION_DELETED","SUBSCRIPTION_SPLIT_DISABLED","SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK","SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED","CHECKOUT_CREATED","CHECKOUT_CANCELED","CHECKOUT_EXPIRED","CHECKOUT_PAID","BALANCE_VALUE_BLOCKED","BALANCE_VALUE_UNBLOCKED","INTERNAL_TRANSFER_CREDIT","INTERNAL_TRANSFER_DEBIT","ACCESS_TOKEN_CREATED","ACCESS_TOKEN_DELETED","ACCESS_TOKEN_DISABLED","ACCESS_TOKEN_ENABLED","ACCESS_TOKEN_EXPIRED","ACCESS_TOKEN_EXPIRING_SOON","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CREATED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_ACTIVATED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_EXPIRED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_REFUSED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CREATED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_SCHEDULED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_REFUSED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CANCELLED","PIX_AUTOMATIC_RECURRING_ELIGIBILITY_UPDATED"] | ["PAYMENT_RECEIVED","PAYMENT_CONFIRMED"] |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | WebhookConfigGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Como reativar fila interrompida](../guias/como-reativar-fila-interrompida.md)
- [Webhooks](../guias/webhooks-2.md)
- [Tipos de envio](../guias/tipos-de-envio.md)
- [Receba eventos do Asaas no seu endpoint de Webhook](../guias/receba-eventos-do-asaas-no-seu-endpoint-de-webhook.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-webhook-existente)

## Remover um webhook

`asaasfy webhooks delete` · `DELETE /v3/webhooks/{id}`

Tool MCP `asaas_webhooks` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Este endpoint remove um webhook.

Remove definitivamente uma configuração de Webhook pelo ID.

Use esta operação quando a integração não precisar mais receber notificações pela configuração informada.

> ### Cuidado
>
> A remoção é irreversível. Após a exclusão, novos eventos e novas tentativas de entrega deixam de ser enviados para esse Webhook.
>
> Para voltar a receber eventos, será necessário criar uma nova configuração.

A remoção não altera eventos que já foram processados.

A API retorna `404` quando o ID informado não existe ou o Webhook não pertence à conta autenticada.

#### Conteúdos relacionados

##### Guides

* [Webhooks](https://docs.asaas.com/docs/webhooks-2)
* [Criar novo Webhook pela API](https://docs.asaas.com/docs/criar-novo-webhook-pela-api)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do webhook | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | WebhookConfigDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Webhooks](../guias/webhooks-2.md)
- [Criar novo Webhook pela API](../guias/criar-novo-webhook-pela-api.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-webhook)

## Remover penalização de webhook

`asaasfy webhooks remove-backoff` · `POST /v3/webhooks/{id}/removeBackoff`

Tool MCP `asaas_webhooks` com `operation: "remove-backoff"`.

Utilize este endpoint para remover a penalização de todos os webhooks penalizados de uma configuração.

Remove o backoff aplicado a uma configuração de Webhook pelo ID, permitindo uma nova tentativa de entrega sem aguardar o intervalo restante da penalização.

Use esta operação somente após corrigir a causa das falhas, enquanto a configuração ainda estiver penalizada. Ela não reativa uma fila já interrompida; após 15 falhas consecutivas, utilize o fluxo de reativação.

> ### Atenção
>
> Este endpoint possui um rate limit mais restrito e não deve ser utilizado para remover penalizações repetidamente de forma automatizada.

#### Conteúdos relacionados

##### Guides

* [Penalização de filas](https://docs.asaas.com/docs/penaliza%C3%A7%C3%A3o-de-filas)
* [Como reativar fila interrompida](https://docs.asaas.com/docs/como-reativar-fila-interrompida)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da configuração de webhook | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 204 | No Content | — |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Penalização de filas](../guias/penalização-de-filas.md)
- [Como reativar fila interrompida](../guias/como-reativar-fila-interrompida.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-penalizacao-webhook)
