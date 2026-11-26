# Negativações

Os endpoints de Negativações permitem identificar cobranças elegíveis, simular e solicitar a negativação de uma dívida, acompanhar o processo e executar ações sobre uma negativação existente.

### Operações disponíveis

* **Elegibilidade e simulação:** identifique cobranças disponíveis para negativação e consulte previamente as condições aplicáveis, individualmente ou em lote.
* **Solicitação:** inicie o processo de negativação vinculado a uma cobrança existente.
* **Consulta e acompanhamento:** liste ou recupere negativações, consulte o histórico do processo e os pagamentos recebidos por meio da renegociação da dívida.
* **Ações posteriores:** reenvie documentos quando uma nova análise for necessária ou solicite o cancelamento de uma negativação elegível.

> ### Acompanhamento de mudanças
>
> Para acompanhar a solicitação e a conclusão da negativação, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem ou recuperação.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

## Criar uma negativação

`asaasfy payment-dunnings create` · `POST /v3/paymentDunnings`

Tool MCP `asaas_payment_dunnings` com `operation: "create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Solicita a criação de uma negativação vinculada a uma cobrança existente.

Use esta operação para iniciar o processo de negativação de uma dívida já registrada no Asaas. Para validar previamente se uma cobrança está disponível para negativação e consultar as condições aplicáveis, utilize [Simular uma negativação](https://docs.asaas.com/reference/simular-uma-negativacao).

A conta precisa estar habilitada para criar negativações via API. Caso a funcionalidade ainda não esteja disponível, solicite a liberação ao seu gerente de contas Asaas.

Quando houver documentação comprobatória da dívida, ela pode ser enviada na solicitação. Caso a análise posterior exija novo envio de documentos, consulte `isNecessaryResendDocumentation` na negativação e utilize [Reenviar documentos](https://docs.asaas.com/reference/reenviar-documentos).

> ### Acompanhamento da negativação
>
> A criação inicia o processo de negativação, mas não representa sua conclusão.
>
> O evento `PAYMENT_DUNNING_REQUESTED` indica que a negativação foi solicitada. Quando o processo de negativação for concluído, será enviado `PAYMENT_DUNNING_RECEIVED`.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para consultar posteriormente o estado e os dados da solicitação, utilize [Recuperar uma única negativação](https://docs.asaas.com/reference/recuperar-uma-unica-negativacao).

#### Conteúdos relacionados

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `payment` | string | sim | Identificador único da cobrança a ser recuperada no Asaas | — | pay_080225913252 |
| `type` | string | sim | Tipo de negativação | ["CREDIT_BUREAU"] | CREDIT_BUREAU |
| `description` | string | não | Descrição do produto ou serviço prestado | — | Duas mesas com 8 cadeiras solicitadas via encomenda no dia 01/05/2018 |
| `customerName` | string | sim | Nome do cliente | — | John Doe |
| `customerCpfCnpj` | string | sim | CPF ou CNPJ do cliente | — | 378.285.120-07 |
| `customerPrimaryPhone` | string | sim | Telefone principal do cliente | — | (11) 99999-9999 |
| `customerSecondaryPhone` | string | não | Telefone secundário do cliente | — | (11) 99999-9999 |
| `customerPostalCode` | string | sim | CEP do endereço do cliente | — | 99050-460 |
| `customerAddress` | string | sim | Logradouro do cliente | — | Rua Izaías Fontana |
| `customerAddressNumber` | string | sim | Número do endereço do cliente | — | 123 |
| `customerComplement` | string | não | Complemento do endereço do cliente | — | AP 101 |
| `customerProvince` | string | sim | Bairro do cliente | — | Petrópolis |
| `documents` | string (binary) | não | Nota fiscal e/ou contrato com firma reconhecida em cartório | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningShowResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-uma-negativacao)

## Listar negativações

`asaasfy payment-dunnings list` · `GET /v3/paymentDunnings`

Tool MCP `asaas_payment_dunnings` com `operation: "list"`.

Lista as negativações da conta conforme os filtros informados.

Use esta operação para localizar conjuntos de negativações por cobrança, status, tipo ou período de solicitação. Para consultar os dados de uma negativação específica pelo ID, utilize [Recuperar uma única negativação](https://docs.asaas.com/reference/recuperar-uma-unica-negativacao).

> ### Acompanhamento da negativação
>
> Para acompanhar o início e a conclusão do processo de negativação, utilize os eventos `PAYMENT_DUNNING_REQUESTED` e `PAYMENT_DUNNING_RECEIVED`.
>
> Use esta listagem para consultas por filtros, recuperação operacional ou conciliação.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `requestStartDate` | string | não | Filtrar a partir da data de solicitação inicial | — | — |
| `requestEndDate` | string | não | Filtrar a partir da data de solicitação final | — | — |
| `status` | string | não | Filtrar por status da negativação | — | — |
| `type` | string | não | Filtrar por tipo de negativação | — | — |
| `payment` | string | não | Filtrar por negativações de uma determinada cobrança | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `offset` | integer | não | Elemento inicial da lista | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-negativacoes)

## Simular uma negativação

`asaasfy payment-dunnings simulate` · `POST /v3/paymentDunnings/simulate`

Tool MCP `asaas_payment_dunnings` com `operation: "simulate"`.

Simula uma negativação para uma cobrança existente.

Use esta operação para consultar previamente as condições aplicáveis à cobrança antes de solicitar a negativação. A simulação não cria uma negativação.

Para efetivar a solicitação após a avaliação da simulação, utilize [Criar uma negativação](https://docs.asaas.com/reference/criar-uma-negativacao).

Para consultar, em lote, cobranças disponíveis para negativação acompanhadas das respectivas simulações, utilize [Listar cobranças disponíveis para negativação](https://docs.asaas.com/reference/listar-cobrancas-disponiveis-para-negativacao).

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `payment` | string | não | Identificador único da cobrança a ser recuperada no Asaas | — | — |

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningSimulateResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

[Documentação oficial](https://docs.asaas.com/reference/simular-uma-negativacao)

## Recuperar uma única negativação

`asaasfy payment-dunnings get` · `GET /v3/paymentDunnings/{id}`

Tool MCP `asaas_payment_dunnings` com `operation: "get"`.

Recupera os dados de uma negativação pelo ID.

Use esta operação para consultar pontualmente o estado atual da negativação e as informações necessárias para ações posteriores.

A resposta também indica se a negativação pode ser cancelada por meio de `canBeCancelled` e se é necessário reenviar documentação por meio de `isNecessaryResendDocumentation`. Quando aplicável, utilize [Cancelar negativação](https://docs.asaas.com/reference/cancelar-negativacao) ou [Reenviar documentos](https://docs.asaas.com/reference/reenviar-documentos).

> ### Acompanhamento da negativação
>
> Para acompanhar a solicitação e a conclusão do processo, utilize os eventos `PAYMENT_DUNNING_REQUESTED` e `PAYMENT_DUNNING_RECEIVED` em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação do estado atual ou validação das condições para ações posteriores.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para consultar a evolução registrada ao longo do processo, utilize [Listar histórico de eventos](https://docs.asaas.com/reference/listar-historico-de-eventos).

#### Conteúdos relacionados

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da negativação no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningShowResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-negativacao)

## Listar histórico de eventos

`asaasfy payment-dunnings history-list` · `GET /v3/paymentDunnings/{id}/history`

Tool MCP `asaas_payment_dunnings` com `operation: "history-list"`.

Retorna uma lista paginada com os eventos que ocorreram desde do início da negativação da cobrança.

Lista, de forma paginada, o histórico de eventos registrados desde o início de uma negativação.

Use esta operação para consultar a evolução já registrada no processo de uma negativação específica. Para recuperar o estado atual e os demais dados da negativação, utilize [Recuperar uma única negativação](https://docs.asaas.com/reference/recuperar-uma-unica-negativacao).

> ### Histórico e Webhooks
>
> Este endpoint retorna o histórico registrado da negativação.
>
> Para acompanhar novos marcos do processo em tempo real, utilize os eventos `PAYMENT_DUNNING_REQUESTED` e `PAYMENT_DUNNING_RECEIVED`. Esses Webhooks não substituem este endpoint quando for necessário consultar o histórico completo da negativação.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da negativação no Asaas | — | — |

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningListHistoryResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-historico-de-eventos)

## Listar pagamentos recebidos

`asaasfy payment-dunnings partial-payments-list` · `GET /v3/paymentDunnings/{id}/partialPayments`

Tool MCP `asaas_payment_dunnings` com `operation: "partial-payments-list"`.

Retorna uma lista paginada com os pagamentos recebidos por meio da renegociação da dívida.

Lista, de forma paginada, os pagamentos recebidos por meio da renegociação da dívida associada a uma negativação.

Use esta operação para consultar os recebimentos registrados durante o processo de recuperação do débito. A lista pode representar pagamentos parciais ou a quitação da dívida, conforme o andamento da renegociação.

Para consultar o estado atual e os demais dados da negativação, utilize [Recuperar uma única negativação](https://docs.asaas.com/reference/recuperar-uma-unica-negativacao).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da negativação no Asaas | — | — |

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningListPartialPaymentsResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/listar-pagamentos-recebidos)

## Listar cobranças disponíveis para negativação

`asaasfy payment-dunnings eligible-payments-list` · `GET /v3/paymentDunnings/paymentsAvailableForDunning`

Tool MCP `asaas_payment_dunnings` com `operation: "eligible-payments-list"`.

Retorna uma lista paginada de cobranças possíveis de negativação em conjunto com uma simulação de valores para cada tipo de negativação.

Lista, de forma paginada, as cobranças disponíveis para negativação, acompanhadas da simulação de valores para os tipos de negativação aplicáveis.

Use esta operação para identificar cobranças que podem seguir para negativação e consultar previamente as condições disponíveis antes da solicitação.

A consulta não cria uma negativação. Para simular uma cobrança específica, utilize [Simular uma negativação](https://docs.asaas.com/reference/simular-uma-negativacao). Para efetivar a solicitação, utilize [Criar uma negativação](https://docs.asaas.com/reference/criar-uma-negativacao).

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningPaymentsAvailableForDunningResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/listar-cobrancas-disponiveis-para-negativacao)

## Reenviar documentos

`asaasfy payment-dunnings documents-upload` · `POST /v3/paymentDunnings/{id}/documents`

Tool MCP `asaas_payment_dunnings` com `operation: "documents-upload"`.

Permite o reenvio dos documentos de uma negativação em caso de negação.

 Utilize a propriedade `isNecessaryResendDocumentation` retornado no objeto de negativação para verificar se é preciso o reenvio da documentação.

 Após o reenvio sua negativação retornará para o status de `AWAITING_APPROVAL`.

Reenvia os documentos de uma negativação que exige nova documentação após uma negação.

Antes de utilizar esta operação, consulte a negativação e verifique `isNecessaryResendDocumentation`. O reenvio deve ser realizado quando essa propriedade indicar que uma nova documentação é necessária.

> ### Nova análise
>
> Após o reenvio dos documentos, a negativação retorna para o status `AWAITING_APPROVAL`.
>
> Esse status indica que a documentação foi reenviada para continuidade da análise e não que a negativação já foi aprovada.

Para verificar `isNecessaryResendDocumentation` e consultar o estado atual do processo, utilize [Recuperar uma única negativação](https://docs.asaas.com/reference/recuperar-uma-unica-negativacao).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da negativação no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `documents` | string (binary) | sim | Nota fiscal e/ou contrato com firma reconhecida em cartório | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningSaveDocumentsResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/reenviar-documentos)

## Cancelar negativação

`asaasfy payment-dunnings cancel` · `POST /v3/paymentDunnings/{id}/cancel`

Tool MCP `asaas_payment_dunnings` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Permite o cancelamento de uma negativação. Utilize a propriedade `canBeCancelled` retornado no objeto de negativação para verificar se a negativação pode ser cancelada.

Caso a negativação já tenha sido iniciada, ao solicitar o cancelamento a negativação ficará com o status de `AWAITING_CANCELLATION` até que seja efetivamente cancelada (`CANCELLED`).

Solicita o cancelamento de uma negativação.

Antes de utilizar esta operação, consulte a negativação e verifique `canBeCancelled`. O cancelamento deve ser solicitado somente quando essa propriedade indicar que a operação está disponível.

> ### Processamento do cancelamento
>
> Se a negativação já tiver sido iniciada, a solicitação altera seu status para `AWAITING_CANCELLATION` até que o cancelamento seja efetivamente concluído com o status `CANCELLED`.
>
> Nesse cenário, a solicitação de cancelamento não representa a conclusão imediata do processo. Para confirmar o estado final, utilize [Recuperar uma única negativação](https://docs.asaas.com/reference/recuperar-uma-unica-negativacao).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da negativação a ser cancelada. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDunningCancelResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/cancelar-negativacao)
