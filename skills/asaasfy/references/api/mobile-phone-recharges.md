# Recargas de celular

Os endpoints de Recargas de celular permitem consultar as opções disponíveis para um número, solicitar recargas, consultar as operações realizadas e cancelar recargas elegíveis.

### Operações disponíveis

* **Consulta prévia:** identifique a operadora do número e consulte os valores disponíveis antes de solicitar a recarga.
* **Solicitação:** crie uma recarga de celular para o número e valor selecionados.
* **Consulta:** liste as recargas solicitadas pela conta ou recupere uma operação específica para consulta e conciliação.
* **Cancelamento:** cancele uma recarga quando a operação ainda permitir essa ação.

> ### Acompanhamento de mudanças
>
> A solicitação não confirma a conclusão da recarga. Para acompanhar seu processamento, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem ou recuperação.
>
> [Consulte os eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular).

## Solicitar recarga

`asaasfy mobile-phone-recharges create` · `POST /v3/mobilePhoneRecharges`

Tool MCP `asaas_mobile_phone_recharges` com `operation: "create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Solicita uma recarga de celular para o número e o valor informados.

Para identificar a operadora e consultar os valores disponíveis antes da solicitação, utilize [Buscar qual provedor o número pertence e os valores disponíveis para recarga](https://docs.asaas.com/reference/buscar-qual-provedor-o-numero-pertence-e-os-valores-disponiveis-para-recarga).

A resposta da solicitação representa a recarga criada, mas não confirma sua conclusão. Se a conta utilizar o mecanismo de validação de saques por Webhook, a operação também pode aguardar aprovação antes do processamento.

> ### Acompanhamento da recarga
>
> Acompanhe o resultado pelos Webhooks de recarga de celular, incluindo confirmação, cancelamento e estorno.
>
> [Consulte os eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular).

#### Conteúdos relacionados

##### Guides

* [Mecanismo para validação de saque via Webhooks](https://docs.asaas.com/docs/mecanismo-para-validacao-de-saque-via-webhooks)

##### Webhooks

* [Eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `value` | number | sim | Valor da recarga | — | 15 |
| `phoneNumber` | string | sim | Número do celular | — | 63997365512 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MobilePhoneRechargeGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para recargas de celular](../guias/webhook-para-recargas-de-celular.md)
- [Mecanismo para validação de saque via webhooks](../guias/mecanismo-para-validacao-de-saque-via-webhooks.md)

[Documentação oficial](https://docs.asaas.com/reference/solicitar-recarga)

## Listar recargas de celular

`asaasfy mobile-phone-recharges list` · `GET /v3/mobilePhoneRecharges`

Tool MCP `asaas_mobile_phone_recharges` com `operation: "list"`.

Lista, de forma paginada, as recargas de celular solicitadas pela conta Asaas.

Use esta operação para consultas pontuais, recuperação histórica ou conciliação. Quando o ID da recarga já for conhecido, utilize [Recuperar uma única recarga de celular](https://docs.asaas.com/reference/recuperar-uma-unica-recarga-de-celular).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado das recargas, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> [Consulte os eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular).

#### Conteúdos relacionados

##### Webhooks

* [Eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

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
| 200 | Ok | MobilePhoneRechargeListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para recargas de celular](../guias/webhook-para-recargas-de-celular.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-recargas-de-celular)

## Recuperar uma única recarga de celular

`asaasfy mobile-phone-recharges get` · `GET /v3/mobilePhoneRecharges/{id}`

Tool MCP `asaas_mobile_phone_recharges` com `operation: "get"`.

Recupera os dados e o estado atual de uma recarga de celular pelo ID.

Use esta operação para consultas pontuais quando o identificador da recarga já for conhecido. A resposta informa os dados atuais da operação, incluindo o estado da recarga e se ela ainda pode ser cancelada.

Quando `canBeCancelled` for `true`, a recarga pode ser cancelada por meio de [Cancelar uma recarga de celular](https://docs.asaas.com/reference/cancelar-uma-recarga-de-celular).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado da recarga, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular).

#### Conteúdos relacionados

##### Webhooks

* [Eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da recarga de celular no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MobilePhoneRechargeGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para recargas de celular](../guias/webhook-para-recargas-de-celular.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-recarga-de-celular)

## Cancelar uma recarga de celular

`asaasfy mobile-phone-recharges cancel` · `POST /v3/mobilePhoneRecharges/{id}/cancel`

Tool MCP `asaas_mobile_phone_recharges` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Permite o cancelamento da recarga de celular. Utilize a propriedade `canBeCancelled` para verificar se a recarga pode ser cancelada. Ao ser cancelado a recarga não será realizada.

Cancela uma recarga de celular que ainda esteja elegível para cancelamento.

Antes de solicitar o cancelamento, consulte a recarga e valide `canBeCancelled`. Quando a recarga é cancelada, ela não será executada.

Para consultar a elegibilidade antes da operação, utilize [Recuperar uma única recarga de celular](https://docs.asaas.com/reference/recuperar-uma-unica-recarga-de-celular).

> ### Acompanhamento do cancelamento
>
> Utilize o evento `MOBILE_PHONE_RECHARGE_CANCELLED` para sincronizar o cancelamento na sua integração.
>
> [Consulte os eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da recarga de celular no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MobilePhoneRechargeGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para recargas de celular](../guias/webhook-para-recargas-de-celular.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-uma-recarga-de-celular)

## Buscar qual provedor o número pertence e os valores disponíveis para recarga

`asaasfy mobile-phone-recharges provider-get` · `GET /v3/mobilePhoneRecharges/{phoneNumber}/provider`

Tool MCP `asaas_mobile_phone_recharges` com `operation: "provider-get"`.

Identifica a operadora de um número de celular e retorna os valores disponíveis para recarga.

Use esta operação antes de [Solicitar uma recarga](https://docs.asaas.com/reference/solicitar-recarga) quando precisar consultar as opções disponíveis para o número informado.

Esta consulta não cria uma recarga nem inicia seu processamento.

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `phoneNumber` | string | sim | Número do celular que será consultado. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MobilePhoneRechargeFindProviderResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/buscar-qual-provedor-o-numero-pertence-e-os-valores-disponiveis-para-recarga)
