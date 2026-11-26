# Consulta Serasa

Os endpoints de Consulta Serasa permitem realizar consultas de informações financeiras de pessoas físicas ou jurídicas no Serasa Experian e acessar o histórico das consultas realizadas pela conta.

### Operações disponíveis

* **Realização:** execute uma nova consulta para obter informações financeiras associadas a um CPF ou CNPJ.
* **Consulta de histórico:** liste as consultas realizadas ou recupere uma consulta específica pelo ID.

## Realizar consulta

`asaasfy credit-bureau-report create` · `POST /v3/creditBureauReport`

Tool MCP `asaas_credit_bureau_report` com `operation: "create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Realiza uma consulta de informações financeiras de uma pessoa física ou jurídica no Serasa Experian.

A consulta pode utilizar um cliente já cadastrado no Asaas por meio de `customer` ou o CPF/CNPJ informado diretamente em `cpfCnpj`. Quando utilizar `customer`, o cliente deve possuir CPF ou CNPJ cadastrado.

A consulta é processada no momento da solicitação. Configure um timeout de pelo menos 30 segundos para esta operação.

> ### Download do relatório
>
> Para recuperar o PDF após a consulta, utilize a URL retornada em `downloadReport` e realize uma requisição `GET` autenticada com uma API Key válida no header `access_token`.
>
> A URL retornada em `downloadReport` utiliza o endpoint autenticado `/api/v3/creditBureauReport/{id}/download`.

> ### Habilitação necessária
>
> A conta precisa estar habilitada para realizar **Consultas Serasa&#x20;**&#x76;ia **API**. Caso a funcionalidade ainda não esteja disponível, solicite a liberação ao seu gerente de contas Asaas.
>
> A realização de uma consulta também envia o PDF para o e-mail cadastrado na conta Asaas.

Para recuperar posteriormente os dados de uma consulta pelo ID, utilize [Recuperar uma consulta](https://docs.asaas.com/reference/recuperar-uma-consulta-1).

Para consultar o histórico, utilize [Listar consultas](https://docs.asaas.com/reference/listar-consultas-1).

#### Conteúdos relacionados

##### Guides

* [O que pode ser testado?](https://docs.asaas.com/docs/o-que-pode-ser-testado)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `customer` | string | não | Identificador único do cliente no Asaas | — | — |
| `cpfCnpj` | string | não | CPF ou CNPJ do cliente. Informe este campo caso seu cliente não esteja cadastrado no Asaas | — | 05666663755 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CreditBureauReportGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [O que pode ser testado?](../guias/o-que-pode-ser-testado.md)

[Documentação oficial](https://docs.asaas.com/reference/realizar-consulta)

## Listar consultas

`asaasfy credit-bureau-report list` · `GET /v3/creditBureauReport`

Tool MCP `asaas_credit_bureau_report` com `operation: "list"`.

Lista as **Consultas Serasa** realizadas pela conta conforme os filtros informados.

Use esta operação para consultar o histórico de consultas, localizar registros por período ou conciliá-los com os dados da sua aplicação.

Para consultar uma consulta específica pelo ID, utilize [Recuperar uma consulta](https://docs.asaas.com/reference/recuperar-uma-consulta-1).

> ### Download do relatório
>
> Para baixar o PDF de uma **Consulta Serasa**, utilize a URL retornada em `downloadReport` e realize uma requisição `GET` autenticada com uma API Key válida no header `access_token`.
>
> A URL retornada em `downloadReport` utiliza o endpoint autenticado `/api/v3/creditBureauReport/{id}/download`.

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `startDate` | string | não | Filtrar a partir da data de criação | — | — |
| `endDate` | string | não | Filtrar até uma data de criação | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CreditBureauReportListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/listar-consultas-1)

## Recuperar uma consulta

`asaasfy credit-bureau-report get` · `GET /v3/creditBureauReport/{id}`

Tool MCP `asaas_credit_bureau_report` com `operation: "get"`.

Recupera os dados de uma Consulta Serasa pelo ID.

Use esta operação para consultar posteriormente uma consulta já realizada ou recuperar o acesso ao relatório correspondente.

> ### Download do relatório
>
> Para baixar o PDF da consulta, utilize a URL retornada em `downloadReport` e realize uma requisição `GET` autenticada com uma API Key válida no header `access_token`.
>
> A URL retornada em `downloadReport` utiliza o endpoint autenticado `/api/v3/creditBureauReport/{id}/download`.

Para consultar o histórico de Consultas Serasa, utilize [Listar consultas](https://docs.asaas.com/reference/listar-consultas-1).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da consulta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CreditBureauReportGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-consulta-1)
