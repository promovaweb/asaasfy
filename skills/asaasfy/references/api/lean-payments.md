# Cobranças com dados resumidos

Os endpoints de Cobranças com dados resumidos permitem executar as principais operações sobre cobranças recebendo uma resposta menor que a dos endpoints tradicionais.

Use essas operações quando sua integração não precisar do objeto completo da cobrança. Os endpoints utilizam payloads de resposta mais leves e possuem retorno mais rápido que as operações equivalentes de Cobranças.

### Operações disponíveis

* **Criação e cartão:** crie cobranças, processe pagamentos com cartão de crédito e capture cobranças previamente autorizadas.
* **Consulta:** liste cobranças ou recupere os principais dados de uma cobrança pelo ID.
* **Gerenciamento:** atualize, remova ou restaure cobranças existentes.
* **Recebimento em dinheiro:** registre pagamentos realizados fora do processamento financeiro do Asaas ou desfaça essa confirmação.

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado das cobranças, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem ou recuperação.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para entender as regras e a jornada de cobrança, consulte [Introdução - Cobranças](https://docs.asaas.com/docs/guia-de-cobrancas).

## Criar nova cobrança com dados resumidos na resposta

`asaasfy lean-payments create` · `POST /v3/lean/payments`

Tool MCP `asaas_lean_payments` com `operation: "create"`.

Cria uma nova cobrança vinculada a um cliente e retorna os dados resumidos do recurso criado.

Use esta operação quando sua integração precisar criar a cobrança sem receber o objeto completo retornado pela rota tradicional. Os endpoints com dados resumidos utilizam payload de resposta mais leve e possuem retorno mais rápido que os endpoints padrão de cobrança.

Para regras de criação que não dependem do formato da resposta, como parcelamento, configurações de boleto e Pix Automático, consulte [Criar nova cobrança](https://docs.asaas.com/reference/criar-nova-cobranca).

Se os dados ou o token do cartão de crédito forem enviados na própria criação para processar o pagamento, utilize [Criar cobrança com cartão de crédito com dados resumidos na resposta](https://docs.asaas.com/reference/criar-cobranca-com-cartao-de-credito-com-dados-resumidos-na-resposta).

> ### Acompanhamento do pagamento
>
> A criação da cobrança não representa a confirmação do pagamento.
>
> Acompanhe as mudanças posteriores de estado pelos [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Introdução - Cobranças](https://docs.asaas.com/docs/guia-de-cobrancas)
* [Criar uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)
* [Implementação do Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `customer` | string | sim | Identificador único do cliente no Asaas | — | cus_G7Dvo4iphUNk |
| `billingType` | string | sim | Forma de pagamento | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | BOLETO |
| `value` | number | sim | Valor da cobrança | — | 129.9 |
| `dueDate` | string (date) | sim | Data de vencimento da cobrança | — | 2017-06-10 |
| `description` | string | não | Descrição da cobrança (máx. 500 caracteres) | — | Pedido 056984 |
| `daysAfterDueDateToRegistrationCancellation` | integer (int32) | não | Dias após o vencimento para cancelamento do registro (somente para boleto bancário) | — | 1 |
| `externalReference` | string | não | Campo livre para busca | — | 056984 |
| `installmentCount` | integer (int32) | não | Número de parcelas (somente no caso de cobrança parcelada) | — | — |
| `totalValue` | number | não | Informe o valor total de uma cobrança que será parcelada (somente no caso de cobrança parcelada). Caso enviado este campo o installmentValue não é necessário, o cálculo por parcela será automático. | — | — |
| `installmentValue` | number | não | Valor de cada parcela (somente no caso de cobrança parcelada). Envie este campo em caso de querer definir o valor de cada parcela. | — | — |
| `discount` | object | não | Informações de desconto | — | — |
| `discount.value` | number | não | Valor percentual ou fixo de desconto a ser aplicado sobre o valor da cobrança | — | 10 |
| `discount.dueDateLimitDays` | integer (int32) | não | Dias antes do vencimento para aplicar desconto. Ex: 0 = até o vencimento, 1 = até um dia antes, 2 = até dois dias antes, e assim por diante | — | 0 |
| `discount.type` | string | não | Tipo de desconto | ["FIXED","PERCENTAGE"] | PERCENTAGE |
| `interest` | object | não | Informações de juros para pagamento após o vencimento | — | — |
| `interest.value` | number | não | Percentual de juros *ao mês* sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine` | object | não | Informações de multa para pagamento após o vencimento | — | — |
| `fine.value` | number | não | Percentual de multa sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine.type` | string | não | Tipo de multa | ["FIXED","PERCENTAGE"] | FIXED |
| `postalService` | boolean | não | Define se a cobrança será enviada via Correios | — | false |
| `split` | array | não | Configurações do split | — | — |
| `split.walletId` | string | sim | Identificador da carteira Asaas que será transferido | — | — |
| `split.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | — |
| `split.percentualValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | — |
| `split.totalFixedValue` | number | não | (Somente parcelamentos). Valor que será feito split referente ao valor total que será parcelado. | — | — |
| `split.externalReference` | string | não | Identificador do split no seu sistema | — | — |
| `split.description` | string | não | Descrição do split | — | — |
| `callback` | object | não | Informações de redirecionamento automático após pagamento do link de pagamento | — | — |
| `callback.successUrl` | string | sim | URL que o cliente será redirecionado após o pagamento com sucesso da fatura ou link de pagamento | — | — |
| `callback.autoRedirect` | boolean | não | Definir se o cliente será redirecionado automaticamente ou será apenas informado com um botão para retornar ao site. O padrão é true, caso queira desativar informar false | — | — |
| `pixAutomaticAuthorizationId` | string | não | Identificador único da autorização do Pix Automático no Asaas | — | 89060430-aceb-447c-a981-07ee15daf00c |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLeanGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Cobranças](../guias/guia-de-cobrancas.md)
- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)
- [Implementação](../guias/pix-automatico-implementacao.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-nova-cobranca-com-dados-resumidos-na-resposta)

## Listar cobranças com dados resumidos

`asaasfy lean-payments list` · `GET /v3/lean/payments`

Tool MCP `asaas_lean_payments` com `operation: "list"`.

Lista as cobranças da conta conforme os filtros informados e retorna dados resumidos de cada registro.

Use esta operação quando sua integração precisar consultar cobranças sem receber o objeto completo retornado pela listagem tradicional. Os endpoints com dados resumidos possuem payload de resposta mais leve e retorno mais rápido que os endpoints padrão de cobrança.

A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao).

Se precisar dos dados completos de cada cobrança, utilize [Listar cobranças](https://docs.asaas.com/reference/listar-cobrancas).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado das cobranças, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Introdução - Cobranças](https://docs.asaas.com/docs/guia-de-cobrancas)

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
| `status` | string | não | Filtrar por status | — | — |
| `subscription` | string | não | Filtrar pelo Identificador único da assinatura | — | — |
| `installment` | string | não | Filtrar pelo Identificador único do parcelamento | — | — |
| `externalReference` | string | não | Filtrar pelo Identificador do seu sistema | — | — |
| `paymentDate` | string | não | Filtrar pela data de pagamento | — | — |
| `invoiceStatus` | string | não | Filtro para retornar cobranças que possuem ou não nota fiscal | — | — |
| `estimatedCreditDate` | string | não | Filtrar pela data estimada de crédito | — | — |
| `pixQrCodeId` | string | não | Filtrar recebimentos originados de um QrCode estático utilizando o id gerado na hora da criação do QrCode | — | — |
| `anticipated` | boolean | não | Filtrar registros antecipados ou não | — | — |
| `anticipable` | boolean | não | Filtrar registros antecipaveis ou não | — | — |
| `dateCreated[ge]` | string | não | Filtrar a partir da data de criação inicial | — | — |
| `dateCreated[le]` | string | não | Filtrar até a data de criação final | — | — |
| `paymentDate[ge]` | string | não | Filtrar a partir da data de recebimento inicial | — | — |
| `paymentDate[le]` | string | não | Filtrar até a data de recebimento final | — | — |
| `estimatedCreditDate[ge]` | string | não | Filtrar a partir da data estimada de crédito inicial | — | — |
| `estimatedCreditDate[le]` | string | não | Filtrar até a data estimada de crédito final | — | — |
| `dueDate[ge]` | string | não | Filtrar a partir da data de vencimento inicial | — | — |
| `dueDate[le]` | string | não | Filtrar até a data de vencimento final | — | — |
| `user` | string | não | Filtrar pelo endereço de e-mail do usuário que criou a cobrança | — | — |
| `checkoutSession` | string | não | Filtrar pelo identificador único da checkout | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLeanListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Cobranças](../guias/guia-de-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-cobrancas-com-dados-resumidos)

## Criar cobrança com cartão de crédito com dados resumidos na resposta

`asaasfy lean-payments create-with-credit-card` · `POST /v3/lean/payments/`

Tool MCP `asaas_lean_payments` com `operation: "create-with-credit-card"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria uma cobrança com cartão de crédito e retorna os dados resumidos do recurso criado.

Use esta operação quando sua integração enviar os dados do cartão ou um `creditCardToken` para processar o pagamento no momento da criação, mas não precisar do objeto completo retornado pela rota tradicional. Os endpoints com dados resumidos utilizam payload de resposta mais leve e possuem retorno mais rápido que os endpoints padrão de cobrança.

O pagamento pode ser realizado com `creditCard` e `creditCardHolderInfo` ou com um `creditCardToken`. O token deve pertencer ao mesmo cliente vinculado à cobrança.

Quando os dados do cartão ou o token são enviados para processamento, a tentativa ocorre no momento da requisição. A data informada em `dueDate` não agenda a cobrança no cartão para uma data posterior.

> ### Pré-autorização
>
> Quando `authorizeOnly` for `true`, o valor é apenas autorizado no cartão e não capturado imediatamente.
>
> Após uma pré-autorização bem-sucedida, utilize [Capturar cobrança com Pré-Autorização com dados resumidos na resposta](https://docs.asaas.com/reference/capturar-cobranca-com-pre-autorizacao-com-dados-resumidos-na-resposta) para efetivar a captura.

> ### Acompanhamento do pagamento
>
> Não considere apenas a resposta da criação como estado definitivo do pagamento.
>
> Acompanhe alterações posteriores pelos [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Cobranças via cartão de crédito](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito)

##### Biblioteca de Erros

* [Sistema dependente apenas da resposta síncrona](https://docs.asaas.com/docs/sistema-dependente-apenas-da-resposta-s%C3%ADncrona)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `customer` | string | sim | Identificador único do cliente no Asaas | — | cus_G7Dvo4iphUNk |
| `billingType` | string | sim | Forma de pagamento | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | BOLETO |
| `value` | number | sim | Valor da cobrança | — | 129.9 |
| `dueDate` | string (date) | sim | Data de vencimento da cobrança | — | 2017-06-10 |
| `description` | string | não | Descrição da cobrança (máx. 500 caracteres) | — | Pedido 056984 |
| `daysAfterDueDateToRegistrationCancellation` | integer (int32) | não | Dias após o vencimento para cancelamento do registro (somente para boleto bancário) | — | 1 |
| `externalReference` | string | não | Campo livre para busca | — | 056984 |
| `installmentCount` | integer (int32) | não | Número de parcelas (somente no caso de cobrança parcelada) | — | — |
| `totalValue` | number | não | Informe o valor total de uma cobrança que será parcelada (somente no caso de cobrança parcelada). Caso enviado este campo o installmentValue não é necessário, o cálculo por parcela será automático. | — | — |
| `installmentValue` | number | não | Valor de cada parcela (somente no caso de cobrança parcelada). Envie este campo em caso de querer definir o valor de cada parcela. | — | — |
| `discount` | object | não | Informações de desconto | — | — |
| `discount.value` | number | não | Valor percentual ou fixo de desconto a ser aplicado sobre o valor da cobrança | — | 10 |
| `discount.dueDateLimitDays` | integer (int32) | não | Dias antes do vencimento para aplicar desconto. Ex: 0 = até o vencimento, 1 = até um dia antes, 2 = até dois dias antes, e assim por diante | — | 0 |
| `discount.type` | string | não | Tipo de desconto | ["FIXED","PERCENTAGE"] | PERCENTAGE |
| `interest` | object | não | Informações de juros para pagamento após o vencimento | — | — |
| `interest.value` | number | não | Percentual de juros *ao mês* sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine` | object | não | Informações de multa para pagamento após o vencimento | — | — |
| `fine.value` | number | não | Percentual de multa sobre o valor da cobrança para pagamento após o vencimento | — | — |
| `fine.type` | string | não | Tipo de multa | ["FIXED","PERCENTAGE"] | FIXED |
| `postalService` | boolean | não | Define se a cobrança será enviada via Correios | — | false |
| `split` | array | não | Configurações do split | — | — |
| `split.walletId` | string | sim | Identificador da carteira Asaas que será transferido | — | — |
| `split.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | — |
| `split.percentualValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | — |
| `split.totalFixedValue` | number | não | (Somente parcelamentos). Valor que será feito split referente ao valor total que será parcelado. | — | — |
| `split.externalReference` | string | não | Identificador do split no seu sistema | — | — |
| `split.description` | string | não | Descrição do split | — | — |
| `callback` | object | não | Informações de redirecionamento automático após pagamento do link de pagamento | — | — |
| `callback.successUrl` | string | sim | URL que o cliente será redirecionado após o pagamento com sucesso da fatura ou link de pagamento | — | — |
| `callback.autoRedirect` | boolean | não | Definir se o cliente será redirecionado automaticamente ou será apenas informado com um botão para retornar ao site. O padrão é true, caso queira desativar informar false | — | — |
| `pixAutomaticAuthorizationId` | string | não | Identificador único da autorização do Pix Automático no Asaas | — | 89060430-aceb-447c-a981-07ee15daf00c |
| `creditCard` | object | não | Informações do cartão de crédito | — | — |
| `creditCard.holderName` | string | sim | Nome impresso no cartão | — | John Doe |
| `creditCard.number` | string | sim | Número do cartão | — | 1234567890123456 |
| `creditCard.expiryMonth` | string | sim | Mês de expiração com 2 dígitos | — | 11 |
| `creditCard.expiryYear` | string | sim | Ano de expiração com 4 dígitos | — | 2026 |
| `creditCard.ccv` | string | sim | Código de segurança | — | 123 |
| `creditCardHolderInfo` | object | não | Informações do titular do cartão de crédito | — | — |
| `creditCardHolderInfo.name` | string | sim | Nome do titular do cartão | — | John Doe |
| `creditCardHolderInfo.email` | string | sim | Email do titular do cartão | — | john.doe@asaas.com |
| `creditCardHolderInfo.cpfCnpj` | string | sim | CPF ou CNPJ do titular do cartão | — | 12345678901 |
| `creditCardHolderInfo.postalCode` | string | sim | CEP do titular do cartão | — | 12345678 |
| `creditCardHolderInfo.addressNumber` | string | sim | Número do endereço do titular do cartão | — | 123 |
| `creditCardHolderInfo.addressComplement` | string | não | Complemento do endereço do titular do cartão | — | — |
| `creditCardHolderInfo.phone` | string | sim | Telefone com DDD do titular do cartão | — | — |
| `creditCardHolderInfo.mobilePhone` | string | não | Celular do titular do cartão | — | — |
| `creditCardToken` | string | não | Token do cartão de crédito para uso da funcionalidade de tokenização de cartão de crédito | — | — |
| `authorizeOnly` | boolean | não | Realizar apenas a Pré-Autorização da cobrança | — | — |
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
| 200 | Ok | PaymentLeanSaveWithCreditCardResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Cobranças via cartão de crédito](../guias/cobrancas-via-cartao-de-credito.md)
- [Sistema dependente apenas da resposta síncrona](../guias/sistema-dependente-apenas-da-resposta-síncrona.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-cobranca-com-cartao-de-credito-com-dados-resumidos-na-resposta)

## Capturar cobrança com Pré-Autorização com dados resumidos na resposta

`asaasfy lean-payments capture-authorized` · `POST /v3/lean/payments/{id}/captureAuthorizedPayment`

Tool MCP `asaas_lean_payments` com `operation: "capture-authorized"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Captura o valor de uma cobrança de cartão de crédito criada com pré-autorização e retorna os dados resumidos da cobrança.

Use esta operação para concluir uma cobrança cujo valor foi previamente reservado no cartão. A cobrança deve estar com status `AUTHORIZED` e a reserva ainda deve estar dentro do prazo de validade.

> ### Acompanhamento da captura
>
> Após a captura, utilize os Webhooks de cobranças para acompanhar mudanças posteriores no pagamento. O evento `PAYMENT_CREDIT_CARD_CAPTURE_REFUSED` comunica falhas na captura.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Se precisar do retorno completo da cobrança, utilize [Capturar cobrança com Pré-Autorização](https://docs.asaas.com/reference/capturar-cobranca-com-pre-autorizacao).

#### Conteúdos relacionados

##### Guides

* [Cobranças via cartão de crédito](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLeanGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Cobranças via cartão de crédito](../guias/cobrancas-via-cartao-de-credito.md)

[Documentação oficial](https://docs.asaas.com/reference/capturar-cobranca-com-pre-autorizacao-com-dados-resumidos-na-resposta)

## Recuperar uma única cobrança com dados resumidos

`asaasfy lean-payments get` · `GET /v3/lean/payments/{id}`

Tool MCP `asaas_lean_payments` com `operation: "get"`.

Recupera os dados resumidos de uma cobrança pelo ID.

Use esta operação para consultas pontuais quando sua integração precisar do estado atual e dos principais dados da cobrança sem receber o objeto completo. Os endpoints com dados resumidos possuem payload mais leve e retorno mais rápido que os endpoints padrão de cobrança.

Se precisar dos dados completos, utilize [Recuperar uma única cobrança](https://docs.asaas.com/reference/recuperar-uma-unica-cobranca). Se precisar apenas do status, utilize [Recuperar status de uma cobrança](https://docs.asaas.com/reference/recuperar-status-de-uma-cobranca).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para recuperação pontual, validação ou conciliação.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Introdução - Cobranças](https://docs.asaas.com/docs/guia-de-cobrancas)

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
| 200 | Ok | PaymentLeanGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Cobranças](../guias/guia-de-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-cobranca-com-dados-resumidos)

## Atualizar cobrança existente com dados resumidos na resposta

`asaasfy lean-payments update` · `PUT /v3/lean/payments/{id}`

Tool MCP `asaas_lean_payments` com `operation: "update"`.

Atualiza os dados de uma cobrança existente e retorna os dados resumidos após a alteração.

Use esta operação quando sua integração precisar modificar uma cobrança sem receber o objeto completo retornado pela rota tradicional. Os endpoints com dados resumidos possuem payload mais leve e retorno mais rápido que os endpoints padrão de cobrança.

Em geral, a atualização é permitida enquanto a cobrança está aguardando pagamento ou vencida. O cliente vinculado à cobrança não pode ser alterado após a criação.

A atualização de `split` possui exceções após a confirmação da cobrança, inclusive em cenários de bloqueio por divergência. Consulte as regras em [Atualizar cobrança existente](https://docs.asaas.com/reference/atualizar-cobranca-existente).

> ### Alterações de valor ou vencimento
>
> Alterações no valor ou na data de vencimento geram o evento `PAYMENT_UPDATED`.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Split em cobranças avulsas](https://docs.asaas.com/docs/split-em-cobrancas-avulsas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLeanGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Split em cobranças avulsas](../guias/split-em-cobrancas-avulsas.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-cobranca-existente-com-dados-resumidos-na-resposta)

## Excluir cobrança com dados resumidos

`asaasfy lean-payments delete` · `DELETE /v3/lean/payments/{id}`

Tool MCP `asaas_lean_payments` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove uma cobrança existente pelo ID.

Use esta operação quando a cobrança não deve mais permanecer ativa ou disponível para pagamento. A remoção não representa estorno, reembolso ou devolução de valores já pagos.

Se a cobrança tiver sido gerada por uma assinatura ou parcelamento, a remoção individual não encerra o recurso de origem nem remove automaticamente as demais cobranças vinculadas.

Uma cobrança removida pode ser [restaurada com dados resumidos na resposta](https://docs.asaas.com/reference/restaurar-cobranca-removida-com-dados-resumidos-na-resposta), mantendo o mesmo ID, desde que esteja em estado compatível com restauração.

O evento `PAYMENT_DELETED` comunica a remoção da cobrança e pode ser utilizado para manter sua integração sincronizada.

#### Conteúdos relacionados

##### Guides

* [Estornos](https://docs.asaas.com/docs/estornos)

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
| 200 | Ok | PaymentDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Estornos](../guias/estornos.md)

[Documentação oficial](https://docs.asaas.com/reference/excluir-cobranca-com-dados-resumidos)

## Restaurar cobrança removida com dados resumidos na resposta

`asaasfy lean-payments restore` · `POST /v3/lean/payments/{id}/restore`

Tool MCP `asaas_lean_payments` com `operation: "restore"`.

Restaura uma cobrança previamente removida e retorna os dados resumidos após a restauração.

Use esta operação para reativar uma cobrança removida sem criar um novo registro. A restauração mantém o ID original da cobrança.

Somente cobranças previamente removidas e em estado compatível podem ser restauradas.

> ### Retentativas
>
> Não trate esta operação como idempotente.
>
> Após uma restauração bem-sucedida, a cobrança deixa de estar removida e uma nova tentativa pode ser recusada. Consulte o estado atual da cobrança antes de repetir a operação.

> ### Acompanhamento da restauração
>
> O evento `PAYMENT_RESTORED` comunica a restauração da cobrança.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLeanGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/restaurar-cobranca-removida-com-dados-resumidos-na-resposta)

## Confirmar recebimento em dinheiro com dados resumidos na resposta

`asaasfy lean-payments receive-in-cash` · `POST /v3/lean/payments/{id}/receiveInCash`

Tool MCP `asaas_lean_payments` com `operation: "receive-in-cash"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Marca uma cobrança como recebida em dinheiro e retorna os dados resumidos após a confirmação.

Use esta operação quando o pagamento ocorrer fora do processamento financeiro do Asaas e precisar ser registrado manualmente na cobrança. A confirmação não credita saldo nem gera movimentação financeira real na conta.

Após a confirmação, a cobrança passa a utilizar `billingType: RECEIVED_IN_CASH` e o fluxo gera o evento `PAYMENT_RECEIVED`. Neste cenário, o evento representa o registro manual do recebimento e não a disponibilização de saldo na conta Asaas.

[Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

> ### Negativação em andamento
>
> Se a cobrança possuir negativação em andamento, a confirmação do recebimento em dinheiro poderá gerar cobrança da taxa de ativação do serviço.
>
> O valor pode ser consultado no campo `receivedInCashFeeValue` do objeto de negativação.

Se a confirmação tiver sido realizada por engano, utilize [Desfazer confirmação de recebimento em dinheiro com dados resumidos na resposta](https://docs.asaas.com/reference/desfazer-confirmacao-de-recebimento-em-dinheiro-com-dados-resumidos-na-resposta).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `paymentDate` | string (date) | não | Data em que o cliente efetuou o pagamento | — | 2025-05-30 |
| `value` | number | não | Valor pago pelo cliente | — | 129.9 |
| `notifyCustomer` | boolean | não | Enviar ou não notificação de pagamento confirmado para o cliente | — | false |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLeanGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/confirmar-recebimento-em-dinheiro-com-dados-resumidos-na-resposta)

## Desfazer confirmação de recebimento em dinheiro com dados resumidos na resposta

`asaasfy lean-payments undo-received-in-cash` · `POST /v3/lean/payments/{id}/undoReceivedInCash`

Tool MCP `asaas_lean_payments` com `operation: "undo-received-in-cash"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Desfaz a confirmação manual de recebimento em dinheiro de uma cobrança e retorna os dados resumidos após a reversão.

Use esta operação somente quando a cobrança tiver sido marcada anteriormente como recebida em dinheiro e essa baixa manual precisar ser revertida.

A reversão remove o efeito da confirmação manual. O estado resultante da cobrança depende da situação aplicável no momento da operação.

Esta operação não movimenta dinheiro e não realiza estorno ou reembolso de pagamentos processados por Pix, boleto, cartão ou TED.

> ### Acompanhamento da reversão
>
> O evento `PAYMENT_RECEIVED_IN_CASH_UNDONE` comunica que o recebimento em dinheiro foi desfeito.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Se precisar registrar novamente um pagamento realizado fora do processamento financeiro do Asaas, utilize [Confirmar recebimento em dinheiro com dados resumidos na resposta](https://docs.asaas.com/reference/confirmar-recebimento-em-dinheiro-com-dados-resumidos-na-resposta).

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLeanGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/desfazer-confirmacao-de-recebimento-em-dinheiro-com-dados-resumidos-na-resposta)
