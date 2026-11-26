# Pix

Os endpoints de Pix permitem gerenciar chaves Pix da conta, criar QR Codes estáticos para recebimento, consultar chaves externas, pagar QR Codes e consultar transações Pix.

### Operações disponíveis

* **Chaves Pix da conta:** crie, liste, recupere ou remova chaves Pix vinculadas à conta Asaas.
* **QR Code estático:** crie QR Codes para recebimento via Pix ou remova QR Codes que não devem mais aceitar novos pagamentos.
* **Consulta de chaves externas:** consulte a titularidade associada a uma chave Pix e verifique a disponibilidade do Token Bucket utilizado nessas consultas.
* **Pagamento por QR Code:** decodifique um QR Code para validar os dados da operação antes de realizar ou agendar o pagamento com o saldo da conta.
* **Transações Pix:** liste ou recupere transações para consultar seu estado e cancele transações agendadas quando aplicável.

Para conhecer as formas de recebimento disponíveis e escolher entre cobrança, chave Pix e QR Code estático, consulte [Introdução - Pix](https://docs.asaas.com/docs/pix).

## Criar uma chave

`asaasfy pix address-keys-create` · `POST /v3/pix/addressKeys`

Tool MCP `asaas_pix` com `operation: "address-keys-create"`.

Cria uma nova chave Pix aleatória (EVP) na conta Asaas.

A criação está disponível após a aprovação completa da conta e a realização da prova de vida.

> ### Limites de criação
>
> Aguarde pelo menos 1 minuto entre a criação de duas chaves Pix na mesma conta.
>
> O limite é de 5 chaves para pessoa física e 20 chaves para pessoa jurídica.

> ### Ciclo de vida da chave
>
> A chave não expira automaticamente por tempo ou inatividade, mas pode ser removida em caso de reprovação da conta ou de alterações cadastrais sensíveis, como nome ou razão social, CPF ou CNPJ e Quadro de Sócios e Administradores (QSA).
>
> Nesses casos, a vinculação junto ao DICT é invalidada e uma nova chave deve ser cadastrada após a regularização da conta.

Para consultar as chaves cadastradas e seus respectivos status, utilize [Listar chaves](https://docs.asaas.com/reference/listar-chaves).

#### Conteúdos relacionados

##### Guides

* [Introdução - Pix](https://docs.asaas.com/docs/pix)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `type` | string | sim | Tipo da chave Pix | ["EVP"] | EVP |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixAddressKeyGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Introdução - Pix](../guias/pix.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-uma-chave)

## Listar chaves

`asaasfy pix address-keys-list` · `GET /v3/pix/addressKeys`

Tool MCP `asaas_pix` com `operation: "address-keys-list"`.

Lista, de forma paginada, as chaves Pix vinculadas à conta autenticada.

Use `status` para filtrar por um único estado ou `statusList` para consultar múltiplos estados na mesma requisição, separados por vírgula.

A resposta informa o estado atual de cada chave e, quando aplicável, se ela pode ser removida por meio de `canBeDeleted` e o motivo da restrição em `cannotBeDeletedReason`. Quando retornado, `qrCode` contém a imagem em Base64 e o payload Pix Copia e Cola associado à chave.

> ### Estado da chave
>
> Chaves em estados como `AWAITING_ACTIVATION`, `AWAITING_DELETION` ou `ERROR` podem exigir uma nova consulta antes de ações que dependam do estado atual.
>
> Antes de remover uma chave, valide `canBeDeleted` e, quando a remoção não estiver disponível, consulte `cannotBeDeletedReason`.

Para consultar uma chave específica pelo ID, utilize [Recuperar uma única chave](https://docs.asaas.com/reference/recuperar-uma-unica-chave).

#### Conteúdos relacionados

##### Guides

* [Introdução - Pix](https://docs.asaas.com/docs/pix)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `status` | string | não | Filtrar pelo status atual da chave | — | — |
| `statusList` | string | não | Filtrar por um ou mais status das chaves | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixAddressKeyListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Introdução - Pix](../guias/pix.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-chaves)

## Recuperar uma única chave

`asaasfy pix address-keys-get` · `GET /v3/pix/addressKeys/{id}`

Tool MCP `asaas_pix` com `operation: "address-keys-get"`.

Recupera os dados de uma chave Pix pelo ID.

Use esta operação quando o identificador da chave já for conhecido e for necessário consultar pontualmente seu estado atual. Para localizar uma chave quando o ID não for conhecido, utilize [Listar chaves](https://docs.asaas.com/reference/listar-chaves).

Quando a chave estiver em um estado transitório, utilize esta consulta para confirmar seu estado atual antes de executar uma ação que dependa dele.

#### Conteúdos relacionados

##### Guides

* [Introdução - Pix](https://docs.asaas.com/docs/pix)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da chave Pix no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixAddressKeyGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Introdução - Pix](../guias/pix.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-chave)

## Remover chave

`asaasfy pix address-keys-delete` · `DELETE /v3/pix/addressKeys/{id}`

Tool MCP `asaas_pix` com `operation: "address-keys-delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove uma chave Pix pelo ID.

Antes de solicitar a remoção, consulte a chave e valide `canBeDeleted`. Quando o valor for `false`, utilize `cannotBeDeletedReason` para identificar o motivo que impede a exclusão.

Para consultar os dados e o estado atual da chave antes da remoção, utilize [Recuperar uma única chave](https://docs.asaas.com/reference/recuperar-uma-unica-chave).

> ### Sandbox
>
> A remoção de chaves Pix não está disponível no Sandbox. Essa operação não pode ser homologada nesse ambiente.
>
> [Consulte as funcionalidades disponíveis no Sandbox](https://docs.asaas.com/docs/o-que-pode-ser-testado).

#### Conteúdos relacionados

##### Guides

* [Introdução - Pix](https://docs.asaas.com/docs/pix)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da chave Pix no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixAddressKeyGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [O que pode ser testado?](../guias/o-que-pode-ser-testado.md)
- [Introdução - Pix](../guias/pix.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-chave)

## Criar QR Code estático

`asaasfy pix static-qr-code-create` · `POST /v3/pix/qrCodes/static`

Tool MCP `asaas_pix` com `operation: "static-qr-code-create"`.

Cria um QR Code Pix estático vinculado à chave informada.

Se `value` não for informado, o pagador poderá definir o valor no momento do pagamento. Quando `allowsMultiplePayments` for omitido, o QR Code aceitará múltiplos pagamentos por padrão.

Se nenhuma expiração for configurada, o QR Code não expira automaticamente.

> ### Recebimentos pelo QR Code
>
> A criação do QR Code não cria previamente uma cobrança ou define o pagador.
>
> Quando um pagamento for recebido, o Asaas cria uma cobrança automaticamente. Utilize os Webhooks de cobranças e o campo `pixQrCodeId` para identificar o QR Code estático que originou o recebimento.
>
> [Consulte os eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Criando um QR Code estático](https://docs.asaas.com/docs/o-que-e-qr-code-estatico)
* [Testar pagamento de QRCodes Pix](https://docs.asaas.com/docs/testar-pagamento-de-qrcodes-pix)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `addressKey` | string | não | Chave que receberá os pagamentos do QR Code | — | b6295ee1-f054-47d1-9e90-ee57b74f60d9 |
| `description` | string | não | Descrição do QrCode | — | Churrasco |
| `value` | number | não | Valor do QrCode, caso não informado o pagador poderá escolher o valor | — | 50 |
| `format` | string | não | Formato do QR Code | ["ALL","IMAGE","PAYLOAD"] | ALL |
| `expirationDate` | string (date-time) | não | Data/Hora de expiração do QR Code, após desta data todos os pagamentos serão recusados. | — | 2023-05-05 14:20:50 |
| `expirationSeconds` | integer (int32) | não | Determina a data de expiração em segundos. | — | — |
| `allowsMultiplePayments` | boolean | não | Define se o QrCode pode ser pago múltiplas vezes, caso não informado o valor padrão é true. | — | true |
| `externalReference` | string | não | Campo livre para busca | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixQrCodeSaveResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criando um QR Code estático](../guias/o-que-e-qr-code-estatico.md)
- [Testar pagamento de QRCodes Pix](../guias/testar-pagamento-de-qrcodes-pix.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-qrcode-estatico)

## Deletar QR Code estático

`asaasfy pix static-qr-code-delete` · `DELETE /v3/pix/qrCodes/static/{id}`

Tool MCP `asaas_pix` com `operation: "static-qr-code-delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove um QR Code Pix estático pelo ID.

Use esta operação quando o QR Code não deve mais permanecer disponível para novos pagamentos.

A remoção é definitiva: o QR Code não pode ser restaurado. Pagamentos já recebidos por meio dele não são afetados.

#### Conteúdos relacionados

##### Guides

* [Criando um QR Code estático](https://docs.asaas.com/docs/o-que-e-qr-code-estatico)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador do QR Code que será removido. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixQrCodeDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Criando um QR Code estático](../guias/o-que-e-qr-code-estatico.md)

[Documentação oficial](https://docs.asaas.com/reference/deletar-qrcode-estatico)

## Consulta de fichas disponíveis no balde

`asaasfy pix token-bucket-get` · `GET /v3/pix/tokenBucket/addressKey`

Tool MCP `asaas_pix` com `operation: "token-bucket-get"`.

Recupera o saldo de fichas disponível no Token Bucket utilizado nas consultas externas de chaves Pix.

Use esta operação para verificar a capacidade disponível antes de realizar consultas de titularidade por [Consultar Chave Pix](https://docs.asaas.com/reference/consultar-chave-pix).

A resposta representa a capacidade do Token Bucket e a quantidade de fichas ainda disponível para consultas. Quando as fichas se esgotam, novas consultas ficam bloqueadas até o reabastecimento do saldo.

> ### Limites independentes
>
> O Token Bucket e o Rate Limit são controles independentes. Ter fichas disponíveis não elimina o limite de requisições aplicado às consultas de chaves Pix.
>
> [Consulte as regras de consulta de Chave Pix](https://docs.asaas.com/docs/consultar-chave-pix).

#### Conteúdos relacionados

##### Guides

* [Consultar Chave Pix](https://docs.asaas.com/docs/consultar-chave-pix)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixTokenBucketGetAddressKeyResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Consultar Chave Pix](../guias/consultar-chave-pix.md)

[Documentação oficial](https://docs.asaas.com/reference/consulta-de-fichas-disponiveis-no-balde)

## Consultar Chave Pix

`asaasfy pix external-key-get` · `GET /v3/pix/addressKeys/external`

Tool MCP `asaas_pix` com `operation: "external-key-get"`.

Consulta a titularidade de uma chave Pix externa.

Use esta operação para identificar o destinatário associado à chave antes de realizar uma transferência Pix.

> ### Limites de consulta
>
> Esta operação está sujeita simultaneamente ao Rate Limit e ao Token Bucket. As consultas consomem fichas do Token Bucket, e consultas inválidas possuem consumo maior que consultas válidas.
>
> [Consulte os limites e regras do Token Bucket](https://docs.asaas.com/docs/consultar-chave-pix).

> ### Sandbox
>
> No Sandbox, somente a chave `47996515839` está disponível para consulta. O campo `cpfCnpj` é retornado de forma mascarada nesse ambiente.

Para verificar o saldo disponível antes de realizar consultas em volume, utilize [Consulta de fichas disponíveis no balde](https://docs.asaas.com/reference/consulta-de-fichas-disponiveis-no-balde).

#### Conteúdos relacionados

##### Guides

* [Consultar Chave Pix](https://docs.asaas.com/docs/consultar-chave-pix)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `type` | string | não | Tipo da Chave Pix | — | — |
| `key` | string | não | Valor da Chave Pix | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PixAddressKeyExternalGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Consultar Chave Pix](../guias/consultar-chave-pix.md)

[Documentação oficial](https://docs.asaas.com/reference/consultar-chave-pix)
