# Subcontas Asaas

Os endpoints de Subcontas Asaas permitem criar e consultar subcontas vinculadas à conta-pai, gerenciar suas chaves de API e executar ações específicas de acesso e encerramento.

### Operações disponíveis

* **Criação e consulta:** crie subcontas, liste as contas vinculadas ou recupere uma subconta específica.
* **Acesso de subcontas não-BaaS:** reenvie o link de ativação quando for necessário recuperar o acesso do titular à conta.
* **Chaves de API:** crie, liste, atualize ou exclua credenciais de API das subcontas pela conta-pai.
* **Encerramento:** encerre definitivamente uma subconta não-BaaS quando ela estiver elegível para essa ação.

Para entender a criação e as diferenças entre os modelos BaaS e não-BaaS, consulte [Criação de subcontas](https://docs.asaas.com/docs/criacao-de-subcontas). Para administrar credenciais, consulte [Gerenciamento das chaves de API de subcontas](https://docs.asaas.com/docs/gerenciamento-de-chaves-de-api-de-subcontas).

> ### **Encerramento sem custo**
>
> Subcontas não-BaaS encerradas em até **48 horas** após a criação não geram cobrança da taxa de criação, quando aplicável. Para isso, a subconta deve atender aos critérios de [encerramento de subcontas não-BaaS](https://docs.asaas.com/docs/encerramento-de-subcontas-n%C3%A3o-baas#2-verifique-se-a-subconta-pode-ser-encerrada), incluindo nunca ter realizado login. Após esse prazo, o encerramento por esse fluxo não é mais permitido.
>
> Consulte os valores aplicáveis ao seu contrato em **Configurações de Conta > Taxas**.

## Criar subconta

`asaasfy subaccounts create` · `POST /v3/accounts`

Tool MCP `asaas_subaccounts` com `operation: "create"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria uma nova subconta vinculada à conta-pai autenticada.

A conta-pai que realiza a criação deve ser pessoa jurídica (CNPJ).

A resposta inclui a `apiKey` e o `walletId` da nova subconta. Capture a `apiKey` na resposta da criação, pois seu valor não poderá ser recuperado posteriormente.

Quando `webhooks` for informado, as configurações de Webhook são criadas junto com a subconta.

> ### CEP da subconta
>
> Informe um CEP válido em `postalCode`. O Asaas utiliza esse valor para identificar a cidade do endereço e retorna `400` quando o CEP não pode ser localizado.

> ### **Encerramento sem custo**
>
> Subcontas não-BaaS encerradas em até **48 horas** após a criação não geram cobrança da taxa de criação, quando aplicável. Para isso, a subconta deve atender aos critérios de [encerramento de subcontas não-BaaS](https://docs.asaas.com/docs/encerramento-de-subcontas-n%C3%A3o-baas#2-verifique-se-a-subconta-pode-ser-encerrada), incluindo nunca ter realizado login. Após esse prazo, o encerramento por esse fluxo não é mais permitido.
>
> Consulte os valores aplicáveis ao seu contrato em **Configurações de Conta > Taxas**.

#### Conteúdos relacionados

##### Guides

* [Criação de subcontas](https://docs.asaas.com/docs/criacao-de-subcontas)
* [FAQ Período de Avaliação](https://docs.asaas.com/docs/faq-periodo-de-avaliacao)
* [Confirmação Anual de Dados Comerciais para Subcontas](https://docs.asaas.com/docs/confirma%C3%A7%C3%A3o-anual-de-dados-comerciais-para-subcontas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | sim | Nome da subconta | — | John Doe |
| `email` | string | sim | Email da subconta | — | john.doe@asaas.com.br |
| `loginEmail` | string | não | Email para login da subconta, caso não informado será utilizado o email da subconta | — | johndoe@asaas.com.br |
| `cpfCnpj` | string | sim | CPF ou CNPJ do proprietário da subconta | — | 35381637000150 |
| `birthDate` | string (date) | não | Data de nascimento (somente quando Pessoa Física) | — | 1995-04-12 |
| `companyType` | string | não | Tipo da empresa (somente quando Pessoa Jurídica) | ["MEI","LIMITED","INDIVIDUAL","ASSOCIATION"] | MEI |
| `phone` | string | não | Telefone Fixo | — | — |
| `mobilePhone` | string | sim | Telefone Celular | — | — |
| `site` | string | não | URL of the subbacount website | — | https://www.example.com |
| `incomeValue` | number | sim | Faturamento/Renda mensal | — | 25000 |
| `address` | string | sim | Logradouro | — | Rua Fernando Orlandi |
| `addressNumber` | string | sim | Número do endereço | — | 544 |
| `complement` | string | não | Complemento do endereço | — | — |
| `province` | string | sim | Bairro | — | Jardim Pedra Branca |
| `postalCode` | string | sim | CEP do endereço | — | 14079-452 |
| `webhooks` | array | não | Array com as configurações de Webhooks desejadas | — | — |
| `webhooks.name` | string | sim | Nome do Webhook | — | Nome exemplo |
| `webhooks.url` | string | sim | URL de destino dos eventos | — | https://www.example.com/webhook/asaas |
| `webhooks.email` | string | sim | E-mail que receberá notificações sobre o Webhook | — | john.doe@asaas.com.br |
| `webhooks.interrupted` | boolean | sim | Definir se a fila de sincronização está interrompida | — | false |
| `webhooks.enabled` | boolean | sim | Definir se o Webhook está ativo | — | true |
| `webhooks.authToken` | string | não | Token de autenticação do Webhook | — | whsec_Pxeh17yy3LQbLVpnzz6I1chB7mtzYk5F7pg8bRR80pE |
| `webhooks.events` | array | sim | Lista de eventos enviados pelo Webhook | ["PAYMENT_AUTHORIZED","PAYMENT_AWAITING_RISK_ANALYSIS","PAYMENT_APPROVED_BY_RISK_ANALYSIS","PAYMENT_REPROVED_BY_RISK_ANALYSIS","PAYMENT_CREATED","PAYMENT_UPDATED","PAYMENT_CONFIRMED","PAYMENT_RECEIVED","PAYMENT_ANTICIPATED","PAYMENT_OVERDUE","PAYMENT_DELETED","PAYMENT_RESTORED","PAYMENT_REFUNDED","PAYMENT_REFUND_IN_PROGRESS","PAYMENT_REFUND_DENIED","PAYMENT_RECEIVED_IN_CASH_UNDONE","PAYMENT_CHARGEBACK_REQUESTED","PAYMENT_CHARGEBACK_DISPUTE","PAYMENT_AWAITING_CHARGEBACK_REVERSAL","PAYMENT_DUNNING_RECEIVED","PAYMENT_DUNNING_REQUESTED","PAYMENT_BANK_SLIP_CANCELLED","PAYMENT_BANK_SLIP_VIEWED","PAYMENT_CHECKOUT_VIEWED","PAYMENT_CREDIT_CARD_CAPTURE_REFUSED","PAYMENT_CREDIT_CARD_INVALID","PAYMENT_PARTIALLY_REFUNDED","PAYMENT_SPLIT_CANCELLED","PAYMENT_SPLIT_DIVERGENCE_BLOCK","PAYMENT_SPLIT_DIVERGENCE_BLOCK_FINISHED","PAYMENT_SPLIT_DONE","INVOICE_CREATED","INVOICE_UPDATED","INVOICE_SYNCHRONIZED","INVOICE_AUTHORIZED","INVOICE_PROCESSING_CANCELLATION","INVOICE_CANCELED","INVOICE_CANCELLATION_DENIED","INVOICE_ERROR","TRANSFER_CREATED","TRANSFER_PENDING","TRANSFER_IN_BANK_PROCESSING","TRANSFER_BLOCKED","TRANSFER_DONE","TRANSFER_FAILED","TRANSFER_CANCELLED","BILL_CREATED","BILL_PENDING","BILL_BANK_PROCESSING","BILL_PAID","BILL_CANCELLED","BILL_FAILED","BILL_REFUNDED","RECEIVABLE_ANTICIPATION_CANCELLED","RECEIVABLE_ANTICIPATION_SCHEDULED","RECEIVABLE_ANTICIPATION_PENDING","RECEIVABLE_ANTICIPATION_CREDITED","RECEIVABLE_ANTICIPATION_DEBITED","RECEIVABLE_ANTICIPATION_DENIED","RECEIVABLE_ANTICIPATION_OVERDUE","MOBILE_PHONE_RECHARGE_PENDING","MOBILE_PHONE_RECHARGE_CANCELLED","MOBILE_PHONE_RECHARGE_CONFIRMED","MOBILE_PHONE_RECHARGE_REFUNDED","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_APPROVED","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_AWAITING_APPROVAL","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_PENDING","ACCOUNT_STATUS_BANK_ACCOUNT_INFO_REJECTED","ACCOUNT_STATUS_COMMERCIAL_INFO_APPROVED","ACCOUNT_STATUS_COMMERCIAL_INFO_AWAITING_APPROVAL","ACCOUNT_STATUS_COMMERCIAL_INFO_EXPIRED","ACCOUNT_STATUS_COMMERCIAL_INFO_EXPIRING_SOON","ACCOUNT_STATUS_COMMERCIAL_INFO_PENDING","ACCOUNT_STATUS_COMMERCIAL_INFO_REJECTED","ACCOUNT_STATUS_DOCUMENT_APPROVED","ACCOUNT_STATUS_DOCUMENT_AWAITING_APPROVAL","ACCOUNT_STATUS_DOCUMENT_PENDING","ACCOUNT_STATUS_DOCUMENT_REJECTED","ACCOUNT_STATUS_GENERAL_APPROVAL_APPROVED","ACCOUNT_STATUS_GENERAL_APPROVAL_AWAITING_APPROVAL","ACCOUNT_STATUS_GENERAL_APPROVAL_PENDING","ACCOUNT_STATUS_GENERAL_APPROVAL_REJECTED","SUBSCRIPTION_CREATED","SUBSCRIPTION_UPDATED","SUBSCRIPTION_INACTIVATED","SUBSCRIPTION_DELETED","SUBSCRIPTION_SPLIT_DISABLED","SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK","SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED","CHECKOUT_CREATED","CHECKOUT_CANCELED","CHECKOUT_EXPIRED","CHECKOUT_PAID","BALANCE_VALUE_BLOCKED","BALANCE_VALUE_UNBLOCKED","INTERNAL_TRANSFER_CREDIT","INTERNAL_TRANSFER_DEBIT","ACCESS_TOKEN_CREATED","ACCESS_TOKEN_DELETED","ACCESS_TOKEN_DISABLED","ACCESS_TOKEN_ENABLED","ACCESS_TOKEN_EXPIRED","ACCESS_TOKEN_EXPIRING_SOON","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CREATED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_ACTIVATED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_EXPIRED","PIX_AUTOMATIC_RECURRING_AUTHORIZATION_REFUSED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CREATED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_SCHEDULED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_REFUSED","PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CANCELLED","PIX_AUTOMATIC_RECURRING_ELIGIBILITY_UPDATED"] | ["PAYMENT_RECEIVED","PAYMENT_CONFIRMED"] |
| `webhooks.sendType` | string | sim | Sequencial (SEQUENTIALLY) ou não sequencial (NON_SEQUENTIALLY) | ["NON_SEQUENTIALLY","SEQUENTIALLY"] | SEQUENTIALLY |
| `webhooks.apiVersion` | integer (int32) | não | Versão da API | — | 3 |
| `taxRegime` | string | não | Regime tributário (somente quando Pessoa Jurídica) | ["MEI","NATIONAL_SIMPLE","NORMAL_REGIME","UNKNOWN"] | NATIONAL_SIMPLE |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountSaveResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Encerramento de subcontas não-BaaS](../guias/encerramento-de-subcontas-não-baas.md)
- [Criação de subcontas](../guias/criacao-de-subcontas.md)
- [FAQ Período de Avaliação](../guias/faq-periodo-de-avaliacao.md)
- [Confirmação Anual de Dados Comerciais para Subcontas](../guias/confirmação-anual-de-dados-comerciais-para-subcontas.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-subconta)

## Reenviar link de ativação para subconta não-BaaS

`asaasfy subaccounts resend-activation-link` · `POST /v3/accounts/{id}/resendActivationLink`

Tool MCP `asaas_subaccounts` com `operation: "resend-activation-link"`.

Reenvia o link de redefinição de senha da subconta não-BaaS. Este reenvio pode ser feito apenas uma vez e tem o intuito de recuperar o acesso pelo e-mail cadastrado no login da subconta.

Reenvia o link de ativação de uma subconta não-BaaS pelo ID.

Use esta operação quando o prazo do link enviado na criação da subconta tiver expirado. O novo link é enviado para o e-mail cadastrado para login da subconta.

> ### Limite de reenvio
>
> O link de ativação pode ser reenviado apenas uma vez por subconta.

#### Conteúdos relacionados

##### Guides

* [Detalhamento do Fluxo de Aprovação de Subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 204 | No Content | — |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Detalhamento do Fluxo de Aprovação de Subcontas](../guias/detalhamento-do-fluxo-de-aprovação-de-subcontas.md)

[Documentação oficial](https://docs.asaas.com/reference/reenviar-link-de-ativacao-para-subconta-nao-baas)

## Listar subcontas

`asaasfy subaccounts list` · `GET /v3/accounts`

Tool MCP `asaas_subaccounts` com `operation: "list"`.

Lista as subcontas vinculadas à conta Asaas autenticada conforme os filtros informados.

Use esta operação para localizar subcontas e recuperar seus identificadores antes de executar operações direcionadas a uma conta específica.

#### Conteúdos relacionados

##### Guides

* [Criação de subcontas](https://docs.asaas.com/docs/criacao-de-subcontas)

##### References

* [Recuperar uma única subconta](https://docs.asaas.com/reference/recuperar-uma-unica-subconta)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `cpfCnpj` | string | não | Filtrar pelo cpf ou cnpj da subconta | — | — |
| `email` | string | não | Filtrar pelo email da subconta | — | — |
| `name` | string | não | Filtrar pelo nome da subconta | — | — |
| `walletId` | string | não | Filtrar pelo walletId da subconta | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Criação de subcontas](../guias/criacao-de-subcontas.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-subcontas)

## Recuperar uma única subconta

`asaasfy subaccounts get` · `GET /v3/accounts/{id}`

Tool MCP `asaas_subaccounts` com `operation: "get"`.

Recupera os dados de uma subconta vinculada à conta Asaas autenticada pelo ID.

Use esta operação para consultar pontualmente os dados e identificadores de uma subconta específica. Caso não possua o ID, utilize a listagem de subcontas para localizá-la.

#### Conteúdos relacionados

##### Guides

* [Subcontas](https://docs.asaas.com/docs/subcontas)

##### References

* [Listar subcontas](https://docs.asaas.com/reference/listar-subcontas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Subcontas](../guias/subcontas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-subconta)

## Criar chave de API para uma subconta

`asaasfy subaccounts access-tokens-create` · `POST /v3/accounts/{id}/accessTokens`

Tool MCP `asaas_subaccounts` com `operation: "access-tokens-create"`.

Cria uma nova chave de API para uma subconta vinculada à conta-pai autenticada.

A operação deve ser autenticada com a chave de API da conta-pai. O gerenciamento de chaves de subcontas precisa estar temporariamente habilitado na interface Web, com a Whitelist de IPs ativa e o IP de saída da aplicação autorizado.

> ### Armazene a chave na criação
>
> O `access_token` é retornado somente na resposta desta operação e não poderá ser recuperado posteriormente.
>
> Se a credencial for perdida, será necessário criar uma nova chave.

#### Conteúdos relacionados

##### Guides

* [Gerenciamento das chaves de API de subcontas](https://docs.asaas.com/docs/gerenciamento-de-chaves-de-api-de-subcontas)
* [Whitelist de IPs](https://docs.asaas.com/docs/whitelist-de-ips)

##### Webhooks

* [Eventos para chaves de API](https://docs.asaas.com/docs/eventos-para-chaves-de-api)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | não | Nome da chave de API | — | My API Access Token |
| `expirationDate` | string (date-time) | não | Data de expiração da chave de API | — | 2026-12-31 12:30:50 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerApiAccessTokenSaveResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Gerenciamento das chaves de API de subcontas](../guias/gerenciamento-de-chaves-de-api-de-subcontas.md)
- [Whitelist de IPs](../guias/whitelist-de-ips.md)
- [Eventos para chaves de API](../guias/eventos-para-chaves-de-api.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-chave-de-api-para-uma-subconta)

## Listar chaves de API de uma subconta

`asaasfy subaccounts access-tokens-list` · `GET /v3/accounts/{id}/accessTokens`

Tool MCP `asaas_subaccounts` com `operation: "access-tokens-list"`.

Lista as chaves de API de uma subconta pelo ID.

Use esta operação para recuperar os IDs e as configurações das chaves existentes. O valor secreto das credenciais não é retornado.

**Permissão necessária:** `SUB_ACCOUNT:READ`

> ### Requisitos de acesso
>
> A requisição deve ser autenticada com a chave de API da conta-pai. O gerenciamento de chaves de subcontas precisa estar temporariamente habilitado na interface Web, com a Whitelist de IPs ativa e o IP de saída da aplicação autorizado.

> ### Acompanhamento de mudanças
>
> Para acompanhar criação, habilitação, desabilitação, exclusão ou expiração de chaves, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use esta operação para consultas pontuais e para recuperar o ID necessário para atualizar ou excluir uma chave.
>
> [Consulte os eventos para chaves de API](https://docs.asaas.com/docs/eventos-para-chaves-de-api).

#### Conteúdos relacionados

##### Guides

* [Gerenciamento das chaves de API de subcontas](https://docs.asaas.com/docs/gerenciamento-de-chaves-de-api-de-subcontas)
* [Whitelist de IPs](https://docs.asaas.com/docs/whitelist-de-ips)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerApiAccessTokenListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para chaves de API](../guias/eventos-para-chaves-de-api.md)
- [Gerenciamento das chaves de API de subcontas](../guias/gerenciamento-de-chaves-de-api-de-subcontas.md)
- [Whitelist de IPs](../guias/whitelist-de-ips.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-chaves-de-api-de-uma-subconta)

## Atualizar chave de API de uma subconta

`asaasfy subaccounts access-tokens-update` · `PUT /v3/accounts/{id}/accessTokens/{accessTokenId}`

Tool MCP `asaas_subaccounts` com `operation: "access-tokens-update"`.

Atualiza as configurações de uma chave de API existente de uma subconta pelo ID.

Use esta operação para alterar o nome, o status de habilitação ou a data de expiração da chave. Ao definir `enabled` como `false`, a credencial deixa de autenticar requisições enquanto permanecer desabilitada.

> ### Requisitos de acesso
>
> A requisição deve ser autenticada com a chave de API da conta-pai. O gerenciamento de chaves de subcontas precisa estar temporariamente habilitado na interface Web, com a Whitelist de IPs ativa e o IP de saída da aplicação autorizado.

#### Conteúdos relacionados

##### Guides

* [Gerenciamento das chaves de API de subcontas](https://docs.asaas.com/docs/gerenciamento-de-chaves-de-api-de-subcontas)
* [Whitelist de IPs](https://docs.asaas.com/docs/whitelist-de-ips)

##### Webhooks

* [Eventos para chaves de API](https://docs.asaas.com/docs/eventos-para-chaves-de-api)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |
| `accessTokenId` | string | sim | ID da chave de API | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | sim | Nome da chave de API | — | My API Access Token |
| `enabled` | boolean | sim | Indica se a chave de API está habilitada | — | true |
| `expirationDate` | string (date-time) | sim | Data de expiração da chave de API | — | 2026-12-31 12:30:50 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerApiAccessTokenBaseResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Gerenciamento das chaves de API de subcontas](../guias/gerenciamento-de-chaves-de-api-de-subcontas.md)
- [Whitelist de IPs](../guias/whitelist-de-ips.md)
- [Eventos para chaves de API](../guias/eventos-para-chaves-de-api.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-chave-de-api-de-uma-subconta)

## Excluir chave de API de uma subconta

`asaasfy subaccounts access-tokens-delete` · `DELETE /v3/accounts/{id}/accessTokens/{accessTokenId}`

Tool MCP `asaas_subaccounts` com `operation: "access-tokens-delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Exclui definitivamente uma chave de API de uma subconta pelo ID.

Use esta operação quando a credencial não deve mais ser utilizada. Uma chave excluída não pode ser restaurada.

> ### Cuidado
>
> A exclusão revoga definitivamente a chave. Confirme que nenhuma aplicação ainda depende dessa credencial antes de removê-la.

> ### Requisitos de acesso
>
> A requisição deve ser autenticada com a chave de API da conta-pai. O gerenciamento de chaves de subcontas precisa estar temporariamente habilitado na interface Web, com a Whitelist de IPs ativa e o IP de saída da aplicação autorizado.

#### Conteúdos relacionados

##### Guides

* [Gerenciamento das chaves de API de subcontas](https://docs.asaas.com/docs/gerenciamento-de-chaves-de-api-de-subcontas)
* [Whitelist de IPs](https://docs.asaas.com/docs/whitelist-de-ips)

##### Webhooks

* [Eventos para chaves de API](https://docs.asaas.com/docs/eventos-para-chaves-de-api)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |
| `accessTokenId` | string | sim | ID da chave de API | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 204 | No Content | — |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Gerenciamento das chaves de API de subcontas](../guias/gerenciamento-de-chaves-de-api-de-subcontas.md)
- [Whitelist de IPs](../guias/whitelist-de-ips.md)
- [Eventos para chaves de API](../guias/eventos-para-chaves-de-api.md)

[Documentação oficial](https://docs.asaas.com/reference/excluir-chave-de-api-de-uma-subconta)

## Encerrar subconta não-BaaS

`asaasfy subaccounts delete` · `DELETE /v3/accounts/{id}`

Tool MCP `asaas_subaccounts` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Encerra uma subconta não-BaaS. Esta ação é irreversível e não é permitida para subcontas já encerradas.

Encerra definitivamente uma subconta não-BaaS pelo ID.

Use esta operação para encerrar uma subconta criada incorretamente ou que não será utilizada.

Para que o encerramento seja permitido, a subconta deve:

* pertencer à conta-pai autenticada;
* não operar como BaaS;
* nunca ter realizado login;
* ter sido criada há menos de 48 horas;
* ainda não estar encerrada.

> ### Cuidado
>
> O encerramento é irreversível. Após concluir a operação, a subconta não poderá ser reativada.

> ### Requisitos de acesso
>
> A conta-pai deve habilitar o gerenciamento de encerramento de subcontas na interface Web e manter a Whitelist de IPs ativa, com o IP da aplicação autorizado.

> ### **Encerramento sem custo**
>
> Subcontas não-BaaS encerradas em até **48 horas** após a criação não geram cobrança da taxa de criação, quando aplicável. Para isso, a subconta deve atender aos critérios de [encerramento de subcontas não-BaaS](https://docs.asaas.com/docs/encerramento-de-subcontas-n%C3%A3o-baas#2-verifique-se-a-subconta-pode-ser-encerrada), incluindo nunca ter realizado login. Após esse prazo, o encerramento por esse fluxo não é mais permitido.
>
> Consulte os valores aplicáveis ao seu contrato em **Configurações de Conta > Taxas**.

#### Conteúdos relacionados

##### Guides

* [Encerramento de subcontas não-BaaS](https://docs.asaas.com/docs/encerramento-de-subcontas-n%C3%A3o-baas)
* [Whitelist de IPs](https://docs.asaas.com/docs/whitelist-de-ips)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Encerramento de subcontas não-BaaS](../guias/encerramento-de-subcontas-não-baas.md)
- [Whitelist de IPs](../guias/whitelist-de-ips.md)

[Documentação oficial](https://docs.asaas.com/reference/encerrar-subconta-nao-baas)
