# Envio de documentos para contas BaaS

Os endpoints de Envio de documentos para contas BaaS permitem consultar pendências documentais, enviar arquivos quando a API for o método indicado e gerenciar documentos já enviados durante o processo de aprovação cadastral.

### Operações disponíveis

* **Pendências documentais:** consulte quais documentos ainda são necessários e identifique o método de envio disponível para cada solicitação.
* **Envio pela API:** envie documentos quando a pendência permitir upload direto pela integração.
* **Gerenciamento de arquivos:** visualize, atualize ou remova arquivos já enviados.

Quando a consulta indicar que o envio deve ocorrer pelo fluxo externo do Asaas, direcione o titular para esse fluxo em vez de utilizar a operação de envio pela API.

> ### Acompanhamento da análise
>
> O envio do arquivo não representa a aprovação do documento. Para acompanhar mudanças na documentação e na situação cadastral da subconta, utilize Webhooks.
>
> [Consulte os eventos para verificar situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta).

Para implementar a jornada documental completa, consulte [Onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link).

## Verificar documentos pendentes

`asaasfy account-documents list` · `GET /v3/myAccount/documents`

Tool MCP `asaas_account_documents` com `operation: "list"`.

Lista os documentos necessários para a aprovação cadastral da conta autenticada e retorna o `onboardingUrl` quando o envio deve ocorrer pelo fluxo externo do Asaas.

Em fluxos BaaS, utilize esta operação após a criação da subconta para identificar como cada documento deve ser enviado.

> ### Aguarde após criar a subconta
>
> Aguarde pelo menos 15 segundos após a criação da subconta antes de consultar os documentos. Uma consulta anterior a esse intervalo pode retornar documentos que não serão obrigatórios após a conclusão da validação inicial.

O `onboardingUrl` determina o método de envio. Quando estiver presente, direcione o titular para o link retornado e não envie esse documento pelo endpoint de upload da API.

> ### Acompanhamento da análise
>
> Para acompanhar mudanças na situação cadastral e na análise da documentação, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` quando precisar recuperar a lista atual de documentos e seus respectivos links de onboarding.
>
> [Consulte os eventos para verificar situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta).

#### Conteúdos relacionados

##### Guides

* [Detalhamento do Fluxo de Aprovação de Subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas)
* [Onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountDocumentShowResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para verificar situação da conta](../guias/webhook-para-verificar-situacao-da-conta.md)
- [Detalhamento do Fluxo de Aprovação de Subcontas](../guias/detalhamento-do-fluxo-de-aprovação-de-subcontas.md)
- [Onboarding e envio de documentos via link](../guias/onboarding-e-envio-de-documentos-via-link.md)

[Documentação oficial](https://docs.asaas.com/reference/verificar-documentos-pendentes)

## Enviar documentos

`asaasfy account-documents upload` · `POST /v3/myAccount/documents/{id}`

Tool MCP `asaas_account_documents` com `operation: "upload"`.

Envia um arquivo para um grupo de documentos da conta autenticada.

Use esta operação somente quando o documento solicitado permitir envio pela API. Utilize como `id` o identificador do grupo retornado na consulta de documentos pendentes.

> ### Método de envio
>
> Quando o grupo possuir `onboardingUrl`, o documento deve ser enviado pelo fluxo externo indicado nesse campo. O envio desse documento por este endpoint será rejeitado.

> ### Um arquivo por grupo
>
> Cada `id` de grupo de documentos aceita apenas um arquivo válido por vez. Ao enviar um novo arquivo para o mesmo `id`, o arquivo enviado anteriormente é substituído, expira e deixa de ser considerado na análise.

O sucesso desta operação confirma o envio do arquivo, mas não a aprovação do documento. A análise ocorre posteriormente e pode ser acompanhada pelos Webhooks de situação cadastral.

#### Conteúdos relacionados

##### Guides

* [Onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link)
* [Detalhamento do Fluxo de Aprovação de Subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas)

##### Webhooks

* [Eventos para verificar situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta)

##### References

* [Verificar documentos pendentes](https://docs.asaas.com/reference/verificar-documentos-pendentes)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do documento no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `documentFile` | string (binary) | não | Arquivo | — | — |
| `type` | string | não | Tipo de documento | ["ALLOW_BANK_ACCOUNT_DEPOSIT_STATEMENT","CUSTOM","EMANCIPATION_OF_MINORS","ENTREPRENEUR_REQUIREMENT","IDENTIFICATION_SELFIE","IDENTIFICATION","INVOICE","MEI_CERTIFICATE","MINUTES_OF_CONSTITUTION","MINUTES_OF_ELECTION","POWER_OF_ATTORNEY","SOCIAL_CONTRACT"] | ALLOW_BANK_ACCOUNT_DEPOSIT_STATEMENT |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountDocumentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Onboarding e envio de documentos via link](../guias/onboarding-e-envio-de-documentos-via-link.md)
- [Detalhamento do Fluxo de Aprovação de Subcontas](../guias/detalhamento-do-fluxo-de-aprovação-de-subcontas.md)
- [Eventos para verificar situação da conta](../guias/webhook-para-verificar-situacao-da-conta.md)

[Documentação oficial](https://docs.asaas.com/reference/enviar-documentos)

## Visualizar documento enviado

`asaasfy account-documents get` · `GET /v3/myAccount/documents/files/{id}`

Tool MCP `asaas_account_documents` com `operation: "get"`.

Recupera um arquivo de documento já enviado para a conta autenticada pelo ID.

Use nesta operação o ID específico do arquivo gerado após o envio do documento, e não o ID do grupo de documentos.

#### Conteúdos relacionados

##### Guides

* [Onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link)

##### References

* [Enviar documentos](https://docs.asaas.com/reference/enviar-documentos)
* [Atualizar documento enviado](https://docs.asaas.com/reference/atualizar-documento-enviado)
* [Remover documento enviado](https://docs.asaas.com/reference/remover-documento-enviado)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do documento no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountDocumentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Onboarding e envio de documentos via link](../guias/onboarding-e-envio-de-documentos-via-link.md)

[Documentação oficial](https://docs.asaas.com/reference/visualizar-documento-enviado)

## Atualizar documento enviado

`asaasfy account-documents update` · `POST /v3/myAccount/documents/files/{id}`

Tool MCP `asaas_account_documents` com `operation: "update"`.

Atualiza o arquivo de um documento já enviado para a conta autenticada pelo ID.

Use nesta operação o ID específico do arquivo gerado após o envio do documento, e não o ID do grupo de documentos.

A resposta retorna o ID do documento e sua situação de aprovação após a atualização.

#### Conteúdos relacionados

##### Guides

* [Onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link)

##### Webhooks

* [Eventos para verificar situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta)

##### References

* [Visualizar documento enviado](https://docs.asaas.com/reference/visualizar-documento-enviado)
* [Remover documento enviado](https://docs.asaas.com/reference/remover-documento-enviado)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do documento no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `documentFile` | string (binary) | sim | Arquivo | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountDocumentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Onboarding e envio de documentos via link](../guias/onboarding-e-envio-de-documentos-via-link.md)
- [Eventos para verificar situação da conta](../guias/webhook-para-verificar-situacao-da-conta.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-documento-enviado)

## Remover documento enviado

`asaasfy account-documents delete` · `DELETE /v3/myAccount/documents/files/{id}`

Tool MCP `asaas_account_documents` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove um arquivo de documento já enviado para a conta autenticada pelo ID.

Use nesta operação o ID específico do arquivo gerado após o envio do documento, e não o ID do grupo de documentos.

**Permissão necessária:** `ACCOUNT_DOCUMENT:WRITE`

#### Conteúdos relacionados

##### Guides

* [Onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link)

##### References

* [Enviar documentos](https://docs.asaas.com/reference/enviar-documentos)
* [Visualizar documento enviado](https://docs.asaas.com/reference/visualizar-documento-enviado)
* [Atualizar documento enviado](https://docs.asaas.com/reference/atualizar-documento-enviado)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do documento no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountDocumentDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Onboarding e envio de documentos via link](../guias/onboarding-e-envio-de-documentos-via-link.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-documento-enviado)
