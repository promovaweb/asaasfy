# Pix Recorrente

Os endpoints de Pix Recorrente permitem consultar e cancelar recorrências de transferências Pix, além de gerenciar as transferências programadas que fazem parte de cada recorrência.

### Operações disponíveis

* **Recorrências:** liste ou recupere recorrências configuradas na conta e cancele uma recorrência para interromper suas próximas transferências programadas.
* **Itens da recorrência:** consulte as transferências programadas de uma recorrência e cancele um item específico quando necessário.

A criação da recorrência ocorre ao configurar uma transferência Pix pelo endpoint [Transferir para conta de outra instituição ou chave Pix](https://docs.asaas.com/reference/transferir-para-conta-de-outra-instituicao-ou-chave-pix), e não por uma operação desta categoria.

Para entender a configuração e o funcionamento das transferências periódicas, consulte [Pix Recorrente](https://docs.asaas.com/docs/pix-recorrente).

## Listar recorrências

`asaasfy pix-recurring list` · `GET /v3/pix/transactions/recurrings`

Tool MCP `asaas_pix_recurring` com `operation: "list"`.

Lista, de forma paginada, as recorrências de transferências Pix configuradas na conta.

Use esta operação para localizar Pix Recorrentes quando o ID da recorrência não for conhecido ou para consultar recorrências conforme os filtros disponíveis. Para consultar uma recorrência específica pelo ID, utilize [Recuperar uma única recorrência](https://docs.asaas.com/reference/recuperar-uma-unica-recorrencia).

Este recurso pertence ao fluxo de **Pix Recorrente**, em que são programadas transferências Pix periódicas, e não ao fluxo de **Pix Automático**, baseado em cobranças recorrentes com autorização prévia do pagador.

#### Conteúdos relacionados

##### Guides

* [Pix Recorrente](https://docs.asaas.com/docs/pix-recorrente)
* [Diferença entre Pix Recorrente e Pix Automático](https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-recorrente-e-pix-autom%C3%A1tico)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `status` | string | não | Filtrar pelo status da recorrência | — | — |
| `value` | number | não | Filtrar pelo valor da recorrência | — | — |
| `searchText` | string | não | Filtrar pelo nome do recebedor | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixRecurringTransactionListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Pix Recorrente](../guias/pix-recorrente.md)
- [Diferença entre Pix Recorrente e Pix Automático](../guias/diferença-entre-pix-recorrente-e-pix-automático.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-recorrencias)

## Recuperar uma única recorrência

`asaasfy pix-recurring get` · `GET /v3/pix/transactions/recurrings/{id}`

Tool MCP `asaas_pix_recurring` com `operation: "get"`.

Recupera os dados e o estado atual de uma recorrência Pix pelo ID.

Use esta operação quando o identificador da recorrência já for conhecido. Para localizar recorrências quando o ID não for conhecido, utilize [Listar recorrências](https://docs.asaas.com/reference/listar-recorrencias).

Para consultar as transferências programadas que pertencem à recorrência, utilize [Listar itens de uma recorrência](https://docs.asaas.com/reference/listar-itens-de-uma-recorrencia).

#### Conteúdos relacionados

##### Guides

* [Pix Recorrente](https://docs.asaas.com/docs/pix-recorrente)
* [Diferença entre Pix Recorrente e Pix Automático](https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-recorrente-e-pix-autom%C3%A1tico)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da recorrência no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixRecurringTransactionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Pix Recorrente](../guias/pix-recorrente.md)
- [Diferença entre Pix Recorrente e Pix Automático](../guias/diferença-entre-pix-recorrente-e-pix-automático.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-recorrencia)

## Cancelar uma recorrência

`asaasfy pix-recurring cancel` · `POST /v3/pix/transactions/recurrings/{id}/cancel`

Tool MCP `asaas_pix_recurring` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cancela uma recorrência Pix pelo ID e interrompe as próximas transferências programadas dessa recorrência.

Antes de solicitar o cancelamento, consulte a recorrência e valide `canBeCancelled`. Para recuperar os dados e o estado atual, utilize [Recuperar uma única recorrência](https://docs.asaas.com/reference/recuperar-uma-unica-recorrencia).

#### Conteúdos relacionados

##### Guides

* [Pix Recorrente](https://docs.asaas.com/docs/pix-recorrente)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da recorrência no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixRecurringTransactionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Pix Recorrente](../guias/pix-recorrente.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-uma-recorrencia)

## Listar itens de uma recorrência

`asaasfy pix-recurring items-list` · `GET /v3/pix/transactions/recurrings/{id}/items`

Tool MCP `asaas_pix_recurring` com `operation: "items-list"`.

Lista, de forma paginada, os itens vinculados a uma recorrência Pix.

Cada item corresponde a uma ocorrência da recorrência e possui data programada e estado próprios. Use esta operação para consultar as execuções previstas ou já processadas de uma recorrência específica.

Para consultar os dados gerais da recorrência, utilize [Recuperar uma única recorrência](https://docs.asaas.com/reference/recuperar-uma-unica-recorrencia).

Quando precisar cancelar um item ainda elegível, valide `canBeCancelled` e utilize [Cancelar item de uma recorrência](https://docs.asaas.com/reference/cancelar-item-de-uma-recorrencia).

#### Conteúdos relacionados

##### Guides

* [Pix Recorrente](https://docs.asaas.com/docs/pix-recorrente)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da recorrência no Asaas | — | — |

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
| 200 | Ok | RecurringPixTransactionListItemsResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Pix Recorrente](../guias/pix-recorrente.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-itens-de-uma-recorrencia)

## Cancelar item de uma recorrência

`asaasfy pix-recurring items-cancel` · `POST /v3/pix/transactions/recurrings/items/{id}/cancel`

Tool MCP `asaas_pix_recurring` com `operation: "items-cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cancela um item específico de uma recorrência Pix pelo ID.

Use esta operação quando uma ocorrência da recorrência não deve mais ser executada, sem cancelar a recorrência completa.

Antes de solicitar o cancelamento, consulte os itens da recorrência e valide `canBeCancelled`. Para localizar o item e verificar sua elegibilidade, utilize [Listar itens de uma recorrência](https://docs.asaas.com/reference/listar-itens-de-uma-recorrencia).

Para interromper toda a recorrência e suas próximas ocorrências, utilize [Cancelar uma recorrência](https://docs.asaas.com/reference/cancelar-uma-recorrencia).

#### Conteúdos relacionados

##### Guides

* [Pix Recorrente](https://docs.asaas.com/docs/pix-recorrente)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do item de uma recorrência no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixRecurringTransactionGetItemResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Pix Recorrente](../guias/pix-recorrente.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-item-de-uma-recorrencia)
