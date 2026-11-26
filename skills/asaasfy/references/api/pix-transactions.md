# Transações Pix

Os endpoints de Transações Pix permitem decodificar e pagar QR Codes Pix, além de consultar e gerenciar as transações resultantes dessas operações.

### Operações disponíveis

* **Pagamento por QR Code:** decodifique um QR Code para consultar os dados da operação antes de efetuar ou agendar o pagamento com o saldo da conta.
* **Consulta de transações:** liste transações Pix ou recupere uma operação específica para consultar seus dados e estado atual.
* **Agendamentos:** cancele uma transação Pix agendada quando ela ainda permitir cancelamento.

A decodificação apenas retorna os dados do QR Code. Para movimentar o saldo da conta, utilize a operação de pagamento.

## Pagar um QRCode

`asaasfy pix-transactions pay-qr-code` · `POST /v3/pix/qrCodes/pay`

Tool MCP `asaas_pix_transactions` com `operation: "pay-qr-code"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Paga um QR Code Pix utilizando o saldo disponível na conta Asaas.

Use esta operação após obter o payload do QR Code que será pago. Para consultar previamente os dados do QR Code, utilize [Decodificar um QR Code para pagamento](https://docs.asaas.com/reference/decodificar-um-qrcode-para-pagamento).

Quando `scheduleDate` for informado, o pagamento será agendado para a data definida.

> ### Processamento do pagamento
>
> Não considere a resposta inicial da API como confirmação definitiva da conclusão do pagamento.
>
> Armazene o ID da transação retornada e utilize [Recuperar uma única transação](https://docs.asaas.com/reference/recuperar-uma-unica-transacao) para consultar seu estado atual.

#### Conteúdos relacionados

##### Guides

* [Testar pagamento de QR Codes Pix](https://docs.asaas.com/docs/testar-pagamento-de-qrcodes-pix)

##### Biblioteca de Erros

* [Tentar pagar QR Code Pix no Sandbox sem chave cadastrada = erro 404](https://docs.asaas.com/docs/tentar-pagar-qr-code-pix-no-sandbox-sem-chave-cadastrada-erro-404)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `qrCode` | object | sim | Payload do QRCode para pagamento | — | — |
| `qrCode.payload` | string | sim | Payload do QRCode | — | — |
| `qrCode.changeValue` | number | não | Valor do troco (para QRCode Troco) | — | — |
| `value` | number | sim | Valor a ser pago | — | 100 |
| `description` | string | não | Descrição do pagamento | — | Churrasco |
| `scheduleDate` | string (date) | não | Utilizada para realizar agendamento do pagamento | — | 2022-03-15 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixTransactionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Testar pagamento de QRCodes Pix](../guias/testar-pagamento-de-qrcodes-pix.md)
- [Tentar pagar QR Code Pix no Sandbox sem chave cadastrada = erro 404](../guias/tentar-pagar-qr-code-pix-no-sandbox-sem-chave-cadastrada-erro-404.md)

[Documentação oficial](https://docs.asaas.com/reference/pagar-um-qrcode)

## Decodificar um QRCode para pagamento

`asaasfy pix-transactions decode-qr-code` · `POST /v3/pix/qrCodes/decode`

Tool MCP `asaas_pix_transactions` com `operation: "decode-qr-code"`.

Decodifica um QR Code Pix para pagamento e retorna os dados da operação antes da efetivação.

Use esta operação para validar as informações do QR Code e o valor a ser pago antes de chamar [Pagar um QR Code](https://docs.asaas.com/reference/pagar-um-qrcode).

> ### Data prevista de pagamento
>
> Para cobranças dinâmicas com vencimento, `expectedPaymentDate` define a data de referência para o cálculo do valor atualizado, considerando descontos, abatimentos, juros e multa aplicáveis.
>
> Quando o campo não for informado:
>
> * se a decodificação ocorrer até a data de vencimento, será utilizada a data de vencimento;
> * se ocorrer após o vencimento, será utilizada a data da decodificação.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `payload` | string | sim | Payload do QRCode | — | 00020101021226730014br.gov.bcb.pix2551pix-h.asaas.com/pixqrcode/cobv/pay_76575613967995145204000053039865802BR5905ASAAS6009Joinville61088922827162070503***63045E7A |
| `changeValue` | number | não | Valor do troco (para QRCode Troco) | — | — |
| `expectedPaymentDate` | string (date) | não | Data prevista para realizar o pagamento | — | 2026-01-01 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixQrCodeDecodeResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

[Documentação oficial](https://docs.asaas.com/reference/decodificar-um-qrcode-para-pagamento)

## Recuperar uma única transação

`asaasfy pix-transactions get` · `GET /v3/pix/transactions/{id}`

Tool MCP `asaas_pix_transactions` com `operation: "get"`.

Recupera os dados e o estado atual de uma transação Pix pelo ID.

Use esta operação quando o identificador da transação já for conhecido e for necessário consultar pontualmente seu processamento. Para localizar transações por status, tipo ou identificador End-to-End, utilize [Listar transações](https://docs.asaas.com/reference/listar-transacoes).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da transação Pix no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixTransactionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-transacao)

## Listar transações

`asaasfy pix-transactions list` · `GET /v3/pix/transactions`

Tool MCP `asaas_pix_transactions` com `operation: "list"`.

Lista, de forma paginada, as transações Pix da conta conforme os filtros informados.

Use esta operação para localizar transações quando o ID do Asaas não for conhecido ou para consultar conjuntos de transações por estado, tipo ou identificador End-to-End.

Para consultar uma transação específica pelo ID, utilize [Recuperar uma única transação](https://docs.asaas.com/reference/recuperar-uma-unica-transacao).

#### Conteúdos relacionados

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `status` | string | não | Filtrar por status da transação | — | — |
| `type` | string | não | Filtrar por tipo da transação | — | — |
| `endToEndIdentifier` | string | não | Filtrar pelo identificador da transação Pix no Banco Central | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixTransactionListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-transacoes)

## Cancelar uma transação agendada

`asaasfy pix-transactions cancel` · `POST /v3/pix/transactions/{id}/cancel`

Tool MCP `asaas_pix_transactions` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cancela uma transação Pix agendada pelo ID.

Antes de solicitar o cancelamento, consulte a transação e valide `canBeCanceled`. Para recuperar o estado atual e a possibilidade de cancelamento, utilize [Recuperar uma única transação](https://docs.asaas.com/reference/recuperar-uma-unica-transacao).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da transação Pix agendada a ser cancelada. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixTransactionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/cancelar-uma-transacao-agendada)
