# Transferências

Os endpoints de Transferências permitem movimentar o saldo da conta Asaas para outras contas Asaas vinculadas, contas de outras instituições ou chaves Pix, além de consultar e cancelar transferências.

### Operações disponíveis

* **Transferências externas:** envie valores para contas de outras instituições via Pix ou TED ou diretamente para uma chave Pix. Transferências Pix também podem ser agendadas ou configuradas como recorrentes.
* **Transferências entre contas Asaas:** movimente saldo entre contas vinculadas, como conta raiz e subcontas ou subcontas da mesma estrutura.
* **Consulta:** liste transferências da conta ou recupere uma operação específica para consulta, histórico e conciliação.
* **Cancelamento:** cancele uma transferência antes que ela seja efetivada, quando a operação permitir essa ação.

> ### Acompanhamento de mudanças
>
> Para acompanhar o processamento das transferências, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem ou recuperação.
>
> [Consulte os eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias).

Para escolher o fluxo conforme o destino dos valores, consulte [Introdução - Transferências](https://docs.asaas.com/docs/transferencias).

## Transferir para conta de outra Instituição ou chave Pix

`asaasfy transfers create` · `POST /v3/transfers`

Tool MCP `asaas_transfers` com `operation: "create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria uma transferência de saldo da conta Asaas para uma conta bancária externa ou para uma chave Pix.

Ao utilizar `bankAccount`, `operationType` pode definir se a transferência será realizada via Pix ou TED. Quando `operationType` não for informado, o Asaas utiliza Pix se a instituição de destino for participante do arranjo e TED nos demais casos. Para transferências destinadas a uma chave Pix, utilize `pixAddressKey` com `pixAddressKeyType`.

Para transferências Pix, `scheduleDate` permite agendar a execução e `recurring` configura uma recorrência. O Pix Recorrente é um fluxo de transferência de valores e não gera QR Code para pagamento.

> ### Acompanhamento da transferência
>
> A criação da transferência não significa que ela já foi concluída.
>
> Acompanhe o processamento pelos Webhooks de transferência, incluindo os eventos de conclusão, falha e cancelamento.
>
> [Consulte os eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias).

#### Conteúdos relacionados

##### Guides

* [Transferência para contas de outra instituição (Pix / TED)](https://docs.asaas.com/docs/transferencia-para-contas-de-outra-instituicao-pix-ted)
* [Pix Recorrente](https://docs.asaas.com/docs/pix-recorrente)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `value` | number | sim | Valor a ser transferido | — | 1000 |
| `bankAccount` | object | não | Informe os dados da conta caso seja uma transferência para conta bancária | — | — |
| `bankAccount.bank` | object | não | Dados do banco de destino | — | — |
| `bankAccount.bank.code` | string | sim | Código de compensação do banco no sistema bancário | — | 237 |
| `bankAccount.accountName` | string | não | Nome da conta bancária | — | Conta do Bradesco |
| `bankAccount.ownerName` | string | sim | Nome do proprietário da conta bancária | — | John Doe |
| `bankAccount.ownerBirthDate` | string (date) | não | Data de nascimento do proprietário da conta. Somente quando a conta bancária não pertencer ao mesmo CPF ou CNPJ da conta Asaas. | — | 1995-04-12 |
| `bankAccount.cpfCnpj` | string | sim | CPF ou CNPJ do proprietário da conta bancária | — | 52233424611 |
| `bankAccount.agency` | string | sim | Número da agência sem dígito | — | 1263 |
| `bankAccount.account` | string | sim | Número da conta bancária sem dígito | — | 9999991 |
| `bankAccount.accountDigit` | string | sim | Dígito da conta bancária | — | 1 |
| `bankAccount.bankAccountType` | string | não | Tipo da conta | ["CONTA_CORRENTE","CONTA_POUPANCA"] | CONTA_CORRENTE |
| `bankAccount.ispb` | string | não | Identificador no Sistema de Pagamentos Brasileiro | — | 60746948 |
| `operationType` | string | não | Modalidade da transferência. Caso não informado e a instituição recebedora seja participante do Pix, a transferência é via Pix. Do contrário via TED. | ["PIX","TED"] | PIX |
| `pixAddressKey` | string | não | Informe a chave Pix caso seja uma transferência para chave Pix | — | — |
| `pixAddressKeyType` | string | não | Informe o tipo de chave caso seja uma transferência para chave Pix | ["CPF","CNPJ","EMAIL","PHONE","EVP"] | EVP |
| `description` | string | não | Transferências via Pix permitem descrição | — | Churrasco pago via Pix agendado |
| `scheduleDate` | string (date) | não | Para transferências agendadas, caso não informado o pagamento é instantâneo | — | 2018-01-26 |
| `externalReference` | string | não | Identificador da transferência no seu sistema | — | — |
| `recurring` | object | não | Informações da recorrência. Somente para transferências Pix | — | — |
| `recurring.frequency` | string | não | Frequência | ["WEEKLY","MONTHLY"] | MONTHLY |
| `recurring.quantity` | integer (int32) | não | Quantidade de repetições. Esta transferência será incluída como a primeira transação da recorrência. Para a frequência `WEEKLY` o máximo aceito é: `51` Para a frequência `MONTHLY` o máximo aceito é: `11` | — | 3 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | TransferGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para transferências](../guias/webhook-para-transferencias.md)
- [Transferência para contas de outra instituição (Pix / TED)](../guias/transferencia-para-contas-de-outra-instituicao-pix-ted.md)
- [Pix Recorrente](../guias/pix-recorrente.md)

[Documentação oficial](https://docs.asaas.com/reference/transferir-para-conta-de-outra-instituicao-ou-chave-pix)

## Listar transferências

`asaasfy transfers list` · `GET /v3/transfers`

Tool MCP `asaas_transfers` com `operation: "list"`.

Este método retorna uma lista paginada com todas as transferências para o filtro informado.

Lista, de forma paginada, as transferências da conta conforme os filtros informados.

Use esta operação para consultas pontuais, histórico e conciliação de transferências. Transferências associadas ao Pix Recorrente também podem ser identificadas nesta listagem; para consultar as configurações das recorrências, utilize [Listar recorrências](https://docs.asaas.com/reference/listar-recorrencias).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado das transferências, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação histórica ou conciliação.
>
> [Consulte os eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias).

#### Conteúdos relacionados

##### Guides

* [Introdução - Transferências](https://docs.asaas.com/docs/transferencias)
* [Pix Recorrente](https://docs.asaas.com/docs/pix-recorrente)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `dateCreated[ge]` | string | não | Filtrar pela data de criação inicial | — | — |
| `dateCreated[le]` | string | não | Filtrar pela data de criação final | — | — |
| `transferDate[ge]` | string | não | Filtrar pela data inicial de efetivação de transferência | — | — |
| `transferDate[le]` | string | não | Filtrar pela data final de efetivação de transferência | — | — |
| `type` | string | não | Filtrar por tipo da transferência | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | TransferListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para transferências](../guias/webhook-para-transferencias.md)
- [Introdução - Transferências](../guias/transferencias.md)
- [Pix Recorrente](../guias/pix-recorrente.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-transferencias)

## Transferir para conta Asaas

`asaasfy transfers create-to-asaas-account` · `POST /v3/transfers/`

Tool MCP `asaas_transfers` com `operation: "create-to-asaas-account"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria uma transferência de saldo para outra conta Asaas vinculada, identificada pelo `walletId` de destino.

A transferência entre contas Asaas só pode ser realizada quando existe vínculo entre as contas, como entre conta raiz e subconta ou entre subcontas da mesma estrutura.

Na maioria dos casos, a transferência é concluída imediatamente. Se a conta de origem exigir autorização de ação crítica, a operação pode permanecer pendente até que essa autorização seja concluída.

> ### Acompanhamento da transferência
>
> A resposta da criação não deve ser tratada como confirmação definitiva quando a transferência permanecer pendente.
>
> Acompanhe mudanças de estado pelos Webhooks de transferência.
>
> [Consulte os eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias).

Se o `walletId` da conta de destino não estiver armazenado, utilize [Recuperar WalletId](https://docs.asaas.com/reference/recuperar-walletid).

#### Conteúdos relacionados

##### Guides

* [Transferência para conta Asaas](https://docs.asaas.com/docs/transferencia-para-conta-asaas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `value` | number | sim | Valor a ser transferido | — | 1000 |
| `walletId` | string | sim | WalletId da conta destino | — | 021c712-d963-4d86-a59d-031e7ac51a2e |
| `externalReference` | string | não | Identificador da transferência no seu sistema | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | TransferSaveInternalTransferResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para transferências](../guias/webhook-para-transferencias.md)
- [Transferência para conta Asaas](../guias/transferencia-para-conta-asaas.md)

[Documentação oficial](https://docs.asaas.com/reference/transferir-para-conta-asaas)

## Recuperar uma única transferência

`asaasfy transfers get` · `GET /v3/transfers/{id}`

Tool MCP `asaas_transfers` com `operation: "get"`.

Recupera os dados e o estado atual de uma transferência pelo ID.

Use esta operação para consultas pontuais quando o identificador da transferência já for conhecido, inclusive para recuperação de dados, validação de estado ou conciliação. Para localizar uma transferência quando o ID não for conhecido, utilize [Listar transferências](https://docs.asaas.com/reference/listar-transferencias).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado da transferência, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias).

#### Conteúdos relacionados

##### Guides

* [Introdução - Transferências](https://docs.asaas.com/docs/transferencias)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da transferência no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | TransferGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para transferências](../guias/webhook-para-transferencias.md)
- [Introdução - Transferências](../guias/transferencias.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-transferencia)

## Cancelar uma transferência

`asaasfy transfers cancel` · `DELETE /v3/transfers/{id}/cancel`

Tool MCP `asaas_transfers` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cancela uma transferência pelo ID, desde que ela ainda não tenha sido efetivada.

Após o cancelamento, o status da transferência é atualizado para `CANCELLED` e o valor retorna ao saldo da conta de origem.

Para consultar o estado atual antes da operação, utilize [Recuperar uma única transferência](https://docs.asaas.com/reference/recuperar-uma-unica-transferencia).

Este endpoint cancela uma transferência específica. Para interromper uma recorrência Pix e suas próximas transferências programadas, utilize [Cancelar uma recorrência](https://docs.asaas.com/reference/cancelar-uma-recorrencia).

O evento `TRANSFER_CANCELLED` comunica o cancelamento e pode ser utilizado para manter a integração sincronizada.

#### Conteúdos relacionados

##### Guides

* [Introdução - Transferências](https://docs.asaas.com/docs/transferencias)

##### Webhooks

* [Eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da transferência no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | TransferGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Introdução - Transferências](../guias/transferencias.md)
- [Eventos para transferências](../guias/webhook-para-transferencias.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-uma-transferência)
