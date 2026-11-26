# Pix Automático

Os endpoints de Pix Automático permitem criar e gerenciar autorizações para cobranças recorrentes via Pix, consultar o processamento das instruções de pagamento e solicitar retentativas quando aplicável.

### Operações disponíveis

* **Autorizações:** crie autorizações, consulte as autorizações existentes e cancele uma recorrência autorizada.
* **Instruções de pagamento:** liste ou recupere as instruções geradas para processar as cobranças recorrentes vinculadas às autorizações.
* **Retentativas:** crie uma nova instrução para retentar o pagamento de uma cobrança que não foi liquidada no vencimento, quando a autorização permitir esse fluxo.

> ### Acompanhamento de mudanças
>
> Para acompanhar ativação, recusa, cancelamento e outras mudanças nas autorizações e instruções de pagamento, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem ou recuperação.
>
> [Consulte os eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico).

Para entender a jornada de autorização e processamento das cobranças recorrentes, consulte [Pix Automático](https://docs.asaas.com/docs/pix-automatico).

## Criar uma autorização

`asaasfy pix-automatic authorizations-create` · `POST /v3/pix/automatic/authorizations`

Tool MCP `asaas_pix_automatic` com `operation: "authorizations-create"`.

Cria uma autorização de Pix Automático vinculada a um cliente e gera o QR Code imediato utilizado no primeiro pagamento e na obtenção do consentimento para os pagamentos recorrentes.

O modo definido em `paymentCreationMode` determina se as cobranças dos próximos ciclos serão criadas pela aplicação ou automaticamente por uma assinatura.

> ### Ativação da autorização
>
> A criação da autorização não significa que ela já está ativa. A resposta disponibiliza o `id` da autorização e o QR Code do primeiro pagamento.
>
> Após a conclusão do primeiro pagamento e da autorização pelo pagador, a autorização passa para `ACTIVE`. Acompanhe essa mudança pelos Webhooks de Pix Automático.
>
> [Consulte os eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico).

#### Conteúdos relacionados

##### Guides

* [Implementação do Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)
* [Processo de retentativas](https://docs.asaas.com/docs/pix-autom%C3%A1tico-processo-de-retentativas-jornada-3-api)

##### Webhooks

* [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `frequency` | string | sim | Frequência dos pagamentos periódicos | ["WEEKLY","MONTHLY","QUARTERLY","SEMIANNUALLY","ANNUALLY"] | MONTHLY |
| `contractId` | string | sim | Número, identificador, ou código que representa o objeto da autorização | — | CONTRACT-123 |
| `startDate` | string (date) | sim | Inicio da vigência da autorização e dos pagamentos | — | 2024-01-01 |
| `finishDate` | string (date) | não | Fim da vigência da autorização. Opcional caso o Pix Automático seja de prazo indeterminado | — | 2024-12-31 |
| `value` | number | não | Valor fixo para as cobranças periódicas. | — | 100 |
| `description` | string | não | Descrição | — | Serviços de Streaming de Música e Filmes |
| `customerId` | string | sim | Identificador único do cliente | — | cus_000005735721 |
| `immediateQrCode` | object | sim | Cobrança imediata atrelada a ativação da autorização | — | — |
| `immediateQrCode.pixKey` | string | não | Chave Pix atrelada a primeira cobrança | — | b6295ee1-f054-47d1-9e90-ee57b74f60d9 |
| `immediateQrCode.expirationSeconds` | integer (int32) | sim | Tempo de expiração em segundos para a primeira cobrança | — | 3600 |
| `immediateQrCode.originalValue` | number | sim | Valor original da primeira cobrança | — | 100 |
| `immediateQrCode.description` | string | não | Descrição da primeira cobrança | — | Taxa de criação de conta |
| `minLimitValue` | number | não | Se o usuário pagador atribuir um valor máximo para os pagamentos daquela autorização, ele não poderá ser inferior ao piso definido pelo usuário recebedor. Não pode ser preenchido nas autorizações de valor fixo, ou seja, com campo valor preenchido | — | 50 |
| `paymentCreationMode` | string | não | Modo de criação dos pagamentos vinculados à autorização. Utilize `SUBSCRIPTION` para que as cobranças sejam geradas automaticamente por uma assinatura ou `MANUAL` para criar cada cobrança manualmente. Caso informado como `SUBSCRIPTION`, é obrigatório preencher o campo `value` para configuração da assinatura | ["MANUAL","SUBSCRIPTION"] | MANUAL |
| `retryPolicy` | string | não | Política de retentativa de cobranças da autorização. Utilize `ALLOW_THREE_IN_SEVEN_DAYS` para permitir até 3 retentativas nos 7 dias após o vencimento ou `NOT_ALLOWED` para desativar retentativas | ["ALLOW_THREE_IN_SEVEN_DAYS","NOT_ALLOWED"] | ALLOW_THREE_IN_SEVEN_DAYS |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixReceiverAutomaticRecurringAuthorizationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para Pix Automático](../guias/eventos-para-pix-automático.md)
- [Implementação](../guias/pix-automatico-implementacao.md)
- [Processo de retentativas (Jornada 3 API)](../guias/pix-automático-processo-de-retentativas-jornada-3-api.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-uma-autorizacao-pix-automatico)

## Listar autorizações

`asaasfy pix-automatic authorizations-list` · `GET /v3/pix/automatic/authorizations`

Tool MCP `asaas_pix_automatic` com `operation: "authorizations-list"`.

Lista, de forma paginada, as autorizações de Pix Automático da conta conforme os filtros informados.

Use esta operação para localizar autorizações por cliente ou estado atual e para consultas pontuais, recuperação histórica ou conciliação. Quando o ID da autorização já for conhecido, utilize [Recuperar uma única autorização](https://docs.asaas.com/reference/recuperar-uma-unica-autorizacao-pix-automatico).

> ### Acompanhamento de mudanças
>
> Para acompanhar criação, ativação, recusa, cancelamento e expiração das autorizações, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico).

#### Conteúdos relacionados

##### Guides

* [Implementação do Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)

##### Webhooks

* [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `status` | string | não | Filtrar pelo status atual da autorização | — | — |
| `customerId` | string | não | Filtrar pelo identificador único do cliente | — | — |
| `subscriptionId` | string | não | Filtrar pelo identificador único da assinatura vinculada | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixReceiverAutomaticRecurringAuthorizationListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para Pix Automático](../guias/eventos-para-pix-automático.md)
- [Implementação](../guias/pix-automatico-implementacao.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-autorizacoes-pix-automatico)

## Recuperar uma única autorização

`asaasfy pix-automatic authorizations-get` · `GET /v3/pix/automatic/authorizations/{id}`

Tool MCP `asaas_pix_automatic` com `operation: "authorizations-get"`.

Recupera os dados e o estado atual de uma autorização de Pix Automático pelo ID.

Use esta operação para consultas pontuais quando o identificador da autorização já for conhecido, como validações de estado ou recuperação das configurações da recorrência.

> ### Acompanhamento de mudanças
>
> Para acompanhar alterações de estado da autorização, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico).

#### Conteúdos relacionados

##### Guides

* [Implementação do Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)

##### Webhooks

* [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da autorização de Pix Automático no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixReceiverAutomaticRecurringAuthorizationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para Pix Automático](../guias/eventos-para-pix-automático.md)
- [Implementação](../guias/pix-automatico-implementacao.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-autorizacao-pix-automatico)

## Cancelar uma autorização

`asaasfy pix-automatic authorizations-delete` · `DELETE /v3/pix/automatic/authorizations/{id}`

Tool MCP `asaas_pix_automatic` com `operation: "authorizations-delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cancela uma autorização ativa de Pix Automático pelo ID e encerra seu uso para novos pagamentos recorrentes.

Após o cancelamento, a autorização passa para `CANCELLED` e novas instruções de pagamento deixam de ser criadas. Instruções já agendadas também podem ser canceladas como consequência da operação.

> ### Acompanhamento do cancelamento
>
> Acompanhe o evento de cancelamento da autorização e, quando houver instruções já agendadas, os respectivos eventos de cancelamento por Webhook.
>
> [Consulte os Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook).

Uma autorização cancelada não pode ser utilizada para continuar a recorrência. Para retomar cobranças recorrentes desse cliente, crie uma nova autorização de Pix Automático.

#### Conteúdos relacionados

##### Guides

* [Implementação do Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)

##### Webhooks

* [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)
* [Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da autorização de Pix Automático no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixReceiverAutomaticRecurringAuthorizationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Fluxos de Webhook do Pix Automático](../guias/fluxos-de-webhook.md)
- [Implementação](../guias/pix-automatico-implementacao.md)
- [Eventos para Pix Automático](../guias/eventos-para-pix-automático.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-uma-autorizacao-pix-automatico)

## Recuperar uma única instrução de pagamento

`asaasfy pix-automatic payment-instructions-list` · `GET /v3/pix/automatic/paymentInstructions/{id}`

Tool MCP `asaas_pix_automatic` com `operation: "payment-instructions-list"`.

Recupera os dados e o estado atual de uma instrução de pagamento de Pix Automático pelo ID.

Use esta operação para consultas pontuais quando o identificador da instrução já for conhecido, inclusive para confirmar seu estado atual ou investigar uma recusa. Para localizar instruções quando o ID não for conhecido, utilize [Listar instruções de pagamento](https://docs.asaas.com/reference/listar-instrucoes-de-pagamento-pix-automatico).

A resposta permite relacionar a instrução à cobrança por `paymentId` e à autorização de origem por `authorization.id`. Quando `status` for `REFUSED`, utilize `refusalReason` para identificar a causa da recusa.

A API Key utilizada deve possuir a permissão `PIX_AUTOMATIC:READ`.

> ### Acompanhamento de mudanças
>
> Para acompanhar agendamento, recusa e cancelamento das instruções, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> O estado `DONE` pode ser retornado pela API, mas a conclusão financeira da cobrança deve ser acompanhada pelos eventos de cobrança previstos no fluxo do Pix Automático.
>
> [Consulte os Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook).

#### Conteúdos relacionados

##### Guides

* [Implementação do Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)
* [Motivos de Recusa](https://docs.asaas.com/docs/motivos-de-recusa)

##### Webhooks

* [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)
* [Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da instrução de pagamento de Pix Automático no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixAutomaticRecurringPaymentInstructionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Fluxos de Webhook do Pix Automático](../guias/fluxos-de-webhook.md)
- [Implementação](../guias/pix-automatico-implementacao.md)
- [Motivos de Recusa](../guias/motivos-de-recusa.md)
- [Eventos para Pix Automático](../guias/eventos-para-pix-automático.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-instrucao-de-pagamento-pix-automatico)

## Listar instruções de pagamento

`asaasfy pix-automatic payment-instructions-get` · `GET /v3/pix/automatic/paymentInstructions`

Tool MCP `asaas_pix_automatic` com `operation: "payment-instructions-get"`.

Lista as instruções de pagamento de Pix Automático conforme os filtros informados.

Cada instrução representa o processamento de uma cobrança recorrente na instituição do pagador. Use esta operação para localizar instruções por autorização, cliente, cobrança ou estado atual.

Para consultar os detalhes de uma instrução específica, utilize [Recuperar uma única instrução de pagamento](https://docs.asaas.com/reference/recuperar-uma-unica-instrucao-de-pagamento-pix-automatico).

> ### Acompanhamento de mudanças
>
> Para acompanhar criação, agendamento, recusa e cancelamento das instruções, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> O estado `DONE` pode ser retornado pela API, mas a conclusão financeira da cobrança deve ser acompanhada pelos eventos de cobrança previstos no fluxo do Pix Automático.
>
> [Consulte os Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook).

#### Conteúdos relacionados

##### Guides

* [Implementação do Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)
* [Motivos de Recusa](https://docs.asaas.com/docs/motivos-de-recusa)

##### Webhooks

* [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)
* [Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `authorizationId` | string | não | Filtrar pelo identificador único da autorização da instrução | — | — |
| `customerId` | string | não | Filtrar pelo identificador único do cliente | — | — |
| `paymentId` | string | não | Filtrar pelo identificador único da cobrança | — | — |
| `status` | string | não | Filtrar pelo status da instrução | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixAutomaticRecurringPaymentInstructionListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Fluxos de Webhook do Pix Automático](../guias/fluxos-de-webhook.md)
- [Implementação](../guias/pix-automatico-implementacao.md)
- [Motivos de Recusa](../guias/motivos-de-recusa.md)
- [Eventos para Pix Automático](../guias/eventos-para-pix-automático.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-instrucoes-de-pagamento-pix-automatico)

## Criar retentativa de instrução de pagamento

`asaasfy pix-automatic payment-instructions-retry` · `POST /v3/pix/automatic/paymentInstructions/{id}/retries`

Tool MCP `asaas_pix_automatic` com `operation: "payment-instructions-retry"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria uma nova instrução de pagamento para retentar o débito de uma cobrança de Pix Automático que não foi liquidada no vencimento.

Use esta operação com o ID da instrução original recusada. A autorização deve permitir retentativas, e `dueDate` deve respeitar a política configurada. A nova tentativa mantém o mesmo valor da cobrança original.

Quando aceita, a operação cria uma nova instrução. Ela pode ser identificada por `purpose` igual a `RETRY_AFTER_DUE_DATE`, enquanto `retryAttempt` indica o número da tentativa.

> ### Retentativas
>
> Não crie uma nova retentativa antes de conhecer o resultado da tentativa atual.
>
> Acompanhe o processamento pelos Webhooks do Pix Automático.
>
> [Consulte o processo de retentativas](https://docs.asaas.com/docs/pix-autom%C3%A1tico-processo-de-retentativas-jornada-3-api).

#### Conteúdos relacionados

##### Guides

* [Processo de retentativas](https://docs.asaas.com/docs/pix-autom%C3%A1tico-processo-de-retentativas-jornada-3-api)
* [Motivos de Recusa](https://docs.asaas.com/docs/motivos-de-recusa)

##### Webhooks

* [Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da instrução de pagamento de Pix Automático no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `dueDate` | string (date) | sim | Data de vencimento | — | 2020-01-31 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 201 | Created | PixAutomaticRecurringPaymentInstructionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Processo de retentativas (Jornada 3 API)](../guias/pix-automático-processo-de-retentativas-jornada-3-api.md)
- [Motivos de Recusa](../guias/motivos-de-recusa.md)
- [Fluxos de Webhook do Pix Automático](../guias/fluxos-de-webhook.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-retentativa-de-instrucao-de-pagamento-pix-automatico)
