# Antecipações

Os endpoints de Antecipações permitem simular, solicitar, consultar e cancelar antecipações de recebíveis elegíveis, além de gerenciar a antecipação automática de cartão de crédito e consultar os limites disponíveis da conta.

### Operações disponíveis

* **Simulação e solicitação:** consulte as condições de uma antecipação antes de solicitá-la e envie a solicitação para uma cobrança ou parcelamento elegível.
* **Consulta e gerenciamento:** liste antecipações, recupere uma operação específica ou cancele uma antecipação já solicitada.
* **Antecipação automática:** ative, desative ou consulte a configuração de antecipação automática para recebíveis de cartão de crédito.
* **Limites:** consulte os valores disponíveis para antecipação de recebíveis de cartão de crédito e boleto.

> ### Acompanhamento de mudanças
>
> As solicitações possuem ciclo de processamento posterior. Utilize Webhooks para acompanhar mudanças de status e o resultado das antecipações, em vez de consultar os endpoints repetidamente.
>
> [Consulte os eventos de Webhook para antecipações](https://docs.asaas.com/docs/webhook-para-antecipacoes).

Para entender elegibilidade, simulação e solicitação, consulte [Introdução - Antecipação](https://docs.asaas.com/docs/antecipacoes).

## Recuperar uma única antecipação

`asaasfy anticipations get` · `GET /v3/anticipations/{id}`

Tool MCP `asaas_anticipations` com `operation: "get"`.

Recupera os dados atuais de uma antecipação pelo ID.

Use esta operação para consultas pontuais, recuperação ou conciliação de uma antecipação já identificada.

A resposta representa o estado da antecipação no momento da consulta.

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de status da antecipação, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos para antecipações](https://docs.asaas.com/docs/webhook-para-antecipacoes).

#### Conteúdos relacionados

##### Guides

* [Introdução à Antecipação](https://docs.asaas.com/docs/antecipacoes)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da antecipação no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AnticipationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para antecipações](../guias/webhook-para-antecipacoes.md)
- [Introdução - Antecipação](../guias/antecipacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-antecipacao)

## Solicitar antecipação

`asaasfy anticipations create` · `POST /v3/anticipations`

Tool MCP `asaas_anticipations` com `operation: "create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Solicita a antecipação de recebíveis de uma cobrança ou parcelamento elegível.

Informe `payment` para antecipar uma cobrança avulsa ou uma parcela individual. Para antecipar integralmente um parcelamento de cartão de crédito, informe `installment`. Parcelamentos por boleto devem ser antecipados por parcela.

Quando a [simulação da antecipação](https://docs.asaas.com/reference/simular-antecipa%C3%A7%C3%A3o) retornar `isDocumentationRequired: true`, envie a documentação necessária em `documents`.

Se a cobrança possuir Split, consulte as [regras de Split em cobranças antecipadas](https://docs.asaas.com/docs/split-em-cobrancas-antecipadas) antes de solicitar a antecipação.

> ### Acompanhamento da antecipação
>
> A solicitação possui um ciclo de processamento posterior.
>
> Utilize os [Eventos para antecipações](https://docs.asaas.com/docs/webhook-para-antecipacoes) para acompanhar mudanças de status e o resultado da operação.

#### Conteúdos relacionados

##### Guides

* [Introdução à Antecipação](https://docs.asaas.com/docs/antecipacoes)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `installment` | string | não | ID do parcelamento a ser antecipado | — | — |
| `payment` | string | não | ID da cobrança a ser antecipada | — | pay_626366773834 |
| `documents` | string (binary) | não | Arquivo | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AnticipationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Split em cobranças antecipadas](../guias/split-em-cobrancas-antecipadas.md)
- [Eventos para antecipações](../guias/webhook-para-antecipacoes.md)
- [Introdução - Antecipação](../guias/antecipacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/solicitar-antecipacao)

## Listar antecipações

`asaasfy anticipations list` · `GET /v3/anticipations`

Tool MCP `asaas_anticipations` com `operation: "list"`.

Lista as antecipações da conta conforme os filtros informados.

Use esta operação para consultas consolidadas ou processos de conciliação. A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de status das antecipações, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os Eventos para antecipações](https://docs.asaas.com/docs/webhook-para-antecipacoes).

#### Conteúdos relacionados

##### Guides

* [Introdução à Antecipação](https://docs.asaas.com/docs/antecipacoes)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `payment` | string | não | Filtrar antecipações de uma cobrança | — | — |
| `installment` | string | não | Filtrar antecipações de um parcelamento | — | — |
| `status` | string | não | Filtrar por status | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AnticipationListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para antecipações](../guias/webhook-para-antecipacoes.md)
- [Introdução - Antecipação](../guias/antecipacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-antecipacoes)

## Simular antecipação

`asaasfy anticipations simulate` · `POST /v3/anticipations/simulate`

Tool MCP `asaas_anticipations` com `operation: "simulate"`.

Simula as condições de antecipação de uma cobrança ou parcelamento antes da solicitação.

Informe `payment` para simular a antecipação de uma cobrança ou parcela individual, ou `installment` para simular a antecipação integral de um parcelamento elegível.

A resposta permite validar as condições da operação e informa em `isDocumentationRequired` se será necessário enviar documentação ao solicitar a antecipação.

A simulação não cria uma antecipação. Para efetivar a operação, utilize [Solicitar antecipação](https://docs.asaas.com/reference/solicitar-antecipacao).

> ### Sandbox
>
> A simulação de antecipação não está disponível no Sandbox.

#### Conteúdos relacionados

##### Guides

* [Introdução à Antecipação](https://docs.asaas.com/docs/antecipacoes)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `installment` | string | não | ID do parcelamento a ser antecipado | — | — |
| `payment` | string | não | ID da cobrança a ser antecipada | — | pay_626366773834 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AnticipationSimulateResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Introdução - Antecipação](../guias/antecipacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/simular-antecipação)

## Atualizar status da antecipação automática

`asaasfy anticipations configurations-update` · `PUT /v3/anticipations/configurations`

Tool MCP `asaas_anticipations` com `operation: "configurations-update"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Ativa ou desativa a antecipação automática de recebíveis de cartão de crédito da conta.

Quando ativada, novas cobranças elegíveis podem ser antecipadas automaticamente, sem uma solicitação manual para cada recebível. A ativação não garante a antecipação de todas as cobranças; a execução continua sujeita às regras de elegibilidade e ao valor disponível para antecipação.

> ### Desativação
>
> Desativar a antecipação automática não cancela antecipações que já estejam em processamento.
>
> A alteração impede apenas que novas cobranças sejam incluídas automaticamente nesse fluxo.

Para consultar a configuração atual, utilize [Recuperar status da antecipação automática](https://docs.asaas.com/reference/recuperar-status-da-antecipacao-automatica).

#### Conteúdos relacionados

##### Webhooks

* [Eventos para antecipações](https://docs.asaas.com/docs/webhook-para-antecipacoes)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `creditCardAutomaticEnabled` | boolean | não | Definir configuração de antecipação automática | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AnticipationConfigurationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para antecipações](../guias/webhook-para-antecipacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-status-da-antecipacao-automatica)

## Recuperar status da antecipação automática

`asaasfy anticipations configurations-get` · `GET /v3/anticipations/configurations`

Tool MCP `asaas_anticipations` com `operation: "configurations-get"`.

Recupera a configuração atual da antecipação automática de recebíveis de cartão de crédito da conta.

Use esta operação para consultar pontualmente se a funcionalidade está habilitada.

> ### Interpretação da configuração
>
> A antecipação automática habilitada não garante que todas as cobranças serão antecipadas.
>
> Quando o valor disponível para antecipação for atingido, novas cobranças deixam de ser antecipadas automaticamente até que haja valor disponível novamente.

Para ativar ou desativar a funcionalidade, utilize [Atualizar status da antecipação automática](https://docs.asaas.com/reference/atualizar-status-da-antecipacao-automatica).

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AnticipationConfigurationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-status-da-antecipacao-automatica)

## Recuperar limites de antecipações

`asaasfy anticipations limits-get` · `GET /v3/anticipations/limits`

Tool MCP `asaas_anticipations` com `operation: "limits-get"`.

Recupera os limites vigentes para antecipação de recebíveis da conta.

A resposta apresenta, separadamente para cartão de crédito e boleto, o limite total e o valor ainda disponível para antecipação. Use esta operação para consultar a capacidade disponível antes de solicitar uma antecipação.

#### Conteúdos relacionados

##### Guides

* [Introdução - Antecipação](https://docs.asaas.com/docs/antecipacoes)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AnticipationLimitsResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Introdução - Antecipação](../guias/antecipacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-limites-de-antecipacoes)

## Cancelar antecipação

`asaasfy anticipations cancel` · `POST /v3/anticipations/{id}/cancel`

Tool MCP `asaas_anticipations` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cancela uma antecipação pelo ID.

Use esta operação quando uma antecipação já solicitada não deve mais prosseguir.

Após o cancelamento, utilize o evento `RECEIVABLE_ANTICIPATION_CANCELLED` para sincronizar o estado da antecipação na sua aplicação.

#### Conteúdos relacionados

##### Webhooks

* [Eventos para antecipações](https://docs.asaas.com/docs/webhook-para-antecipacoes)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da antecipação no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AnticipationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para antecipações](../guias/webhook-para-antecipacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-antecipacao)
