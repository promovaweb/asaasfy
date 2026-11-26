# Pagamento de contas

Os endpoints de Pagamento de contas permitem simular, criar, consultar e cancelar pagamentos de boletos utilizando o saldo da conta Asaas.

### Operações disponíveis

* **Simulação:** consulte os dados e as condições do boleto antes de criar o pagamento, sem gerar uma operação financeira.
* **Criação:** crie pagamentos para processamento imediato ou agendado conforme a data definida para a operação.
* **Consulta:** liste os pagamentos de conta ou recupere uma operação específica para consulta e conciliação.
* **Cancelamento:** cancele pagamentos que ainda estejam elegíveis para essa ação.

> ### Acompanhamento de mudanças
>
> A criação não confirma a conclusão do pagamento. Para acompanhar o processamento e suas mudanças de estado, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem ou recuperação.
>
> [Consulte os eventos para Pague Contas](https://docs.asaas.com/docs/webhook-para-pague-contas).

Para entender o fluxo de processamento, agendamento e regras do recurso, consulte [Pague Contas](https://docs.asaas.com/docs/pague-contas).

## Criar um pagamento de conta

`asaasfy bill create` · `POST /v3/bill`

Tool MCP `asaas_bill` com `operation: "create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria um pagamento de conta a partir da linha digitável do boleto.

Sem `scheduleDate`, o pagamento segue o fluxo de processamento imediato. Para programar o pagamento para uma data futura, informe `scheduleDate` conforme as regras de agendamento aplicáveis ao boleto.

A criação da operação não confirma que o boleto foi pago. O pagamento pode passar por estados intermediários ou falhar posteriormente durante o processamento.

> ### Acompanhamento do pagamento
>
> Utilize Webhooks para acompanhar as mudanças de estado até o resultado da operação.
>
> Em caso de timeout ou resposta inconclusiva, não crie imediatamente um novo pagamento para a mesma conta. Verifique primeiro se a operação já foi registrada.
>
> [Consulte os eventos para Pague Contas](https://docs.asaas.com/docs/webhook-para-pague-contas).

#### Conteúdos relacionados

##### Guides

* [Pague Contas](https://docs.asaas.com/docs/pague-contas)
* [Regras importantes](https://docs.asaas.com/docs/regras-importantes)
* [Status possíveis](https://docs.asaas.com/docs/status-poss%C3%ADveis)
* [Testando no Sandbox](https://docs.asaas.com/docs/testando-no-sandbox)

##### Biblioteca de Erros

* [Erros e exceções comuns — Pague Contas](https://docs.asaas.com/docs/mensagens-de-erro-comuns)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `identificationField` | string | sim | Linha digitável do boleto | — | 03399.77779 29900.000000 04751.101017 1 81510000002990 |
| `scheduleDate` | string | não | Data de agendamento do pagamento | — | 2020-03-15 |
| `description` | string | não | Descrição do pagamento de conta | — | Celular 03/12 |
| `discount` | number | não | Desconto atribuído ao pagamento | — | 0 |
| `interest` | number | não | Juros atribuído ao pagamento | — | 0 |
| `fine` | number | não | Multa atribuída ao pagamento | — | 0 |
| `dueDate` | string (date) | não | Data de vencimento da conta caso seja do tipo que não possui essa informação | — | 2020-03-30 |
| `value` | number | não | Valor da conta caso seja do tipo que não possui essa informação (Ex: faturas de cartão de crédito) | — | 29 |
| `externalReference` | string | não | Identificador do boleto no seu sistema | — | 056984 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | BillGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para pague contas](../guias/webhook-para-pague-contas.md)
- [Pague Contas](../guias/pague-contas.md)
- [Regras importantes](../guias/regras-importantes.md)
- [Status possíveis](../guias/status-possíveis.md)
- [Testando no Sandbox](../guias/testando-no-sandbox.md)
- [Erros e exceções comuns — Pague Contas](../guias/mensagens-de-erro-comuns.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-um-pagamento-de-conta)

## Listar pagamento de contas

`asaasfy bill list` · `GET /v3/bill`

Tool MCP `asaas_bill` com `operation: "list"`.

Lista, de forma paginada, os pagamentos de conta da conta Asaas conforme os filtros informados.

Use esta operação para consultas pontuais, recuperação histórica ou conciliação. Quando o ID do pagamento já for conhecido, utilize [Recuperar um único pagamento de conta](https://docs.asaas.com/reference/recuperar-um-unico-pagamento-de-conta).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado dos pagamentos de conta, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos para Pague Contas](https://docs.asaas.com/docs/webhook-para-pague-contas).

#### Conteúdos relacionados

##### Guides

* [Pague Contas](https://docs.asaas.com/docs/pague-contas)
* [Status possíveis](https://docs.asaas.com/docs/status-poss%C3%ADveis)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `status` | string | não | Filtrar pelo status do pagamento de conta | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | BillListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para pague contas](../guias/webhook-para-pague-contas.md)
- [Pague Contas](../guias/pague-contas.md)
- [Status possíveis](../guias/status-possíveis.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-pagamento-de-contas)

## Simular um pagamento de conta

`asaasfy bill simulate` · `POST /v3/bill/simulate`

Tool MCP `asaas_bill` com `operation: "simulate"`.

Simula um pagamento de conta a partir da linha digitável ou do código de barras do boleto, sem criar a operação de pagamento.

Use esta operação antes da criação para consultar os dados identificados no boleto, a taxa aplicável e a menor data permitida para agendamento. A resposta também informa dados do beneficiário, valores do boleto e se o valor pode ser alterado.

Após validar os dados da simulação, utilize [Criar um pagamento de conta](https://docs.asaas.com/reference/criar-um-pagamento-de-conta) para efetivar a operação.

#### Conteúdos relacionados

##### Guides

* [Pague Contas](https://docs.asaas.com/docs/pague-contas)
* [Regras importantes](https://docs.asaas.com/docs/regras-importantes)

##### Biblioteca de Erros

* [Erros e exceções comuns — Pague Contas](https://docs.asaas.com/docs/mensagens-de-erro-comuns)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `identificationField` | string | não | Linha digitável do boleto | — | 03399.77779 29900.000000 04751.101017 1 81510000002990 |
| `barCode` | string | não | Código de barras do boleto | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | BillSimulateResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Pague Contas](../guias/pague-contas.md)
- [Regras importantes](../guias/regras-importantes.md)
- [Erros e exceções comuns — Pague Contas](../guias/mensagens-de-erro-comuns.md)

[Documentação oficial](https://docs.asaas.com/reference/simular-um-pagamento-de-conta)

## Recuperar um único pagamento de conta

`asaasfy bill get` · `GET /v3/bill/{id}`

Tool MCP `asaas_bill` com `operation: "get"`.

Recupera os dados e o estado atual de um pagamento de conta pelo ID.

Use esta operação para consultas pontuais quando o identificador do pagamento já for conhecido, inclusive para recuperação de estado, análise de falhas ou conciliação. Para localizar pagamentos quando o ID não for conhecido, utilize [Listar pagamento de contas](https://docs.asaas.com/reference/listar-pagamento-de-contas).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado do pagamento, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos para Pague Contas](https://docs.asaas.com/docs/webhook-para-pague-contas).

#### Conteúdos relacionados

##### Guides

* [Pague Contas](https://docs.asaas.com/docs/pague-contas)
* [Status possíveis](https://docs.asaas.com/docs/status-poss%C3%ADveis)

##### Biblioteca de Erros

* [Erros e exceções comuns — Pague Contas](https://docs.asaas.com/docs/mensagens-de-erro-comuns)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do pagamento de conta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | BillGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para pague contas](../guias/webhook-para-pague-contas.md)
- [Pague Contas](../guias/pague-contas.md)
- [Status possíveis](../guias/status-possíveis.md)
- [Erros e exceções comuns — Pague Contas](../guias/mensagens-de-erro-comuns.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-pagamento-de-conta)

## Cancelar pagamento de contas

`asaasfy bill cancel` · `POST /v3/bill/{id}/cancel`

Tool MCP `asaas_bill` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Permite o cancelamento do pagamento de conta. Utilize a propriedade `canBeCancelled` do objeto `bill` para verificar se o pagamento de conta pode ser cancelado. 
Ao ser cancelado o pagamento da conta não será realizado.

Cancela um pagamento de conta que ainda esteja elegível para cancelamento.

Antes de solicitar o cancelamento, consulte o pagamento e valide `canBeCancelled`. O fato de o pagamento existir não significa que ele ainda possa ser cancelado.

Quando o cancelamento é concluído, o pagamento não será executado e passa para o estado `CANCELLED`.

> ### Acompanhamento do cancelamento
>
> Utilize o evento `BILL_CANCELLED` para sincronizar a mudança de estado na sua integração.
>
> [Consulte os eventos para Pague Contas](https://docs.asaas.com/docs/webhook-para-pague-contas).

Para consultar o pagamento antes da operação, utilize [Recuperar um único pagamento de conta](https://docs.asaas.com/reference/recuperar-um-unico-pagamento-de-conta).

#### Conteúdos relacionados

##### Guides

* [Pague Contas](https://docs.asaas.com/docs/pague-contas)
* [Status possíveis](https://docs.asaas.com/docs/status-poss%C3%ADveis)

##### Biblioteca de Erros

* [Erros e exceções comuns — Pague Contas](https://docs.asaas.com/docs/mensagens-de-erro-comuns)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do pagamento de conta a ser cancelado | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | BillGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para pague contas](../guias/webhook-para-pague-contas.md)
- [Pague Contas](../guias/pague-contas.md)
- [Status possíveis](../guias/status-possíveis.md)
- [Erros e exceções comuns — Pague Contas](../guias/mensagens-de-erro-comuns.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-pagamento-de-contas)
