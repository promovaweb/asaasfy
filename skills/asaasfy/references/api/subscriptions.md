# Assinaturas

Os endpoints de Assinaturas permitem criar e gerenciar cobranças recorrentes para um mesmo cliente. As novas cobranças são geradas ao longo da recorrência conforme a periodicidade configurada, e cada cobrança possui seu próprio ID, status e ciclo financeiro.

### Operações disponíveis

* **Criação:** crie assinaturas recorrentes com boleto, Pix ou cartão de crédito.
* **Consulta e gerenciamento:** liste ou recupere assinaturas, altere suas configurações ou encerre a recorrência.
* **Cartão e cobranças geradas:** atualize o cartão utilizado nas próximas cobranças, consulte as cobranças já geradas e obtenha o carnê da assinatura.
* **Notas fiscais:** configure e gerencie a emissão automática de NFS-e para as cobranças da assinatura e consulte as notas fiscais geradas.

> ### Acompanhamento de mudanças
>
> Utilize Webhooks para acompanhar o ciclo de vida da assinatura e das cobranças geradas, em vez de consultar os endpoints de recuperação e listagem repetidamente.
>
> [Consulte os eventos de Webhook para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas).

Para entender a recorrência e escolher o fluxo de implementação, consulte [Introdução - assinaturas](https://docs.asaas.com/docs/assinaturas).

## Criar nova assinatura

`asaasfy subscriptions create` · `POST /v3/subscriptions`

Tool MCP `asaas_subscriptions` com `operation: "create"`.

Cria uma nova assinatura para gerar cobranças recorrentes conforme a periodicidade configurada.

As cobranças futuras são geradas gradualmente ao longo da recorrência e não são criadas todas no momento da criação da assinatura. Cada cobrança possui seu próprio ID, status e ciclo financeiro.

A resposta representa a assinatura criada e inclui seu ID, utilizado nas operações posteriores relacionadas à recorrência.

> ### Acompanhamento da recorrência
>
> A criação da assinatura não confirma nenhum pagamento.
>
> Utilize os [Webhooks de assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas) para acompanhar o ciclo de vida da assinatura e os [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas) para acompanhar as cobranças geradas e seus pagamentos.

Para informar os dados do cartão diretamente na criação, utilize [Criar assinatura com cartão de crédito](https://docs.asaas.com/reference/criar-assinatura-com-cartao-de-credito).

#### Conteúdos relacionados

##### Guides

* [Criando uma assinatura](https://docs.asaas.com/docs/criando-uma-assinatura)
* [Assinaturas (recorrência)](https://docs.asaas.com/docs/assinaturas-recorr%C3%AAncia)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `customer` | string | sim | Identificador único do cliente no Asaas | — | cus_0T1mdomVMi39 |
| `billingType` | string | sim | Forma de pagamento | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | BOLETO |
| `value` | number | sim | Valor da assinatura | — | 19.9 |
| `nextDueDate` | string (date) | sim | Vencimento da primeira cobrança | — | 2017-05-15 |
| `discount` | object | não | Informações de desconto | — | — |
| `discount.value` | number | não | Valor percentual ou fixo de desconto a ser aplicado sobre o valor da cobrança | — | 10 |
| `discount.dueDateLimitDays` | integer (int32) | não | Dias antes do vencimento para aplicar desconto. Ex: 0 = até o vencimento, 1 = até um dia antes, 2 = até dois dias antes, e assim por diante | — | 0 |
| `discount.type` | string | não | Tipo de desconto | ["FIXED","PERCENTAGE"] | PERCENTAGE |
| `interest` | object | não | Informações de juros para pagamento após o vencimento | — | — |
| `interest.value` | number | não | Percentual de juros *ao mês* sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine` | object | não | Informações de multa para pagamento após o vencimento | — | — |
| `fine.value` | number | não | Percentual de multa sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine.type` | string | não | Tipo de multa | ["FIXED","PERCENTAGE"] | FIXED |
| `cycle` | string | sim | Periodicidade da cobrança | ["WEEKLY","BIWEEKLY","MONTHLY","BIMONTHLY","QUARTERLY","SEMIANNUALLY","YEARLY"] | MONTHLY |
| `description` | string | não | Descrição da assinatura (máx. 500 caracteres) | — | Assinatura Plano Pró |
| `endDate` | string (date) | não | Data limite para vencimento das cobranças | — | — |
| `maxPayments` | integer (int32) | não | Número máximo de cobranças a serem geradas para esta assinatura | — | — |
| `externalReference` | string | não | Identificador da assinatura no seu sistema | — | — |
| `split` | array | não | Informações de split | — | — |
| `split.walletId` | string | sim | Identificador da carteira Asaas que será transferido | — | — |
| `split.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | — |
| `split.percentualValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | — |
| `split.externalReference` | string | não | Identificador do split no seu sistema | — | — |
| `split.description` | string | não | Descrição do split | — | — |
| `callback` | object | não | Informações de redirecionamento automático após pagamento do link de pagamento | — | — |
| `callback.successUrl` | string | sim | URL que o cliente será redirecionado após o pagamento com sucesso da fatura ou link de pagamento | — | — |
| `callback.autoRedirect` | boolean | não | Definir se o cliente será redirecionado automaticamente ou será apenas informado com um botão para retornar ao site. O padrão é true, caso queira desativar informar false | — | — |
| `pixAutomaticAuthorizationMode` | string | não | Modo de autorização do Pix Automático na assinatura. DISABLED: Pix Automático não oferecido. OPTIONAL: autorização opcional no pagamento da primeira cobrança. REQUIRED: autorização obrigatória no pagamento da primeira cobrança. | ["DISABLED","OPTIONAL","REQUIRED"] | DISABLED |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para assinaturas](../guias/eventos-para-assinaturas.md)
- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criando uma assinatura](../guias/criando-uma-assinatura.md)
- [Assinaturas (recorrência)](../guias/assinaturas-recorrência.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-nova-assinatura)

## Listar assinaturas

`asaasfy subscriptions list` · `GET /v3/subscriptions`

Tool MCP `asaas_subscriptions` com `operation: "list"`.

Lista as assinaturas cadastradas na conta conforme os filtros informados.

Use esta operação para localizar conjuntos de assinaturas ou realizar consultas e conciliações. A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao).

`deletedOnly` e `includeDeleted` possuem comportamentos diferentes: utilize `deletedOnly` para retornar somente assinaturas removidas e `includeDeleted` para incluir assinaturas removidas na listagem geral.

Quando `customer` não corresponder a um cliente existente na conta autenticada, a consulta retorna uma lista vazia em vez de um erro de recurso não encontrado.

> ### Acompanhamento de mudanças
>
> Para acompanhar criação, atualização, inativação ou remoção de assinaturas, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos de Webhook para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas).

#### Conteúdos relacionados

##### Guides

* [Introdução - assinaturas](https://docs.asaas.com/docs/assinaturas)
* [Assinaturas (recorrência)](https://docs.asaas.com/docs/assinaturas-recorr%C3%AAncia)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `customer` | string | não | Filtrar pelo Identificador único do cliente | — | — |
| `customerGroupName` | string | não | Filtrar pelo nome do grupo de cliente | — | — |
| `billingType` | string | não | Filtrar por forma de pagamento | — | — |
| `status` | string | não | Filtrar pelo status | — | — |
| `deletedOnly` | string | não | Envie true para retornar somente as assinaturas removidas | — | — |
| `includeDeleted` | string | não | Envie true para recuperar também as assinaturas removidas | — | — |
| `externalReference` | string | não | Filtrar pelo Identificador do seu sistema | — | — |
| `order` | string | não | Ordem crescente ou decrescente | — | — |
| `sort` | string | não | Por qual campo será ordenado | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para assinaturas](../guias/eventos-para-assinaturas.md)
- [Introdução - assinaturas](../guias/assinaturas.md)
- [Assinaturas (recorrência)](../guias/assinaturas-recorrência.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-assinaturas)

## Criar assinatura com cartão de crédito

`asaasfy subscriptions create-with-credit-card` · `POST /v3/subscriptions/`

Tool MCP `asaas_subscriptions` com `operation: "create-with-credit-card"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria uma assinatura com cartão de crédito e valida o cartão informado para utilização nas cobranças recorrentes.

A primeira cobrança ocorre em `nextDueDate`. Se essa data corresponder ao dia da criação, a cobrança poderá ser processada imediatamente. A validação realizada na criação não garante a aprovação das cobranças futuras.

O cartão pode ser informado com `creditCard` e `creditCardHolderInfo` ou por meio de um `creditCardToken` válido para o mesmo cliente da assinatura.

> ### Timeout e retentativas
>
> Configure timeout mínimo de 60 segundos para esta operação.
>
> Em caso de timeout, não repita automaticamente a criação sem avaliar o resultado anterior, pois uma nova tentativa pode gerar uma assinatura duplicada.

As cobranças geradas posteriormente possuem ciclo de vida próprio. Utilize os [Webhooks de assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas) para acompanhar a recorrência e os [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas) para acompanhar o processamento de cada cobrança.

#### Conteúdos relacionados

##### Guides

* [Criando assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `customer` | string | sim | Identificador único do cliente no Asaas | — | cus_0T1mdomVMi39 |
| `billingType` | string | sim | Forma de pagamento | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | BOLETO |
| `value` | number | sim | Valor da assinatura | — | 19.9 |
| `nextDueDate` | string (date) | sim | Vencimento da primeira cobrança | — | 2017-05-15 |
| `discount` | object | não | Informações de desconto | — | — |
| `discount.value` | number | não | Valor percentual ou fixo de desconto a ser aplicado sobre o valor da cobrança | — | 10 |
| `discount.dueDateLimitDays` | integer (int32) | não | Dias antes do vencimento para aplicar desconto. Ex: 0 = até o vencimento, 1 = até um dia antes, 2 = até dois dias antes, e assim por diante | — | 0 |
| `discount.type` | string | não | Tipo de desconto | ["FIXED","PERCENTAGE"] | PERCENTAGE |
| `interest` | object | não | Informações de juros para pagamento após o vencimento | — | — |
| `interest.value` | number | não | Percentual de juros *ao mês* sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine` | object | não | Informações de multa para pagamento após o vencimento | — | — |
| `fine.value` | number | não | Percentual de multa sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine.type` | string | não | Tipo de multa | ["FIXED","PERCENTAGE"] | FIXED |
| `cycle` | string | sim | Periodicidade da cobrança | ["WEEKLY","BIWEEKLY","MONTHLY","BIMONTHLY","QUARTERLY","SEMIANNUALLY","YEARLY"] | MONTHLY |
| `description` | string | não | Descrição da assinatura (máx. 500 caracteres) | — | Assinatura Plano Pró |
| `endDate` | string (date) | não | Data limite para vencimento das cobranças | — | — |
| `maxPayments` | integer (int32) | não | Número máximo de cobranças a serem geradas para esta assinatura | — | — |
| `externalReference` | string | não | Identificador da assinatura no seu sistema | — | — |
| `split` | array | não | Informações de split | — | — |
| `split.walletId` | string | sim | Identificador da carteira Asaas que será transferido | — | — |
| `split.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | — |
| `split.percentualValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | — |
| `split.externalReference` | string | não | Identificador do split no seu sistema | — | — |
| `split.description` | string | não | Descrição do split | — | — |
| `callback` | object | não | Informações de redirecionamento automático após pagamento do link de pagamento | — | — |
| `callback.successUrl` | string | sim | URL que o cliente será redirecionado após o pagamento com sucesso da fatura ou link de pagamento | — | — |
| `callback.autoRedirect` | boolean | não | Definir se o cliente será redirecionado automaticamente ou será apenas informado com um botão para retornar ao site. O padrão é true, caso queira desativar informar false | — | — |
| `pixAutomaticAuthorizationMode` | string | não | Modo de autorização do Pix Automático na assinatura. DISABLED: Pix Automático não oferecido. OPTIONAL: autorização opcional no pagamento da primeira cobrança. REQUIRED: autorização obrigatória no pagamento da primeira cobrança. | ["DISABLED","OPTIONAL","REQUIRED"] | DISABLED |
| `creditCard` | object | sim | Informações do cartão de crédito | — | — |
| `creditCard.holderName` | string | sim | Nome impresso no cartão | — | John Doe |
| `creditCard.number` | string | sim | Número do cartão | — | 1234567890123456 |
| `creditCard.expiryMonth` | string | sim | Mês de expiração com 2 dígitos | — | 11 |
| `creditCard.expiryYear` | string | sim | Ano de expiração com 4 dígitos | — | 2026 |
| `creditCard.ccv` | string | sim | Código de segurança | — | 123 |
| `creditCardHolderInfo` | object | sim | Informações do titular do cartão de crédito | — | — |
| `creditCardHolderInfo.name` | string | sim | Nome do titular do cartão | — | John Doe |
| `creditCardHolderInfo.email` | string | sim | Email do titular do cartão | — | john.doe@asaas.com |
| `creditCardHolderInfo.cpfCnpj` | string | sim | CPF ou CNPJ do titular do cartão | — | 12345678901 |
| `creditCardHolderInfo.postalCode` | string | sim | CEP do titular do cartão | — | 12345678 |
| `creditCardHolderInfo.addressNumber` | string | sim | Número do endereço do titular do cartão | — | 123 |
| `creditCardHolderInfo.addressComplement` | string | não | Complemento do endereço do titular do cartão | — | — |
| `creditCardHolderInfo.phone` | string | sim | Telefone com DDD do titular do cartão | — | — |
| `creditCardHolderInfo.mobilePhone` | string | não | Celular do titular do cartão | — | — |
| `creditCardToken` | string | não | Token do cartão de crédito para uso da funcionalidade de tokenização de cartão de crédito. Caso informado, os campos acima não são obrigatórios. | — | a75a1d98-c52d-4a6b-a413-71e00b193c99 |
| `remoteIp` | string | sim | IP de onde o cliente está fazendo a compra. Não deve ser informado o IP do seu servidor. | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionSaveWithCreditCardResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para assinaturas](../guias/eventos-para-assinaturas.md)
- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criando assinatura com cartão de crédito](../guias/criando-assinatura-com-cartao-de-credito.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-assinatura-com-cartao-de-credito)

## Recuperar uma única assinatura

`asaasfy subscriptions get` · `GET /v3/subscriptions/{id}`

Tool MCP `asaas_subscriptions` com `operation: "get"`.

Recupera os dados atuais de uma assinatura pelo ID.

Use esta operação para consultas pontuais, validação ou conciliação de uma assinatura já identificada. A resposta representa o estado atual da assinatura e não inclui a relação de cobranças geradas por ela.

Para consultar as cobranças já geradas, utilize [Listar cobranças de uma assinatura](https://docs.asaas.com/reference/listar-cobrancas-de-uma-assinatura).

Quando o ID informado não identificar uma assinatura acessível pela conta autenticada, a consulta retorna `404`.

> ### Acompanhamento de mudanças
>
> Para acompanhar criação, atualização, inativação ou remoção da assinatura, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para recuperação pontual ou conciliação.
>
> [Consulte os eventos de Webhook para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas).

#### Conteúdos relacionados

##### Guides

* [Introdução - assinaturas](https://docs.asaas.com/docs/assinaturas)
* [Assinaturas (recorrência)](https://docs.asaas.com/docs/assinaturas-recorr%C3%AAncia)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para assinaturas](../guias/eventos-para-assinaturas.md)
- [Introdução - assinaturas](../guias/assinaturas.md)
- [Assinaturas (recorrência)](../guias/assinaturas-recorrência.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-assinatura)

## Atualizar assinatura existente

`asaasfy subscriptions update` · `PUT /v3/subscriptions/{id}`

Tool MCP `asaas_subscriptions` com `operation: "update"`.

Atualiza as configurações de uma assinatura existente.

Por padrão, as alterações são aplicadas às próximas cobranças da recorrência. Cobranças já geradas permanecem inalteradas. Para aplicar alterações suportadas também às cobranças pendentes, informe `updatePendingPayments: true`.

`nextDueDate` define o vencimento da próxima cobrança que ainda será gerada e não altera o vencimento de cobranças existentes.

> ### Suspensão e reativação
>
> Ao alterar `status` para `INACTIVE`, a assinatura deixa de gerar novas cobranças, mas as cobranças existentes permanecem inalteradas.
>
> Para reativar a assinatura com `status: ACTIVE`, informe também um novo `nextDueDate`.

> ### Assinaturas com cartão de crédito
>
> Para alterar o valor ou o vencimento de uma assinatura com cartão de crédito, a tokenização deve estar habilitada.
>
> Para substituir apenas o cartão utilizado na recorrência, utilize [Atualizar cartão de crédito da assinatura](https://docs.asaas.com/reference/atualizar-cartao-de-credito-assinatura).

As alterações da recorrência podem ser acompanhadas pelos [Webhooks de assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas). Para acompanhar as cobranças geradas e seus pagamentos, utilize os [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Criando uma assinatura](https://docs.asaas.com/docs/criando-uma-assinatura)
* [Criando assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `billingType` | string | não | Forma de pagamento | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | BOLETO |
| `status` | string | não | Status da assinatura | ["ACTIVE","INACTIVE"] | ACTIVE |
| `nextDueDate` | string (date) | não | Vencimento da primeira cobrança | — | 2017-05-15 |
| `discount` | object | não | Informações de desconto | — | — |
| `discount.value` | number | não | Valor percentual ou fixo de desconto a ser aplicado sobre o valor da cobrança | — | 10 |
| `discount.dueDateLimitDays` | integer (int32) | não | Dias antes do vencimento para aplicar desconto. Ex: 0 = até o vencimento, 1 = até um dia antes, 2 = até dois dias antes, e assim por diante | — | 0 |
| `discount.type` | string | não | Tipo de desconto | ["FIXED","PERCENTAGE"] | PERCENTAGE |
| `interest` | object | não | Informações de juros para pagamento após o vencimento | — | — |
| `interest.value` | number | não | Percentual de juros *ao mês* sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine` | object | não | Informações de multa para pagamento após o vencimento | — | — |
| `fine.value` | number | não | Percentual de multa sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine.type` | string | não | Tipo de multa | ["FIXED","PERCENTAGE"] | FIXED |
| `cycle` | string | não | Periodicidade da cobrança | ["WEEKLY","BIWEEKLY","MONTHLY","BIMONTHLY","QUARTERLY","SEMIANNUALLY","YEARLY"] | MONTHLY |
| `description` | string | não | Descrição da assinatura (máx. 500 caracteres) | — | Assinatura Plano Pró |
| `endDate` | string (date) | não | Data limite para vencimento das cobranças | — | — |
| `updatePendingPayments` | boolean | não | true para atualizar as propriedades possíveis de cobranças pendentes já existentes | — | true |
| `externalReference` | string | não | Identificador da assinatura no seu sistema | — | — |
| `split` | array | não | Informações de split | — | — |
| `split.walletId` | string | sim | Identificador da carteira Asaas que será transferido | — | — |
| `split.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | — |
| `split.percentualValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | — |
| `split.externalReference` | string | não | Identificador do split no seu sistema | — | — |
| `split.description` | string | não | Descrição do split | — | — |
| `callback` | object | não | Informações de redirecionamento automático após pagamento do link de pagamento | — | — |
| `callback.successUrl` | string | sim | URL que o cliente será redirecionado após o pagamento com sucesso da fatura ou link de pagamento | — | — |
| `callback.autoRedirect` | boolean | não | Definir se o cliente será redirecionado automaticamente ou será apenas informado com um botão para retornar ao site. O padrão é true, caso queira desativar informar false | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para assinaturas](../guias/eventos-para-assinaturas.md)
- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criando uma assinatura](../guias/criando-uma-assinatura.md)
- [Criando assinatura com cartão de crédito](../guias/criando-assinatura-com-cartao-de-credito.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-assinatura-existente)

## Remover assinatura

`asaasfy subscriptions delete` · `DELETE /v3/subscriptions/{id}`

Tool MCP `asaas_subscriptions` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove uma assinatura existente e encerra a geração de novas cobranças da recorrência.

A remoção também exclui as cobranças pendentes ou vencidas vinculadas à assinatura. Cobranças já pagas permanecem registradas.

> ### Remoção ou suspensão
>
> A remoção encerra definitivamente a recorrência.
>
> Se a intenção for apenas interromper temporariamente a geração de novas cobranças, [atualize a assinatura](https://docs.asaas.com/reference/atualizar-assinatura-existente) para `status: INACTIVE`. As cobranças já existentes permanecem inalteradas nesse caso.

A remoção da assinatura gera o evento `SUBSCRIPTION_DELETED`. Para acompanhar o ciclo financeiro das cobranças, utilize os [eventos de cobrança](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Assinaturas (recorrência)](https://docs.asaas.com/docs/assinaturas-recorr%C3%AAncia)
* [Eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Assinaturas (recorrência)](../guias/assinaturas-recorrência.md)
- [Eventos para assinaturas](../guias/eventos-para-assinaturas.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-assinatura)

## Atualiza o cartão de crédito sem efetuar cobrança

`asaasfy subscriptions credit-card-update` · `POST /v3/subscriptions/{id}/updateCreditCard`

Tool MCP `asaas_subscriptions` com `operation: "credit-card-update"`.

Este endpoint atualiza o cartão de crédito da assinatura sem realizar a cobrança imediata. Além disso, todas as cobranças pendentes vinculadas a assinatura também são atualizadas.

Atualiza o cartão de crédito utilizado por uma assinatura existente sem realizar uma cobrança imediata.

O novo cartão passa a ser utilizado nas próximas cobranças da recorrência. As cobranças pendentes já vinculadas à assinatura também são atualizadas para utilizar o novo cartão.

O cartão pode ser informado com `creditCard` e `creditCardHolderInfo` ou por meio de um `creditCardToken` válido para o cliente da assinatura.

Esta operação altera apenas o cartão utilizado na recorrência. Para modificar valor, vencimento, periodicidade ou outras configurações, utilize [Atualizar assinatura existente](https://docs.asaas.com/reference/atualizar-assinatura-existente).

Para acompanhar o processamento das próximas cobranças com o novo cartão, utilize os [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Criando assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `creditCard` | object | sim | Informações do cartão de crédito | — | — |
| `creditCard.holderName` | string | sim | Nome impresso no cartão | — | John Doe |
| `creditCard.number` | string | sim | Número do cartão | — | 1234567890123456 |
| `creditCard.expiryMonth` | string | sim | Mês de expiração com 2 dígitos | — | 11 |
| `creditCard.expiryYear` | string | sim | Ano de expiração com 4 dígitos | — | 2026 |
| `creditCard.ccv` | string | sim | Código de segurança | — | 123 |
| `creditCardHolderInfo` | object | sim | Informações do titular do cartão de crédito | — | — |
| `creditCardHolderInfo.name` | string | sim | Nome do titular do cartão | — | John Doe |
| `creditCardHolderInfo.email` | string | sim | Email do titular do cartão | — | john.doe@asaas.com |
| `creditCardHolderInfo.cpfCnpj` | string | sim | CPF ou CNPJ do titular do cartão | — | 12345678901 |
| `creditCardHolderInfo.postalCode` | string | sim | CEP do titular do cartão | — | 12345678 |
| `creditCardHolderInfo.addressNumber` | string | sim | Número do endereço do titular do cartão | — | 123 |
| `creditCardHolderInfo.addressComplement` | string | não | Complemento do endereço do titular do cartão | — | — |
| `creditCardHolderInfo.phone` | string | sim | Telefone com DDD do titular do cartão | — | — |
| `creditCardHolderInfo.mobilePhone` | string | não | Celular do titular do cartão | — | — |
| `creditCardToken` | string | não | Token do cartão de crédito para uso da funcionalidade de tokenização de cartão de crédito. Caso informado, os campos acima não são obrigatórios. | — | a75a1d98-c52d-4a6b-a413-71e00b193c99 |
| `remoteIp` | string | sim | IP de onde o cliente está fazendo a compra. Não deve ser informado o IP do seu servidor. | — | 116.213.42.532 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criando assinatura com cartão de crédito](../guias/criando-assinatura-com-cartao-de-credito.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-cartao-de-credito-assinatura)

## Listar cobranças de uma assinatura

`asaasfy subscriptions payments-list` · `GET /v3/subscriptions/{id}/payments`

Tool MCP `asaas_subscriptions` com `operation: "payments-list"`.

###

Lista as cobranças já geradas por uma assinatura.

Use esta operação para recuperar as cobranças existentes da recorrência, incluindo seus IDs e estados atuais. Cobranças futuras que ainda não foram geradas não aparecem na resposta.

Cada cobrança possui seu próprio ID, status e ciclo financeiro.

> ### Acompanhamento das cobranças
>
> Para acompanhar a criação de novas cobranças e mudanças de status, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> O evento `PAYMENT_CREATED` informa o campo `subscription`, que identifica a assinatura que originou a cobrança.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Assinaturas recorrentes](https://docs.asaas.com/docs/assinaturas-recorr%C3%AAncia)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `status` | string | não | Filtrar por status das cobranças | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Assinaturas (recorrência)](../guias/assinaturas-recorrência.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-cobrancas-de-uma-assinatura)

## Gerar carnê de assinatura

`asaasfy subscriptions payment-book-get` · `GET /v3/subscriptions/{id}/paymentBook`

Tool MCP `asaas_subscriptions` com `operation: "payment-book-get"`.

###

Gera o carnê em PDF de uma assinatura.

Use esta operação para obter em um único documento as cobranças vinculadas à recorrência.

> ### Comportamento no Sandbox
>
> No Sandbox, a geração do carnê também pode antecipar a criação das cobranças futuras da assinatura até o período definido por `month` e `year`.
>
> As cobranças criadas ficam disponíveis para consulta, mas nenhum pagamento é realizado por esta operação.
>
> [Consulte como gerar novas cobranças de uma assinatura](https://docs.asaas.com/docs/como-gerar-novas-cobran%C3%A7as-de-uma-assinatura).

As cobranças criadas durante esse processo possuem ciclo financeiro próprio e podem gerar os eventos de cobrança correspondentes.

#### Conteúdos relacionados

##### Guides

* [Como gerar novas cobranças de uma assinatura](https://docs.asaas.com/docs/como-gerar-novas-cobran%C3%A7as-de-uma-assinatura)
* [Assinaturas (recorrência)](https://docs.asaas.com/docs/assinaturas-recorr%C3%AAncia)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `month` | integer | não | Mês final para geração do carnê | — | — |
| `year` | integer | não | Ano final para geração do carnê | — | — |
| `sort` | string | não | Filtrar pelo nome da coluna | — | — |
| `order` | string | não | Ordenação da coluna | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | — |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Como gerar novas cobranças de uma assinatura](../guias/como-gerar-novas-cobranças-de-uma-assinatura.md)
- [Assinaturas (recorrência)](../guias/assinaturas-recorrência.md)

[Documentação oficial](https://docs.asaas.com/reference/gerar-carne-de-assinatura)

## Criar configuração para emissão de Notas Fiscais

`asaasfy subscriptions invoice-settings-create` · `POST /v3/subscriptions/{id}/invoiceSettings`

Tool MCP `asaas_subscriptions` com `operation: "invoice-settings-create"`.

Cria a configuração de emissão automática de NFS-e para uma assinatura.

Após a configuração, as novas cobranças geradas pela assinatura passam a utilizar essas regras para emissão das notas fiscais. Cobranças já existentes também podem ser consideradas quando atenderem às condições configuradas.

Quando `effectiveDatePeriod` for `BEFORE_PAYMENT_DUE_DATE`, informe também `daysBeforeDueDate`. Os valores aceitos são `5`, `10`, `15`, `30` ou `60`.

Quando `effectiveDatePeriod` for `ON_NEXT_MONTH`, `receivedOnly` pode restringir a emissão às cobranças pagas. Se não for informado, o valor padrão é `false`.

> ### Preenchimento de `taxes`
>
> O objeto `taxes` deve representar o estado completo desejado para a configuração fiscal.
>
> Campos omitidos dentro desse objeto são interpretados com seu valor padrão, geralmente `null`, e não como valores que devem ser preservados.

> ### PIS e COFINS
>
> Para contas de Regime Normal que emitem NFS-e pelo Portal Nacional, informe `taxes.pisCofinsTaxStatus`, `taxes.operationPis` e `taxes.operationCofins` conforme a situação tributária aplicável.
>
> Não envie `taxes.pisCofinsRetentionType`. O valor é calculado automaticamente pelo Asaas.
>
> Clientes do Simples Nacional não possuem alteração de payload relacionada à NT-007.
>
> [Consulte as configurações de retenção e situação tributária de PIS/COFINS](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-de-reten%C3%A7%C3%A3o-e-situa%C3%A7%C3%A3o-tribut%C3%A1ria-de-piscofins).

A configuração automática não representa a autorização da NFS-e pela prefeitura. Utilize os [Webhooks de notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais) para acompanhar a emissão, principalmente os eventos `INVOICE_AUTHORIZED` e `INVOICE_ERROR`.

Operações com bens imóveis: para serviços de locação, cessão, arrendamento, administração ou intermediação de bens imóveis, informe em taxes os campos operationTypeCode e realEstateInfo, seguindo as mesmas regras de Agendar nota fiscal. Na configuração de assinaturas, operationTypeCode aceita apenas os valores 1, 4 ou 5. Os tipos 2 e 3 não são aceitos, porque exigem referencedInvoiceAccessKeyList, campo que não está disponível para assinaturas.

#### Conteúdos relacionados

##### Guides

* [Emitir notas fiscais automaticamente para assinaturas](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas)
* [Configurações de retenção e situação tributária de PIS/COFINS](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-de-reten%C3%A7%C3%A3o-e-situa%C3%A7%C3%A3o-tribut%C3%A1ria-de-piscofins)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `municipalServiceId` | string | não | Identificador único do serviço municipal | — | — |
| `municipalServiceCode` | string | não | Código de serviço municipal | — | 1.01 |
| `municipalServiceName` | string | não | Nome do serviço municipal | — | — |
| `updatePayment` | boolean | não | Atualizar o valor da cobrança com os impostos da nota já descontados. | — | false |
| `deductions` | number | não | Deduções. As deduções não alteram o valor total da nota fiscal, mas alteram a base de cálculo do ISS. | — | 55 |
| `effectiveDatePeriod` | string | não | Quando a nota fiscal será emitida | ["ON_PAYMENT_CONFIRMATION","ON_PAYMENT_DUE_DATE","BEFORE_PAYMENT_DUE_DATE","ON_DUE_DATE_MONTH","ON_NEXT_MONTH"] | ON_PAYMENT_CONFIRMATION |
| `receivedOnly` | boolean | não | Emitir apenas para cobranças pagas | — | — |
| `daysBeforeDueDate` | integer (int32) | não | Quantidade de dias antes do vencimento da cobrança | — | — |
| `observations` | string | não | Observações adicionais da nota fiscal | — | Referente aos trabalhos de março |
| `taxes` | object | sim | Impostos da nota fiscal | — | — |
| `taxes.nbsCode` | string | não | Código NBS (Nomenclatura Brasileira de Serviços) | — | 01.01 |
| `taxes.taxSituationCode` | string | não | Código de situação tributária | — | 011 |
| `taxes.taxClassificationCode` | string | não | Código de classificação tributária | — | 011001 |
| `taxes.operationIndicatorCode` | string | não | Código do indicador de operação | — | 020101 |
| `taxes.federalServiceTaxCode` | string | não | Código de Tributação Nacional do serviço, aplicado às notas geradas pela assinatura. Quando não informado na criação, é utilizado o código do serviço; na atualização, é mantido o código atual da assinatura. Informe null ou texto em branco para remover | — | 040801 |
| `taxes.retainIss` | boolean | sim | Tomador da nota fiscal deve reter ISS ou não | — | true |
| `taxes.iss` | number | sim | Alíquota ISS | — | 2 |
| `taxes.pisCofinsRetentionType` | string | não | Tipo de retenção de PIS/COFINS. Não envie este campo na requisição; ele é calculado automaticamente pelo Asaas com base nas alíquotas de PIS, COFINS e CSLL. Utilize o valor retornado na resposta para fins de conciliação | — | NOT_WITHHELD |
| `taxes.pisCofinsTaxStatus` | string | não | Situação tributária do PIS/COFINS. Obrigatória para clientes fora do Simples Nacional (regime normal) | — | STANDARD_TAXABLE_OPERATION |
| `taxes.operationPis` | number | não | Alíquota de PIS de operação (apuração própria do contribuinte). Não permitida para emitentes optantes pelo Simples Nacional | — | 0.65 |
| `taxes.operationCofins` | number | não | Alíquota de COFINS de operação (apuração própria do contribuinte). Não permitida para emitentes optantes pelo Simples Nacional | — | 3 |
| `taxes.pis` | number | sim | Alíquota PIS. Não permitida para emitentes optantes pelo Simples Nacional | — | 0.65 |
| `taxes.cofins` | number | sim | Alíquota COFINS. Não permitida para emitentes optantes pelo Simples Nacional | — | 3 |
| `taxes.csll` | number | sim | Alíquota CSLL. Não permitida para emitentes optantes pelo Simples Nacional | — | 9 |
| `taxes.inss` | number | sim | Alíquota INSS | — | 11 |
| `taxes.ir` | number | sim | Alíquota IR | — | 1.5 |
| `taxes.realEstateInfo` | object | não | Informações do imóvel, exigidas quando o indicador de operação corresponde a uma operação de locação, cessão ou usufruto de bem imóvel | — | — |
| `taxes.realEstateInfo.fiscalPropertyRegistration` | string | não | Inscrição fiscal do imóvel na prefeitura | — | 333 |
| `taxes.realEstateInfo.cibCode` | string | não | Código de Identificação do imóvel na Receita Federal (CIB). Informe o CIB ou o endereço completo do imóvel (address, addressNumber, province e postalCode), nunca os dois. Com o CIB, não envie nenhum campo de endereço, nem city ou complement | — | 34567890 |
| `taxes.realEstateInfo.city` | integer (int64) | não | Identificador da cidade do imóvel no Asaas. Quando não informado, a cidade é resolvida a partir do postalCode | — | 13660 |
| `taxes.realEstateInfo.address` | string | não | Logradouro do imóvel. Obrigatório, junto com addressNumber, province e postalCode, quando o CIB não for informado | — | Rua das Acácias |
| `taxes.realEstateInfo.addressNumber` | string | não | Número do imóvel | — | 100 |
| `taxes.realEstateInfo.complement` | string | não | Complemento do endereço do imóvel | — | Bloco A |
| `taxes.realEstateInfo.province` | string | não | Bairro do imóvel | — | Centro |
| `taxes.realEstateInfo.postalCode` | string | não | CEP do imóvel | — | 89201002 |
| `taxes.operationTypeCode` | integer (int32) | não | Código do tipo de operação da reforma tributária. Obrigatório para notas de serviços de locação, cessão ou usufruto de bens imóveis. Para assinaturas, aceita apenas 1, 4 ou 5 | — | 1 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionInvoiceConfigGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Configurações de retenção e situação tributária de PIS/COFINS](../guias/configurações-de-retenção-e-situação-tributária-de-piscofins.md)
- [Eventos para notas fiscais](../guias/webhook-para-notas-fiscais.md)
- [Emitir notas fiscais automaticamente para assinaturas](../guias/emitir-notas-fiscais-automaticamente-para-assinaturas.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-configuracao-para-emissao-de-notas-fiscais)

## Recuperar configuração para emissão de notas fiscais

`asaasfy subscriptions invoice-settings-get` · `GET /v3/subscriptions/{id}/invoiceSettings`

Tool MCP `asaas_subscriptions` com `operation: "invoice-settings-get"`.

Recupera a configuração de emissão automática de NFS-e vinculada a uma assinatura.

Use esta operação para consultar as regras fiscais atualmente configuradas para a recorrência. A resposta representa a configuração vigente utilizada nas emissões automáticas relacionadas à assinatura.

> ### Configuração inexistente
>
> Se a assinatura ainda não possuir uma configuração de emissão automática cadastrada, a operação retorna `404`.
>
> Essa resposta também pode ocorrer quando a assinatura não existe ou não está acessível pela conta autenticada.

Para alterar a configuração recuperada, utilize [Atualizar configuração para emissão de Notas Fiscais](https://docs.asaas.com/reference/atualizar-configuracao-para-emissao-de-notas-fiscais).

#### Conteúdos relacionados

##### Guides

* [Emitir notas fiscais automaticamente para assinaturas](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionInvoiceConfigGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Emitir notas fiscais automaticamente para assinaturas](../guias/emitir-notas-fiscais-automaticamente-para-assinaturas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-configuracao-para-emissao-de-notas-fiscais)

## Remover configuração para emissão de Notas Fiscais

`asaasfy subscriptions invoice-settings-delete` · `DELETE /v3/subscriptions/{id}/invoiceSettings`

Tool MCP `asaas_subscriptions` com `operation: "invoice-settings-delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove a configuração de emissão automática de NFS-e vinculada a uma assinatura.

Após a remoção, as novas cobranças da assinatura deixam de utilizar a emissão automática até que uma nova configuração seja criada. A assinatura e suas cobranças permanecem ativas.

> ### Notas fiscais agendadas
>
> As notas fiscais que ainda estiverem agendadas para emissão são canceladas automaticamente.
>
> Notas fiscais já emitidas não são alteradas.

Se a intenção for apenas modificar as regras de emissão, utilize [Atualizar configuração para emissão de Notas Fiscais](https://docs.asaas.com/reference/atualizar-configuracao-para-emissao-de-notas-fiscais).

Se a assinatura não possuir uma configuração de emissão automática cadastrada, a operação retorna `404`.

#### Conteúdos relacionados

##### Guides

* [Emitir notas fiscais automaticamente para assinaturas](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionDeleteInvoiceConfigResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Emitir notas fiscais automaticamente para assinaturas](../guias/emitir-notas-fiscais-automaticamente-para-assinaturas.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-configuracao-para-emissao-de-notas-fiscais)

## Atualizar configuração para emissão de Notas Fiscais

`asaasfy subscriptions invoice-settings-update` · `PUT /v3/subscriptions/{id}/invoiceSettings`

Tool MCP `asaas_subscriptions` com `operation: "invoice-settings-update"`.

Atualiza a configuração de emissão automática de NFS-e vinculada a uma assinatura.

As novas regras passam a valer para as próximas cobranças e para cobranças que ainda não possuam nota fiscal criada. Notas fiscais já emitidas não são modificadas.

Quando `effectiveDatePeriod` for `BEFORE_PAYMENT_DUE_DATE`, informe `daysBeforeDueDate` com um dos valores permitidos: `5`, `10`, `15`, `30` ou `60`.

Para `ON_NEXT_MONTH`, `receivedOnly` pode restringir a emissão às cobranças pagas. Quando não informado, seu valor padrão é `false`.

> ### Atualização do objeto `taxes`
>
> O objeto `taxes` possui semântica de substituição completa.
>
> Ao enviá-lo, informe o estado completo desejado dos tributos. Campos omitidos dentro de `taxes` são definidos com seu valor padrão, geralmente `null`, e deixam de preservar a configuração anterior.
>
> Se precisar alterar apenas parte dos tributos e manter os demais valores, consulte primeiro a [configuração atual](https://docs.asaas.com/reference/recuperar-configuracao-para-emissao-de-notas-fiscais) e envie o objeto `taxes` completo.
>
> Operações com bens imóveis: o operationTypeCode e o realEstateInfo também podem ser enviados em taxes na atualização da configuração de assinaturas. Nesse fluxo, operationTypeCode aceita apenas os valores 1, 4 e 5, porque os tipos 2 e 3 exigem referencedInvoiceAccessKeyList, que não está disponível para assinaturas. Se o operationIndicatorCode deixar de indicar uma operação com imóvel e o realEstateInfo não for enviado, os dados do imóvel são removidos da configuração.

> ### PIS e COFINS
>
> Para contas de Regime Normal que emitem NFS-e pelo Portal Nacional, informe `taxes.pisCofinsTaxStatus`, `taxes.operationPis` e `taxes.operationCofins` conforme a situação tributária aplicável.
>
> Não envie `taxes.pisCofinsRetentionType`. O valor é calculado automaticamente pelo Asaas.
>
> Clientes do Simples Nacional não possuem alteração de payload relacionada à NT-007.
>
> [Consulte as configurações de retenção e situação tributária de PIS/COFINS](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-de-reten%C3%A7%C3%A3o-e-situa%C3%A7%C3%A3o-tribut%C3%A1ria-de-piscofins).

Se a assinatura ainda não possuir uma configuração de emissão automática cadastrada, utilize [Criar configuração para emissão de Notas Fiscais](https://docs.asaas.com/reference/criar-configuracao-para-emissao-de-notas-fiscais).

#### Conteúdos relacionados

##### Guides

* [Emitir notas fiscais automaticamente para assinaturas](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `deductions` | number | não | Deduções. As deduções não alteram o valor total da nota fiscal, mas alteram a base de cálculo do ISS. | — | 55 |
| `effectiveDatePeriod` | string | não | Quando a nota fiscal será emitida | ["ON_PAYMENT_CONFIRMATION","ON_PAYMENT_DUE_DATE","BEFORE_PAYMENT_DUE_DATE","ON_DUE_DATE_MONTH","ON_NEXT_MONTH"] | ON_PAYMENT_CONFIRMATION |
| `receivedOnly` | boolean | não | Emitir apenas para cobranças pagas | — | — |
| `daysBeforeDueDate` | integer (int32) | não | Quantidade de dias antes do vencimento da cobrança | — | — |
| `observations` | string | não | Observações adicionais da nota fiscal | — | Referente aos trabalhos de março |
| `taxes` | object | sim | Impostos da nota fiscal | — | — |
| `taxes.nbsCode` | string | não | Código NBS (Nomenclatura Brasileira de Serviços) | — | 01.01 |
| `taxes.taxSituationCode` | string | não | Código de situação tributária | — | 011 |
| `taxes.taxClassificationCode` | string | não | Código de classificação tributária | — | 011001 |
| `taxes.operationIndicatorCode` | string | não | Código do indicador de operação | — | 020101 |
| `taxes.federalServiceTaxCode` | string | não | Código de Tributação Nacional do serviço, aplicado às notas geradas pela assinatura. Quando não informado na criação, é utilizado o código do serviço; na atualização, é mantido o código atual da assinatura. Informe null ou texto em branco para remover | — | 040801 |
| `taxes.retainIss` | boolean | sim | Tomador da nota fiscal deve reter ISS ou não | — | true |
| `taxes.iss` | number | sim | Alíquota ISS | — | 2 |
| `taxes.pisCofinsRetentionType` | string | não | Tipo de retenção de PIS/COFINS. Não envie este campo na requisição; ele é calculado automaticamente pelo Asaas com base nas alíquotas de PIS, COFINS e CSLL. Utilize o valor retornado na resposta para fins de conciliação | — | NOT_WITHHELD |
| `taxes.pisCofinsTaxStatus` | string | não | Situação tributária do PIS/COFINS. Obrigatória para clientes fora do Simples Nacional (regime normal) | — | STANDARD_TAXABLE_OPERATION |
| `taxes.operationPis` | number | não | Alíquota de PIS de operação (apuração própria do contribuinte). Não permitida para emitentes optantes pelo Simples Nacional | — | 0.65 |
| `taxes.operationCofins` | number | não | Alíquota de COFINS de operação (apuração própria do contribuinte). Não permitida para emitentes optantes pelo Simples Nacional | — | 3 |
| `taxes.pis` | number | sim | Alíquota PIS. Não permitida para emitentes optantes pelo Simples Nacional | — | 0.65 |
| `taxes.cofins` | number | sim | Alíquota COFINS. Não permitida para emitentes optantes pelo Simples Nacional | — | 3 |
| `taxes.csll` | number | sim | Alíquota CSLL. Não permitida para emitentes optantes pelo Simples Nacional | — | 9 |
| `taxes.inss` | number | sim | Alíquota INSS | — | 11 |
| `taxes.ir` | number | sim | Alíquota IR | — | 1.5 |
| `taxes.realEstateInfo` | object | não | Informações do imóvel, exigidas quando o indicador de operação corresponde a uma operação de locação, cessão ou usufruto de bem imóvel | — | — |
| `taxes.realEstateInfo.fiscalPropertyRegistration` | string | não | Inscrição fiscal do imóvel na prefeitura | — | 333 |
| `taxes.realEstateInfo.cibCode` | string | não | Código de Identificação do imóvel na Receita Federal (CIB). Informe o CIB ou o endereço completo do imóvel (address, addressNumber, province e postalCode), nunca os dois. Com o CIB, não envie nenhum campo de endereço, nem city ou complement | — | 34567890 |
| `taxes.realEstateInfo.city` | integer (int64) | não | Identificador da cidade do imóvel no Asaas. Quando não informado, a cidade é resolvida a partir do postalCode | — | 13660 |
| `taxes.realEstateInfo.address` | string | não | Logradouro do imóvel. Obrigatório, junto com addressNumber, province e postalCode, quando o CIB não for informado | — | Rua das Acácias |
| `taxes.realEstateInfo.addressNumber` | string | não | Número do imóvel | — | 100 |
| `taxes.realEstateInfo.complement` | string | não | Complemento do endereço do imóvel | — | Bloco A |
| `taxes.realEstateInfo.province` | string | não | Bairro do imóvel | — | Centro |
| `taxes.realEstateInfo.postalCode` | string | não | CEP do imóvel | — | 89201002 |
| `taxes.operationTypeCode` | integer (int32) | não | Código do tipo de operação da reforma tributária. Obrigatório para notas de serviços de locação, cessão ou usufruto de bens imóveis. Para assinaturas, aceita apenas 1, 4 ou 5 | — | 1 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | SubscriptionInvoiceConfigGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Configurações de retenção e situação tributária de PIS/COFINS](../guias/configurações-de-retenção-e-situação-tributária-de-piscofins.md)
- [Emitir notas fiscais automaticamente para assinaturas](../guias/emitir-notas-fiscais-automaticamente-para-assinaturas.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-configuracao-para-emissao-de-notas-fiscais)

## Listar notas fiscais das cobranças de uma assinatura

`asaasfy subscriptions invoices-list` · `GET /v3/subscriptions/{id}/invoices`

Tool MCP `asaas_subscriptions` com `operation: "invoices-list"`.

Lista as notas fiscais vinculadas às cobranças de uma assinatura conforme os filtros informados.

Use esta operação para consultas pontuais, recuperação ou conciliação das NFS-e geradas no contexto da recorrência.

A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao).

> ### Acompanhamento de mudanças
>
> Para acompanhar criação, atualização, autorização, cancelamento e falhas das notas fiscais, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos de Webhook para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais).

#### Conteúdos relacionados

##### Guides

* [Emitir notas fiscais automaticamente para assinaturas](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da assinatura no Asaas | — | — |

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `effectiveDate[ge]` | string | não | Filtrar a partir de uma data de emissão | — | — |
| `effectiveDate[le]` | string | não | Filtrar até uma data de emissão | — | — |
| `externalReference` | string | não | Identificador da nota fiscal no seu sistema | — | — |
| `status` | string | não | Filtrar por status da nota fiscal | — | — |
| `customer` | string | não | Filtrar pelo identificador único do cliente | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InvoiceListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para notas fiscais](../guias/webhook-para-notas-fiscais.md)
- [Emitir notas fiscais automaticamente para assinaturas](../guias/emitir-notas-fiscais-automaticamente-para-assinaturas.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-notas-fiscais-das-cobrancas-de-uma-assinatura)
