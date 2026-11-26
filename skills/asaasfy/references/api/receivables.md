# Registro de Recebíveis

A categoria Registro de recebíveis permite consultar os efeitos de contrato que estejam impedindo a antecipação de uma cobrança.

Utilize essa consulta quando uma cobrança estiver bloqueada para antecipação e for necessário identificar as restrições contratuais associadas. A operação é apenas de consulta e não altera os efeitos de contrato identificados.

Para entender a elegibilidade e o fluxo de antecipação, consulte [Introdução - Antecipação](https://docs.asaas.com/docs/antecipacoes).

## Recuperar efeitos de contrato que estão bloqueando a antecipação de uma cobrança

`asaasfy receivables contractual-effect-restrictions-get` · `GET /v3/payments/{id}/contractualEffectRestrictions`

Tool MCP `asaas_receivables` com `operation: "contractual-effect-restrictions-get"`.

Recupera os efeitos de contrato que estão bloqueando a antecipação de uma cobrança pelo ID.

Use esta operação quando uma cobrança estiver impedida de ser antecipada e for necessário identificar as restrições contratuais associadas.

#### Conteúdos relacionados

##### Guides

* [Introdução - Antecipação](https://docs.asaas.com/docs/antecipacoes)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança | — | — |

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
| 200 | Ok | ReceivableRegistrationResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Introdução - Antecipação](../guias/antecipacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-efeito-de-contrato-bloqueando-antecipacao-da-cobranca)
