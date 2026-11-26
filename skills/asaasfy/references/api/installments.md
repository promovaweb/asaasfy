# Parcelamentos

Os endpoints de Parcelamentos permitem criar e gerenciar conjuntos de cobranças vinculadas ao mesmo parcelamento. Cada parcela é gerada como uma cobrança independente, com seu próprio ID e ciclo de vida.

### Operações disponíveis

* **Criação:** crie parcelamentos para diferentes formas de pagamento ou processe o cartão de crédito durante a criação.
* **Consulta:** liste parcelamentos, recupere um parcelamento específico ou consulte as cobranças que compõem o parcelamento.
* **Gerenciamento:** remova o parcelamento ou cancele somente as cobranças pendentes e vencidas quando precisar preservar cobranças já confirmadas.
* **Cobrança e distribuição:** gere o carnê em PDF com os boletos do parcelamento e configure Splits individualmente para suas parcelas.

> ### Acompanhamento de mudanças
>
> Cada parcela possui seu próprio ciclo de vida. Para acompanhar pagamentos, vencimentos, estornos e outras mudanças de estado, utilize Webhooks em vez de consultar repetidamente os endpoints de parcelamentos e cobranças.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para implementar o fluxo completo, consulte [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada).

## Criar parcelamento

`asaasfy installments create` · `POST /v3/installments`

Tool MCP `asaas_installments` com `operation: "create"`.

Cria um parcelamento para um cliente no Asaas.

Use esta operação para criar diretamente um parcelamento com duas ou mais parcelas. Nesta rota, `value` representa o valor de cada parcela; o campo `installmentValue`, utilizado no fluxo de parcelamento via `/v3/payments`, não faz parte do contrato de `POST /v3/installments`.

> ### Cobrança avulsa
>
> Para cobranças em uma única parcela, não utilize este endpoint.
>
> Crie a cobrança por [Criar nova cobrança](https://docs.asaas.com/reference/criar-nova-cobranca).

Cada cobrança gerada pelo parcelamento possui seu próprio ciclo de vida. Utilize os [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas) para acompanhar pagamentos e mudanças posteriores de estado.

#### Conteúdos relacionados

##### Guides

* [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)
* [Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `installmentCount` | integer (int32) | sim | Número de parcelas | — | 3 |
| `customer` | string | sim | Identificador único do cliente no Asaas | — | cus_G7Dvo4iphUNk |
| `value` | number | não | Valor de cada parcela | — | 100 |
| `totalValue` | number | não | Valor total do parcelamento | — | 150 |
| `billingType` | string | sim | Forma de pagamento | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | BOLETO |
| `dueDate` | string (date) | sim | Data de vencimento da primeira parcela | — | 2025-07-08 |
| `description` | string | não | Descrição do parcelamento (máx. 500 caracteres) | — | Parcelamento 08652 |
| `postalService` | boolean | não | Define se a cobrança será enviada via Correios | — | false |
| `daysAfterDueDateToRegistrationCancellation` | integer (int32) | não | Dias após o vencimento para cancelamento do registro (somente para boleto bancário) | — | 1 |
| `paymentExternalReference` | string | não | Campo livre para busca | — | 056984 |
| `discount` | object | não | Informações de desconto | — | — |
| `discount.value` | number | não | Valor percentual ou fixo de desconto a ser aplicado sobre o valor da cobrança | — | 10 |
| `discount.dueDateLimitDays` | integer (int32) | não | Dias antes do vencimento para aplicar desconto. Ex: 0 = até o vencimento, 1 = até um dia antes, 2 = até dois dias antes, e assim por diante | — | 0 |
| `discount.type` | string | não | Tipo de desconto | ["FIXED","PERCENTAGE"] | PERCENTAGE |
| `interest` | object | não | Informações de juros para pagamento após o vencimento | — | — |
| `interest.value` | number | não | Percentual de juros *ao mês* sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine` | object | não | Informações de multa para pagamento após o vencimento | — | — |
| `fine.value` | number | não | Percentual de multa sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine.type` | string | não | Tipo de multa | ["FIXED","PERCENTAGE"] | FIXED |
| `splits` | array | não | Configurações do split | — | — |
| `splits.walletId` | string | sim | Identificador da carteira Asaas que será transferido | — | — |
| `splits.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | — |
| `splits.percentualValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | — |
| `splits.externalReference` | string | não | Identificador do split no seu sistema | — | — |
| `splits.description` | string | não | Descrição do split | — | — |
| `splits.totalFixedValue` | number | não | (Somente parcelamentos). Valor que será feito split referente ao valor total que será parcelado. | — | — |
| `splits.installmentNumber` | integer (int32) | não | Número da parcela em que o split será vinculado. Não pode ser informado junto com o campo 'totalFixedValue' | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InstallmentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)
- [Split em parcelamentos](../guias/split-em-parcelamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-parcelamento)

## Listar parcelamentos

`asaasfy installments list` · `GET /v3/installments`

Tool MCP `asaas_installments` com `operation: "list"`.

Lista os parcelamentos cadastrados na conta.

Use esta operação para recuperar os parcelamentos de forma paginada. A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao).

Se precisar consultar um parcelamento já identificado pelo ID, utilize [Recuperar um único parcelamento](https://docs.asaas.com/reference/recuperar-um-unico-parcelamento). Para recuperar as cobranças que compõem um parcelamento, utilize [Listar cobranças de um parcelamento](https://docs.asaas.com/reference/listar-cobran%C3%A7as-de-um-parcelamento).

> ### Acompanhamento dos pagamentos
>
> Para acompanhar mudanças de estado das cobranças que compõem os parcelamentos, utilize Webhooks em vez de consultar a API repetidamente.
>
> Os eventos de cobrança incluem o identificador do parcelamento quando a cobrança estiver vinculada a um.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)

### Parâmetros de path

Nenhum.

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
| 200 | Ok | InstallmentListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-parcelamentos)

## Criar parcelamento com cartão de crédito

`asaasfy installments create-with-credit-card` · `POST /v3/installments/`

Tool MCP `asaas_installments` com `operation: "create-with-credit-card"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria um parcelamento com cartão de crédito, informando os dados do cartão ou um `creditCardToken` na própria criação.

Use esta operação quando o parcelamento deve ser criado já com o meio de pagamento do cartão informado. O pagamento pode ser realizado com `creditCard` e `creditCardHolderInfo` ou com um `creditCardToken`. Quando o token é informado, os dados do cartão e do titular não são obrigatórios.

Quando `authorizeOnly` for `true`, a operação realiza apenas a pré-autorização do parcelamento, sem captura imediata do valor.

> ### Acompanhamento dos pagamentos
>
> Cada cobrança gerada pelo parcelamento possui seu próprio ciclo de vida. Utilize Webhooks para acompanhar confirmações, recebimentos, recusas e outras mudanças posteriores.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)
* [Cobranças via cartão de crédito](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito)
* [Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `installmentCount` | integer (int32) | sim | Número de parcelas | — | 3 |
| `customer` | string | sim | Identificador único do cliente no Asaas | — | cus_G7Dvo4iphUNk |
| `value` | number | sim | Valor de cada parcela | — | 100 |
| `totalValue` | number | não | Valor total do parcelamento | — | 150 |
| `billingType` | string | sim | Forma de pagamento | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | BOLETO |
| `dueDate` | string (date) | sim | Data de vencimento da primeira parcela | — | 2025-07-08 |
| `description` | string | não | Descrição do parcelamento (máx. 500 caracteres) | — | Parcelamento 08652 |
| `postalService` | boolean | não | Define se a cobrança será enviada via Correios | — | false |
| `daysAfterDueDateToRegistrationCancellation` | integer (int32) | não | Dias após o vencimento para cancelamento do registro (somente para boleto bancário) | — | 1 |
| `paymentExternalReference` | string | não | Campo livre para busca | — | 056984 |
| `discount` | object | não | Informações de desconto | — | — |
| `discount.value` | number | não | Valor percentual ou fixo de desconto a ser aplicado sobre o valor da cobrança | — | 10 |
| `discount.dueDateLimitDays` | integer (int32) | não | Dias antes do vencimento para aplicar desconto. Ex: 0 = até o vencimento, 1 = até um dia antes, 2 = até dois dias antes, e assim por diante | — | 0 |
| `discount.type` | string | não | Tipo de desconto | ["FIXED","PERCENTAGE"] | PERCENTAGE |
| `interest` | object | não | Informações de juros para pagamento após o vencimento | — | — |
| `interest.value` | number | não | Percentual de juros *ao mês* sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine` | object | não | Informações de multa para pagamento após o vencimento | — | — |
| `fine.value` | number | não | Percentual de multa sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine.type` | string | não | Tipo de multa | ["FIXED","PERCENTAGE"] | FIXED |
| `splits` | array | não | Configurações do split | — | — |
| `splits.walletId` | string | sim | Identificador da carteira Asaas que será transferido | — | — |
| `splits.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | — |
| `splits.percentualValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | — |
| `splits.externalReference` | string | não | Identificador do split no seu sistema | — | — |
| `splits.description` | string | não | Descrição do split | — | — |
| `splits.totalFixedValue` | number | não | (Somente parcelamentos). Valor que será feito split referente ao valor total que será parcelado. | — | — |
| `splits.installmentNumber` | integer (int32) | não | Número da parcela em que o split será vinculado. Não pode ser informado junto com o campo 'totalFixedValue' | — | — |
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
| `creditCardToken` | string | não | Token do cartão de crédito para uso da funcionalidade de tokenização de cartão de crédito. Caso informado, os campos creditCard e creditCardHolderInfo não são obrigatórios. | — | a75a1d98-c52d-4a6b-a413-71e00b193c99 |
| `authorizeOnly` | boolean | não | Realizar apenas a Pré-Autorização do parcelamento | — | — |
| `remoteIp` | string | sim | IP de onde o cliente está fazendo a compra. Não deve ser informado o IP do seu servidor. | — | — |
| `threeDSecure` | object | não | Dados para habilitar a autenticação 3D Secure na cobrança. Quando informado, o titular do cartão poderá ser direcionado para autenticação junto ao emissor do cartão antes da confirmação do pagamento. | — | — |
| `threeDSecure.callbackUrl` | string | sim | URL para onde o titular do cartão será redirecionado após a conclusão do desafio de autenticação 3D Secure | — | https://www.example.com/callback/retorno-3ds |
| `deviceInfo` | object | não | Informações do dispositivo do titular do cartão, utilizadas na autenticação 3D Secure para análise de risco pelo emissor do cartão | — | — |
| `deviceInfo.colorDepth` | integer (int32) | sim | Profundidade de cor da tela do dispositivo, em bits | — | 24 |
| `deviceInfo.screenHeight` | integer (int32) | sim | Altura da tela do dispositivo, em pixels | — | 1080 |
| `deviceInfo.screenWidth` | integer (int32) | sim | Largura da tela do dispositivo, em pixels | — | 1920 |
| `deviceInfo.timeZoneOffset` | integer (int32) | sim | Diferença, em horas, entre o UTC e o horário local do dispositivo | — | 3 |
| `deviceInfo.language` | string | sim | Idioma configurado no navegador do titular do cartão | — | pt-BR |
| `deviceInfo.userAgent` | string | sim | User-Agent do navegador utilizado pelo titular do cartão | — | — |
| `deviceInfo.remoteIp` | string | sim | IP do dispositivo do titular do cartão. O envio deste campo é obrigatório para o uso do 3DS. | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InstallmentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)
- [Cobranças via cartão de crédito](../guias/cobrancas-via-cartao-de-credito.md)
- [Split em parcelamentos](../guias/split-em-parcelamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-parcelamento-com-cartão-de-crédito)

## Recuperar um único parcelamento

`asaasfy installments get` · `GET /v3/installments/{id}`

Tool MCP `asaas_installments` com `operation: "get"`.

Recupera os dados de um parcelamento pelo ID.

Use esta operação para consultar um parcelamento já identificado no Asaas. Informe o ID do parcelamento — como o valor retornado no campo `installment` de uma cobrança parcelada — e não o ID de uma cobrança individual.

Para recuperar as cobranças que compõem o parcelamento, utilize [Listar cobranças de um parcelamento](https://docs.asaas.com/reference/listar-cobran%C3%A7as-de-um-parcelamento).

#### Conteúdos relacionados

##### Guides

* [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do parcelamento no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InstallmentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-parcelamento)

## Remover parcelamento

`asaasfy installments delete` · `DELETE /v3/installments/{id}`

Tool MCP `asaas_installments` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove um parcelamento existente pelo ID.

Use esta operação quando o parcelamento não deve mais permanecer ativo e ainda atende às condições necessárias para exclusão.

> ### Condições para remoção
>
> A remoção é permitida somente quando as cobranças do parcelamento estão aguardando pagamento ou vencidas, não existe processo de antecipação em andamento e não há processo de negativação associado.

> ### Remoção definitiva
>
> O parcelamento removido não pode ser restaurado. Não existe uma operação para recuperar um parcelamento após a exclusão.

Se o objetivo for remover apenas as cobranças pendentes ou vencidas de um parcelamento sem afetar cobranças já confirmadas, utilize [Cancelar cobranças de um parcelamento](https://docs.asaas.com/reference/cancelar-cobrancas-de-um-parcelamento).

A remoção de um parcelamento gera eventos `PAYMENT_DELETED` para as cobranças removidas. [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do parcelamento a ser removido. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InstallmentDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-parcelamento-1)

## Listar cobranças de um parcelamento

`asaasfy installments payments-list` · `GET /v3/installments/{id}/payments`

Tool MCP `asaas_installments` com `operation: "payments-list"`.

Lista as cobranças vinculadas a um parcelamento, com opção de filtrar pelo status das cobranças.

Use esta operação para recuperar as parcelas individuais a partir do ID do parcelamento. Utilize o identificador retornado no campo `installment` das cobranças parceladas, e não o ID de uma cobrança individual.

Cada item retornado representa uma cobrança do parcelamento, com seu próprio ID e ciclo de vida.

> ### Acompanhamento dos pagamentos
>
> Para acompanhar mudanças de status, pagamentos, vencimentos e estornos, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> O campo `installment` nos eventos identifica o parcelamento ao qual a cobrança pertence.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do parcelamento no Asaas | — | — |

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
- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-cobranças-de-um-parcelamento)

## Gerar carnê de parcelamento

`asaasfy installments payment-book-get` · `GET /v3/installments/{id}/paymentBook`

Tool MCP `asaas_installments` com `operation: "payment-book-get"`.

Gera o carnê em PDF de um parcelamento, reunindo os boletos das cobranças vinculadas a ele.

Use esta operação para disponibilizar ao pagador um único documento com os boletos do parcelamento. A resposta de sucesso contém o arquivo PDF do carnê.

A operação requer a permissão `INSTALLMENT:READ`.

#### Conteúdos relacionados

##### Guides

* [Cobranças via boleto](https://docs.asaas.com/docs/cobrancas-via-boleto)
* [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do parcelamento no Asaas | — | — |

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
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

- [Cobranças via boleto](../guias/cobrancas-via-boleto.md)
- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)

[Documentação oficial](https://docs.asaas.com/reference/gerar-carne-de-parcelamento)

## Atualizar splits do parcelamento

`asaasfy installments splits-update` · `PUT /v3/installments/{id}/splits`

Tool MCP `asaas_installments` com `operation: "splits-update"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Atualiza a configuração de Split das parcelas de um parcelamento existente.

Use esta operação após a criação do parcelamento quando os Splits precisarem ser definidos individualmente por parcela. O array `splits` permite indicar a parcela e a configuração de Split correspondente.

Diferentemente da configuração de Split enviada na criação do parcelamento, esta operação permite ajustar os Splits de cada parcela individualmente.

> ### Liquidação dos Splits
>
> A atualização da configuração não representa a liquidação do Split.
>
> Cada parcela possui seu próprio processamento. Quando um Split for liquidado, o evento `PAYMENT_SPLIT_DONE` será enviado individualmente.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos)
* [Introdução - Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | ID do parcelamento | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `splits` | array | não | Dados de split para atualizar | — | — |
| `splits.walletId` | string | sim | Identificador da carteira Asaas que será transferido | — | — |
| `splits.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | — |
| `splits.percentualValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | — |
| `splits.externalReference` | string | não | Identificador do split no seu sistema | — | — |
| `splits.description` | string | não | Descrição do split | — | — |
| `splits.totalFixedValue` | number | não | (Somente parcelamentos). Valor que será feito split referente ao valor total que será parcelado. | — | — |
| `splits.installmentNumber` | integer (int32) | não | Número da parcela em que o split será vinculado. Não pode ser informado junto com o campo 'totalFixedValue' | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InstallmentUpdateSplitResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Split em parcelamentos](../guias/split-em-parcelamentos.md)
- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-splits-do-parcelamento)

## Cancelar cobranças de um parcelamento (pendentes e vencidas)

`asaasfy installments payments-delete` · `DELETE /v3/installments/{id}/payments`

Tool MCP `asaas_installments` com `operation: "payments-delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove as cobranças pendentes ou vencidas de um parcelamento.

Use esta operação quando apenas as cobranças ainda canceláveis devem ser removidas. Cobranças já confirmadas não são afetadas.

> ### Exclusão do parcelamento
>
> Se todas as cobranças do parcelamento forem removidas, o próprio parcelamento também será excluído e não poderá ser restaurado.

> ### Tempo de processamento
>
> O tempo de processamento varia conforme a quantidade de parcelas. Configure timeout mínimo de 60 segundos para esta operação.

As cobranças removidas geram o evento `PAYMENT_DELETED`. Os Webhooks são enviados para as cobranças do parcelamento, e não para o parcelamento em si.

[Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do parcelamento que terá cobranças removidas. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InstallmentDeletePaymentsResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-cobrancas-de-um-parcelamento)
