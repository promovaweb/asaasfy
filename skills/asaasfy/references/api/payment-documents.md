# Documentos de cobranças

Os endpoints de Documentos de cobranças permitem anexar e gerenciar arquivos vinculados a uma cobrança existente, inclusive disponibilizá-los ao pagador pela Fatura Asaas.

### Operações disponíveis

* **Upload e disponibilização:** anexe documentos à cobrança e defina quando poderão ser acessados pelo pagador.
* **Consulta:** liste os documentos vinculados a uma cobrança ou recupere um documento específico.
* **Gerenciamento:** altere as definições de um documento existente ou exclua o vínculo com a cobrança.

A atualização de um documento altera suas definições, como classificação e disponibilidade para o pagador, mas não substitui o arquivo anexado.

## Fazer upload de documentos da cobrança

`asaasfy payment-documents create` · `POST /v3/payments/{id}/documents`

Tool MCP `asaas_payment_documents` com `operation: "create"`.

Anexa um documento a uma cobrança existente.

O arquivo fica vinculado à cobrança e pode ser disponibilizado para download pelo pagador na Fatura Asaas. A configuração de `availableAfterPayment` define se o acesso ao documento depende da confirmação do pagamento.

Após o upload, o documento pode ser recuperado por [Listar documentos de uma cobrança](https://docs.asaas.com/reference/listar-documentos-de-uma-cobranca) ou [Recuperar um único documento da cobrança](https://docs.asaas.com/reference/recuperar-um-unico-documento-da-cobranca).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `availableAfterPayment` | boolean | sim | true para disponibilizar o documento apenas após o pagamento | — | true |
| `type` | string | sim | Tipo de documento | ["INVOICE","CONTRACT","MEDIA","DOCUMENT","SPREADSHEET","PROGRAM","OTHER"] | INVOICE |
| `file` | string (binary) | sim | Arquivo | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDocumentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/fazer-upload-de-documentos-da-cobranca)

## Listar documentos de uma cobrança

`asaasfy payment-documents list` · `GET /v3/payments/{id}/documents`

Tool MCP `asaas_payment_documents` com `operation: "list"`.

Lista os documentos vinculados a uma cobrança.

Use esta operação para consultar os arquivos anexados à cobrança e suas respectivas definições.

Para consultar um documento específico, utilize [Recuperar um único documento da cobrança](https://docs.asaas.com/reference/recuperar-um-unico-documento-da-cobranca). Para adicionar um novo arquivo, utilize [Fazer upload de documentos da cobrança](https://docs.asaas.com/reference/fazer-upload-de-documentos-da-cobranca).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDocumentListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/listar-documentos-de-uma-cobranca)

## Atualizar definições de um documento da cobrança

`asaasfy payment-documents update` · `PUT /v3/payments/{id}/documents/{documentId}`

Tool MCP `asaas_payment_documents` com `operation: "update"`.

Atualiza as definições de um documento já vinculado a uma cobrança.

Use esta operação para alterar a classificação do documento ou a regra que determina sua disponibilidade para o pagador. O arquivo anexado não é substituído por esta operação.

Para consultar as definições atuais antes ou depois da alteração, utilize [Recuperar um único documento da cobrança](https://docs.asaas.com/reference/recuperar-um-unico-documento-da-cobranca).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |
| `documentId` | string | sim | Identificador único do documento | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `availableAfterPayment` | boolean | sim | true para disponibilizar o documento apenas após o pagamento | — | true |
| `type` | string | sim | Tipo de documento | ["INVOICE","CONTRACT","MEDIA","DOCUMENT","SPREADSHEET","PROGRAM","OTHER"] | INVOICE |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDocumentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/atualizar-definicoes-de-um-documento-da-cobranca)

## Recuperar um único documento da cobrança

`asaasfy payment-documents get` · `GET /v3/payments/{id}/documents/{documentId}`

Tool MCP `asaas_payment_documents` com `operation: "get"`.

Recupera os dados de um documento específico vinculado a uma cobrança.

Use esta operação quando sua integração já possuir o ID do documento e precisar consultá-lo individualmente, sem recuperar todos os documentos da cobrança. A resposta representa os dados atuais do documento identificado.

Se precisar localizar os documentos vinculados à cobrança, utilize [Listar documentos de uma cobrança](https://docs.asaas.com/reference/listar-documentos-de-uma-cobranca).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |
| `documentId` | string | sim | Identificador único do documento | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDocumentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-documento-da-cobranca)

## Excluir documento de uma cobrança

`asaasfy payment-documents delete` · `DELETE /v3/payments/{id}/documents/{documentId}`

Tool MCP `asaas_payment_documents` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Exclui um documento vinculado a uma cobrança.

Após a exclusão, o documento deixa de fazer parte da cobrança e não fica mais disponível ao pagador por esse vínculo.

Se precisar disponibilizar outro arquivo para a cobrança, utilize [Fazer upload de documentos da cobrança](https://docs.asaas.com/reference/fazer-upload-de-documentos-da-cobranca).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |
| `documentId` | string | sim | Identificador único do documento | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentDocumentDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/excluir-documento-de-uma-cobranca)
