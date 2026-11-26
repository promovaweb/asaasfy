# Chargeback

Os endpoints de Chargeback permitem consultar contestações relacionadas a cobranças e criar uma disputa quando houver evidências para contestar um chargeback elegível.

A abertura da disputa envia os documentos para análise, mas não garante a reversão do chargeback.

### Operações disponíveis

* **Consulta:** liste os chargebacks da conta ou recupere uma contestação específica para consulta e conciliação.
* **Disputa:** envie documentos e evidências para contestar um chargeback elegível.

> ### Acompanhamento de mudanças
>
> Utilize Webhooks para identificar novos chargebacks e acompanhar a evolução das disputas, em vez de consultar os endpoints repetidamente.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para interpretar os status e motivos retornados durante o processo, consulte [Chargeback](https://docs.asaas.com/docs/chargeback).

## Criar disputa de chargeback

`asaasfy chargebacks dispute` · `POST /v3/chargebacks/{id}/dispute`

Tool MCP `asaas_chargebacks` com `operation: "dispute"`.

Cria uma disputa para um chargeback elegível, enviando documentos que serão utilizados na análise da contestação.

Use esta operação quando o chargeback já estiver registrado e houver evidências para contestá-lo.

> ### Resultado da disputa
>
> A criação da disputa não garante a reversão do chargeback.
>
> Para acompanhar a evolução do processo, utilize os [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas) e considere o status atual do chargeback.

#### Conteúdos relacionados

##### Guides

* [Chargeback](https://docs.asaas.com/docs/chargeback)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do chargeback para o qual a disputa será criada. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `files` | string (binary) | sim | Arquivos para criar a disputa (Máximo: 11). | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | ChargebackSaveDisputeResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Chargeback](../guias/chargeback.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-disputa-de-chargeback)

## Listar chargebacks

`asaasfy chargebacks list` · `GET /v3/chargebacks/`

Tool MCP `asaas_chargebacks` com `operation: "list"`.

Este método retorna uma lista paginada com todos os chargebacks para o(s) filtro(s) informado(s).

Lista os chargebacks da conta conforme os filtros informados.

Use esta operação para consultas consolidadas, recuperação ou conciliação de chargebacks. A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao) e representa o estado dos chargebacks no momento da consulta.

Quando disponível, `deadlineToSendDisputeDocuments` informa a data limite registrada para envio dos documentos da disputa.

> ### Acompanhamento de mudanças
>
> Para acompanhar novos chargebacks e mudanças relacionadas ao processo de disputa, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para contestar um chargeback elegível retornado pela listagem, utilize [Criar disputa de chargeback](https://docs.asaas.com/reference/criar-disputa-de-chargeback).

#### Conteúdos relacionados

##### Guides

* [Chargeback](https://docs.asaas.com/docs/chargeback)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `creditCardBrand` | string | não | Filtrar por bandeira do cartão utilizado. | — | — |
| `originDisputeDate[le]` | string | não | Filtrar até uma data de abertura de chargeback. | — | — |
| `originDisputeDate[ge]` | string | não | Filtrar a partir de uma data de abertura de chargeback. | — | — |
| `originTransactionDate[le]` | string | não | Filtrar até uma data de transação. | — | — |
| `originTransactionDate[ge]` | string | não | Filtrar a partir de uma data de transação. | — | — |
| `status` | string | não | Filtrar por status do chargeback. | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | ChargebackListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Chargeback](../guias/chargeback.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-chargebacks)

## Recuperar um único chargeback

`asaasfy chargebacks get` · `GET /v3/payments/{id}/chargeback`

Tool MCP `asaas_chargebacks` com `operation: "get"`.

Este endpoint recupera um chargeback específico a partir do ID de uma cobrança ou parcelamento.

Recupera os dados do chargeback associado a uma cobrança.

Use esta operação para consultar pontualmente o estado e as informações de um chargeback já registrado. A resposta representa a situação do processo no momento da consulta.

> ### Acompanhamento de mudanças
>
> Para acompanhar novos chargebacks e mudanças relacionadas ao processo de disputa, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para consultas consolidadas ou por filtros, utilize [Listar chargebacks](https://docs.asaas.com/reference/listar-chargebacks).

#### Conteúdos relacionados

##### Guides

* [Chargeback](https://docs.asaas.com/docs/chargeback)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do pagamento ou do parcelamento para o qual o chargeback será recuperado. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentChargebackResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Chargeback](../guias/chargeback.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-chargeback)
