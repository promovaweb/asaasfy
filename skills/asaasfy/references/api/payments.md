# Cobranças

Os endpoints de Cobranças permitem criar, consultar e gerenciar cobranças vinculadas a clientes, além de executar ações sobre cobranças existentes e recuperar informações necessárias para disponibilizar o pagamento.

### Operações disponíveis

* **Criação e cartão:** crie cobranças, processe pagamentos com cartão no momento da criação ou posteriormente e capture cobranças com pré-autorização.
* **Consulta e dados de pagamento:** liste ou recupere cobranças, consulte status e informações de pagamento ou visualização e obtenha a linha digitável do boleto ou o QR Code Pix.
* **Gerenciamento e ações:** atualize, remova ou restaure cobranças e registre ou desfaça recebimentos confirmados em dinheiro.
* **Simulação e limites:** simule condições de venda e consulte os limites aplicáveis à criação de cobranças.
* **Dados resumidos:** utilize as operações com resposta resumida quando não precisar receber o objeto completo da cobrança.

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado das cobranças, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem, recuperação ou status.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para entender a jornada completa de criação e acompanhamento, consulte [Introdução - Cobranças](https://docs.asaas.com/docs/guia-de-cobrancas)

## Criar nova cobrança

`asaasfy payments create` · `POST /v3/payments`

Tool MCP `asaas_payments` com `operation: "create"`.

Cria uma nova cobrança vinculada a um cliente na conta Asaas.

Use esta operação para cobranças avulsas ou parceladas por boleto, Pix ou cartão de crédito. Quando `billingType` for `UNDEFINED`, o pagador poderá escolher entre as formas de pagamento habilitadas na conta ao acessar a Fatura.

Para cobranças avulsas, informe `value`. Para cobranças parceladas, utilize `installmentCount` com apenas um entre `installmentValue` e `totalValue`. Ao utilizar `totalValue`, o Asaas calcula o valor das parcelas e aplica eventual diferença de arredondamento à última parcela. Nesse cenário, a resposta representa a primeira cobrança gerada e inclui o ID do parcelamento.

Se a conta possui configurações globais de multa e juros e elas devem ser mantidas, não envie `interest` e `fine`. O envio desses objetos com valores nulos ou vazios pode sobrescrever a configuração para a cobrança criada.

Para cobranças por boleto, `daysAfterDueDateToRegistrationCancellation` define por quantos dias após o vencimento o registro continuará disponível para pagamento. O valor `0` cancela o registro quando a cobrança passa para `OVERDUE`; quando o campo é omitido, aplica-se a configuração padrão da conta. Essa definição não pode ser alterada após a criação da cobrança.

Ao criar cobranças recorrentes de Pix Automático no modo `MANUAL`, informe `pixAutomaticAuthorizationId` de uma autorização `ACTIVE`. A instrução de pagamento deve ser criada entre 2 e 10 dias úteis antes do vencimento. Sem esse campo, a cobrança `PIX` é criada como Pix convencional.

> ### Acompanhamento do pagamento
>
> A criação da cobrança não representa a confirmação do pagamento. Acompanhe as mudanças de status pelos Webhooks de cobranças.
>
> Em cobranças Pix de contas de pessoa física, `CONFIRMED` pode ser temporário durante bloqueio cautelar, por até 72 horas. Após a análise, a cobrança pode seguir para `RECEIVED` ou `REFUNDED`.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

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
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Cobranças](../guias/guia-de-cobrancas.md)
- [Criar uma cobrança parcelada](../guias/criar-uma-cobranca-parcelada.md)
- [Implementação](../guias/pix-automatico-implementacao.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-nova-cobranca)

## Listar cobranças

`asaasfy payments list` · `GET /v3/payments`

Tool MCP `asaas_payments` com `operation: "list"`.

Lista as cobranças cadastradas na conta conforme os filtros informados.

Use esta operação para localizar cobranças existentes, realizar consultas e conciliações ou recuperar conjuntos de cobranças vinculados a clientes, assinaturas, parcelamentos e outros recursos.

A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao).

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de status das cobranças, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação ou conciliação.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Introdução - Cobranças](https://docs.asaas.com/docs/guia-de-cobrancas)
* [Como o Asaas trata receitas na conta?](https://docs.asaas.com/docs/como-o-asaas-trata-receitas-na-conta)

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
| 200 | Ok | PaymentListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Cobranças](../guias/guia-de-cobrancas.md)
- [Como o Asaas trata receitas na conta?](../guias/como-o-asaas-trata-receitas-na-conta.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-cobrancas)

## Criar cobrança com cartão de crédito

`asaasfy payments create-with-credit-card` · `POST /v3/payments/`

Tool MCP `asaas_payments` com `operation: "create-with-credit-card"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cria uma cobrança com forma de pagamento em cartão de crédito.

Use esta operação para criar a cobrança e direcionar o pagador à `invoiceUrl` ou para processar o cartão diretamente pela API. No processamento direto, informe os dados do cartão e do titular ou um `creditCardToken` válido para o cliente.

Quando o cartão é processado durante a criação, a tentativa ocorre imediatamente, independentemente de `dueDate`. Se a transação não for autorizada, a cobrança não é persistida e a API retorna `HTTP 400`.

O `creditCardToken` substitui `creditCard` e `creditCardHolderInfo` e só pode ser utilizado em cobranças do cliente para o qual foi gerado. Em Produção, a tokenização depende de habilitação para a conta.

Configure timeout mínimo de 60 segundos para esta requisição quando houver processamento do cartão, reduzindo o risco de tentativas duplicadas em caso de demora na resposta.

Para cobranças parceladas, são permitidas até 21 parcelas para Visa e Mastercard e até 12 parcelas para as demais bandeiras.

Quando `authorizeOnly` for `true`, o valor é apenas reservado no limite do cartão e a cobrança fica com status `AUTHORIZED`. A captura deve ser realizada posteriormente pelo endpoint de [captura da pré-autorização](https://docs.asaas.com/reference/capturar-cobranca-com-pre-autorizacao). O prazo padrão da reserva é de 3 dias e, para contas elegíveis, pode ser configurado para até 25 dias; após o prazo, a reserva é revertida automaticamente.

> ### Processamento direto do cartão
>
> Se sua aplicação captura dados do cartão, utilize HTTPS. Sem SSL, a conta pode ser bloqueada para transações com cartão de crédito.
>
> Informe em `remoteIp` o IP do dispositivo do pagador, e não o IP do servidor da integração.

> ### Acompanhamento do pagamento
>
> A criação da cobrança não representa a disponibilização definitiva do valor. Acompanhe o processamento pelos Webhooks de cobranças, incluindo cenários de análise de risco, confirmação, recebimento ou recusa de captura.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Cobranças via cartão de crédito](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito)
* [Testando pagamento com cartão de crédito](https://docs.asaas.com/docs/testando-pagamento-com-cart%C3%A3o-de-cr%C3%A9dito)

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
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Cobranças via cartão de crédito](../guias/cobrancas-via-cartao-de-credito.md)
- [Testando pagamento com cartão de crédito](../guias/testando-pagamento-com-cartão-de-crédito.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-cobranca-com-cartao-de-credito)

## Capturar cobrança com Pré-Autorização

`asaasfy payments capture-authorized` · `POST /v3/payments/{id}/captureAuthorizedPayment`

Tool MCP `asaas_payments` com `operation: "capture-authorized"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Captura o valor de uma cobrança de cartão de crédito criada com pré-autorização.

Use esta operação para concluir uma cobrança cujo valor foi previamente reservado no cartão e deve ser efetivamente capturado em um segundo momento.

A cobrança deve estar com status `AUTHORIZED` e a reserva ainda deve estar dentro do prazo de validade. A operação requer a permissão `PAYMENT:WRITE`.

> ### Acompanhamento da cobrança
>
> Acompanhe o processamento e as mudanças posteriores pelos Webhooks de cobranças. Entre os eventos relacionados ao fluxo de cartão estão `PAYMENT_CONFIRMED`, `PAYMENT_RECEIVED` e `PAYMENT_CREDIT_CARD_CAPTURE_REFUSED`.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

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
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Cobranças via cartão de crédito](../guias/cobrancas-via-cartao-de-credito.md)

[Documentação oficial](https://docs.asaas.com/reference/capturar-cobranca-com-pre-autorizacao)

## Pagar uma cobrança com cartão de crédito

`asaasfy payments pay-with-credit-card` · `POST /v3/payments/{id}/payWithCreditCard`

Tool MCP `asaas_payments` com `operation: "pay-with-credit-card"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Paga com cartão de crédito uma cobrança já existente pelo ID.

Use esta operação quando o pagamento utilizar o contrato específico `creditCard` e `creditCardHolderInfo` ou `creditCardToken`. Para pagamentos pelo contrato que permite selecionar `CREDIT` ou `VOUCHER` em `cardType`, utilize [Pagar uma cobrança com cartão](https://docs.asaas.com/reference/pagar-uma-cobranca-com-cartao).

A cobrança deve estar em estado compatível com pagamento. Tentativas para cobranças já pagas, removidas ou em estado incompatível podem ser recusadas pela API.

O pagamento é processado no momento da chamada, mesmo que a cobrança tenha vencimento futuro. Esta operação não cria uma nova cobrança nem agenda o pagamento para uma data posterior.

O `creditCardToken`, quando utilizado, deve pertencer ao mesmo cliente vinculado à cobrança.

> ### Retentativas
>
> Não trate esta operação como idempotente.
>
> Em caso de timeout ou resposta inconclusiva, consulte o estado atual da cobrança antes de repetir a tentativa de pagamento.

Em caso de sucesso, a resposta representa o estado conhecido da cobrança após a tentativa de pagamento. Acompanhe alterações posteriores pelos [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Cobranças via cartão de crédito](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito)
* [PCI-DSS](https://docs.asaas.com/docs/pci-dss-1)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

##### Biblioteca de Erros

* [Sistema dependente apenas da resposta síncrona](https://docs.asaas.com/docs/sistema-dependente-apenas-da-resposta-s%C3%ADncrona)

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
| `creditCardToken` | string | não | Token do cartão de crédito para uso da funcionalidade de tokenização de cartão de crédito. Caso informado, os campos acima não são obrigatórios. | — | — |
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
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Cobranças via cartão de crédito](../guias/cobrancas-via-cartao-de-credito.md)
- [PCI-DSS](../guias/pci-dss-1.md)
- [Sistema dependente apenas da resposta síncrona](../guias/sistema-dependente-apenas-da-resposta-síncrona.md)

[Documentação oficial](https://docs.asaas.com/reference/pagar-uma-cobranca-com-cartao-de-credito)

## Pagar uma cobrança com cartão

`asaasfy payments pay-with-card` · `POST /v3/payments/{id}/payWithCard`

Tool MCP `asaas_payments` com `operation: "pay-with-card"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Paga uma cobrança já existente com cartão do tipo `CREDIT` ou `VOUCHER`.

Use esta operação quando o tipo do cartão for definido em `cardType` e o pagamento utilizar o contrato `card` ou `cardToken`. Para integrações que utilizam `creditCard`, `creditCardHolderInfo` ou `creditCardToken`, utilize [Pagar uma cobrança com cartão de crédito](https://docs.asaas.com/reference/pagar-uma-cobranca-com-cartao-de-credito).

O cartão deve ser identificado por `card` ou `cardToken`, conforme a forma utilizada para realizar o pagamento.

Para acompanhar o processamento e mudanças posteriores no estado da cobrança, utilize os [Webhooks de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [PCI-DSS](https://docs.asaas.com/docs/pci-dss-1)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

##### References

* [Pagar uma cobrança com cartão de crédito](https://docs.asaas.com/reference/pagar-uma-cobranca-com-cartao-de-credito)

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
| `cardType` | string | sim | Tipo do cartão utilizado | ["CREDIT","VOUCHER"] | CREDIT |
| `card` | object | não | Informações do cartão. Obrigatório caso o cardToken não seja informado | — | — |
| `card.holderName` | string | sim | Nome impresso no cartão. Obrigatório quando os dados do cartão (card) forem informados | — | John Doe |
| `card.number` | string | sim | Número do cartão. Obrigatório quando os dados do cartão (card) forem informados | — | 1234567890123456 |
| `card.expiryMonth` | string | sim | Mês de expiração com 2 dígitos. Obrigatório quando os dados do cartão (card) forem informados | — | 11 |
| `card.expiryYear` | string | sim | Ano de expiração com 4 dígitos. Obrigatório quando os dados do cartão (card) forem informados | — | 2026 |
| `card.ccv` | string | sim | Código de segurança. Obrigatório quando os dados do cartão (card) forem informados | — | 123 |
| `card.holder` | object | não | Informações do titular do cartão. Obrigatório quando os dados do cartão (card) forem informados | — | — |
| `card.holder.name` | string | sim | Nome do titular do cartão. Obrigatório quando as informações do titular (holder) forem informadas | — | John Doe |
| `card.holder.email` | string | sim | Email do titular do cartão. Obrigatório quando as informações do titular (holder) forem informadas | — | john@example.com |
| `card.holder.cpfCnpj` | string | sim | CPF ou CNPJ do titular do cartão. Obrigatório quando as informações do titular (holder) forem informadas | — | 24971563792 |
| `card.holder.postalCode` | string | sim | CEP do titular do cartão. Obrigatório quando as informações do titular (holder) forem informadas | — | 01310100 |
| `card.holder.address` | string | não | Logradouro do titular do cartão. Obrigatório quando o CEP (postalCode) for informado | — | Av. Paulista |
| `card.holder.addressNumber` | string | não | Número do endereço do titular do cartão. Obrigatório quando o CEP (postalCode) for informado | — | 150 |
| `card.holder.complement` | string | não | Complemento do endereço do titular do cartão | — | Apto 201 |
| `card.holder.province` | string | não | Bairro do titular do cartão. Obrigatório quando o CEP (postalCode) for informado | — | Bela Vista |
| `card.holder.city` | string | não | Cidade do titular do cartão. Obrigatória quando o CEP (postalCode) for informado | — | São Paulo |
| `card.holder.uf` | string | não | Estado (UF) do titular do cartão. Obrigatório quando o CEP (postalCode) for informado | — | SP |
| `card.holder.country` | string | não | País do titular do cartão | — | Brasil |
| `card.holder.phone` | string | não | Telefone com DDD do titular do cartão. Obrigatório quando as informações do titular (holder) forem informadas, caso o mobilePhone não seja informado | — | 4738010919 |
| `card.holder.mobilePhone` | string | não | Celular do titular do cartão. Obrigatório quando as informações do titular (holder) forem informadas, caso o phone não seja informado | — | 47998781877 |
| `cardToken` | string | não | Token do cartão para uso da funcionalidade de tokenização. Obrigatório caso o card não seja informado | — | a75a1d98-c52d-4a6b-a413-71e00b193c99 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [PCI-DSS](../guias/pci-dss-1.md)

[Documentação oficial](https://docs.asaas.com/reference/pagar-uma-cobranca-com-cartao)

## Recuperar informações de pagamento de uma cobrança

`asaasfy payments billing-info-get` · `GET /v3/payments/{id}/billingInfo`

Tool MCP `asaas_payments` com `operation: "billing-info-get"`.

Recupera as informações de pagamento de uma cobrança pelo ID.

Use esta operação para consultar dados específicos do pagamento associados à cobrança, incluindo informações relacionadas a Pix, cartão de crédito ou boleto.

A resposta representa as informações de pagamento disponíveis para a cobrança no momento da consulta.

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de status e eventos posteriores da cobrança, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para recuperar pontualmente as informações de pagamento da cobrança.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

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
| 200 | Ok | PaymentBillingInfoResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-informacoes-de-pagamento-de-uma-cobranca)

## Informações sobre visualização da cobrança

`asaasfy payments viewing-info-get` · `GET /v3/payments/{id}/viewingInfo`

Tool MCP `asaas_payments` com `operation: "viewing-info-get"`.

Recupera as informações de visualização da Fatura e do boleto de uma cobrança pelo ID.

Use esta operação para consultas pontuais ou auditoria de acesso à cobrança, como verificar quando a Fatura ou o boleto foram visualizados pelo pagador.

> ### Acompanhamento de visualizações
>
> Para acompanhar novas visualizações sem consultar este endpoint repetidamente, utilize os eventos `PAYMENT_CHECKOUT_VIEWED`, para a Fatura, e `PAYMENT_BANK_SLIP_VIEWED`, para o boleto.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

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
| 200 | Ok | PaymentViewingInfoResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/informacoes-sobre-visualizacao-da-cobranca)

## Recuperar uma única cobrança

`asaasfy payments get` · `GET /v3/payments/{id}`

Tool MCP `asaas_payments` com `operation: "get"`.

Recupera os dados completos de uma cobrança pelo ID.

Use esta operação para consultas pontuais quando sua integração precisar do estado atual, dos atributos cadastrados e das demais informações da cobrança.

Se precisar apenas do status, utilize [Recuperar status de uma cobrança](https://docs.asaas.com/reference/recuperar-status-de-uma-cobranca). Para uma resposta com payload reduzido, utilize [Recuperar uma única cobrança com dados resumidos](https://docs.asaas.com/reference/recuperar-uma-unica-cobranca-com-dados-resumidos).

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
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Cobranças](../guias/guia-de-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-cobranca)

## Atualizar cobrança existente

`asaasfy payments update` · `PUT /v3/payments/{id}`

Tool MCP `asaas_payments` com `operation: "update"`.

Atualiza os dados de uma cobrança existente pelo ID.

Em geral, a atualização é permitida enquanto a cobrança está aguardando pagamento ou vencida. O cliente vinculado à cobrança não pode ser alterado após a criação.

A atualização de `split` possui exceções após a confirmação da cobrança. Para cobranças de cartão de crédito ou débito com status `CONFIRMED`, o `split` pode ser alterado quando não houver antecipação e a alteração ocorrer até 1 dia útil antes da data prevista de pagamento.

Durante um bloqueio por divergência de Split, a alteração também pode ser permitida para cobranças `CONFIRMED` ou `RECEIVED`, inclusive quando houver antecipação. Nesse cenário, somente o `split` pode ser alterado.

> ### Alterações de valor ou vencimento
>
> Alterações no valor ou na data de vencimento geram o evento `PAYMENT_UPDATED` e podem acionar a notificação de cobrança atualizada, conforme a configuração de notificações do cliente.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Split em cobranças antecipadas](https://docs.asaas.com/docs/split-em-cobrancas-antecipadas)
* [Split em cobranças avulsas](https://docs.asaas.com/docs/split-em-cobrancas-avulsas)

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
| `billingType` | string | sim | Forma de pagamento | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | BOLETO |
| `value` | number | sim | Valor da cobrança | — | 129.9 |
| `dueDate` | string (date) | sim | Data de vencimento da cobrança | — | 2017-06-10 |
| `description` | string | não | Descrição da cobrança (máx. 500 caracteres) | — | Pedido 056984 |
| `daysAfterDueDateToRegistrationCancellation` | integer (int32) | não | Dias após o vencimento para cancelamento do registro (somente para boleto bancário) | — | 1 |
| `externalReference` | string | não | Campo livre para busca | — | 056984 |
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

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Split em cobranças antecipadas](../guias/split-em-cobrancas-antecipadas.md)
- [Split em cobranças avulsas](../guias/split-em-cobrancas-avulsas.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-cobranca-existente)

## Excluir cobrança

`asaasfy payments delete` · `DELETE /v3/payments/{id}`

Tool MCP `asaas_payments` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove uma cobrança existente pelo ID.

Use esta operação quando a cobrança não deve mais permanecer ativa ou disponível para pagamento. A remoção não representa estorno, reembolso ou devolução de valores já pagos; quando houver valor a devolver ao pagador, utilize o fluxo de estorno correspondente.

Se a cobrança tiver sido gerada por uma assinatura ou parcelamento, a remoção individual não deve ser interpretada como encerramento do recurso de origem. Utilize as operações específicas da assinatura ou do parcelamento quando a intenção for interromper a recorrência ou cancelar as demais cobranças.

Uma cobrança removida pode ser [restaurada](https://docs.asaas.com/reference/restaurar-cobranca-removida) com o mesmo ID original, desde que esteja em um estado compatível com restauração.

O evento `PAYMENT_DELETED` comunica a remoção da cobrança e pode ser utilizado para manter sua integração sincronizada.

#### Conteúdos relacionados

##### Guides

* [Estornos](https://docs.asaas.com/docs/estornos)
* [O que pode ser testado?](https://docs.asaas.com/docs/o-que-pode-ser-testado)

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
- [O que pode ser testado?](../guias/o-que-pode-ser-testado.md)

[Documentação oficial](https://docs.asaas.com/reference/excluir-cobranca)

## Restaurar cobrança removida

`asaasfy payments restore` · `POST /v3/payments/{id}/restore`

Tool MCP `asaas_payments` com `operation: "restore"`.

Restaura uma cobrança previamente removida pelo ID.

Use esta operação para reativar uma cobrança removida que ainda precisa voltar ao fluxo operacional. A restauração utiliza o ID original da cobrança e não cria um novo registro.

Somente cobranças previamente removidas e em estado compatível podem ser restauradas. Após a restauração, a cobrança volta a ficar disponível para consulta e para as operações compatíveis com seu estado atual.

> ### Retentativas
>
> Após uma restauração bem-sucedida, não repita automaticamente esta operação. Como a cobrança deixa de estar removida, uma nova tentativa pode ser recusada.
>
> Consulte o estado atual da cobrança antes de tentar restaurá-la novamente.

> ### Acompanhamento da restauração
>
> O evento `PAYMENT_RESTORED` comunica a restauração da cobrança e pode ser utilizado para manter sua integração sincronizada.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [O que pode ser testado?](https://docs.asaas.com/docs/o-que-pode-ser-testado)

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
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [O que pode ser testado?](../guias/o-que-pode-ser-testado.md)

[Documentação oficial](https://docs.asaas.com/reference/restaurar-cobranca-removida)

## Recuperar status de uma cobrança

`asaasfy payments status-get` · `GET /v3/payments/{id}/status`

Tool MCP `asaas_payments` com `operation: "status-get"`.

Recupera o status atual de uma cobrança pelo ID.

Use esta operação para consultas pontuais quando sua integração precisar apenas do estado da cobrança, sem recuperar o objeto completo.

> ### Acompanhamento de mudanças
>
> Para acompanhar mudanças de estado, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para verificações pontuais ou recuperação do status atual.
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
| 200 | Ok | PaymentStatusResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Introdução - Cobranças](../guias/guia-de-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-status-de-uma-cobranca)

## Obter linha digitável do boleto

`asaasfy payments identification-field-get` · `GET /v3/payments/{id}/identificationField`

Tool MCP `asaas_payments` com `operation: "identification-field-get"`.

Recupera a linha digitável e os dados de identificação do boleto de uma cobrança pelo ID.

Use esta operação para cobranças com `billingType` igual a `BOLETO` ou `UNDEFINED`, quando o boleto estiver disponível como forma de pagamento.

Se o valor ou a data de vencimento da cobrança for alterado, recupere novamente a linha digitável antes de apresentá-la ao pagador.

> ### Atualizações da cobrança
>
> Alterações no valor ou vencimento geram o evento `PAYMENT_UPDATED`. Ao receber esse evento para uma cobrança por boleto, recupere novamente a linha digitável caso sua integração a exiba ou armazene.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

#### Conteúdos relacionados

##### Guides

* [Cobranças via boleto](https://docs.asaas.com/docs/cobrancas-via-boleto)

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
| 200 | Ok | PaymentIdentificationFieldResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)
- [Cobranças via boleto](../guias/cobrancas-via-boleto.md)

[Documentação oficial](https://docs.asaas.com/reference/obter-linha-digitavel-do-boleto)

## Obter QR Code para pagamentos via Pix

`asaasfy payments pix-qr-code-get` · `GET /v3/payments/{id}/pixQrCode`

Tool MCP `asaas_payments` com `operation: "pix-qr-code-get"`.

Recupera o QR Code Pix de uma cobrança pelo ID.

Use esta operação para obter a imagem do QR Code em Base64, o Pix Copia e Cola e a data de expiração associados à cobrança. O QR Code é dinâmico, possui vencimento e pode ser pago uma única vez.

A operação é compatível com cobranças `PIX`, `BOLETO` e `UNDEFINED` quando o Pix estiver disponível como forma de pagamento.

No fluxo regular com chave Pix cadastrada, o QR Code expira 12 meses após a data de vencimento da cobrança.

> ### Cobranças sem chave Pix
>
> Atualmente, ainda é possível obter um QR Code Pix dinâmico sem uma chave Pix cadastrada no Asaas. Nesse cenário, o QR Code é vinculado a uma instituição parceira e pode ser pago até `23:59` do mesmo dia.
>
> Se a cobrança for atualizada, obtenha um novo QR Code.
>
> Esse comportamento é transitório e será descontinuado futuramente. Para o fluxo regular, mantenha uma chave Pix cadastrada na conta.

#### Conteúdos relacionados

##### Guides

* [Cobranças via Pix / QR Code dinâmico](https://docs.asaas.com/docs/cobrancas-via-pix)
* [Cobranças via boleto](https://docs.asaas.com/docs/cobrancas-via-boleto)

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
| 200 | Ok | PaymentPixQrCodeResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Cobranças via Pix / QR Code dinâmico](../guias/cobrancas-via-pix.md)
- [Cobranças via boleto](../guias/cobrancas-via-boleto.md)

[Documentação oficial](https://docs.asaas.com/reference/obter-qr-code-para-pagamentos-via-pix)

## Confirmar recebimento em dinheiro

`asaasfy payments receive-in-cash` · `POST /v3/payments/{id}/receiveInCash`

Tool MCP `asaas_payments` com `operation: "receive-in-cash"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Marca uma cobrança como recebida em dinheiro quando o pagamento ocorreu fora do processamento financeiro do Asaas.

Use esta operação para registrar manualmente o recebimento e refletir a baixa da cobrança no Asaas. A confirmação não credita saldo nem gera movimentação financeira real na conta.

Após a confirmação, a cobrança passa a utilizar `billingType: RECEIVED_IN_CASH` e o fluxo gera o evento `PAYMENT_RECEIVED`. Nesse cenário, o evento representa a baixa manual da cobrança e não a disponibilização de saldo na conta Asaas.

[Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

> ### Negativação em andamento
>
> Se a cobrança possuir negativação em andamento, a confirmação do recebimento em dinheiro poderá gerar cobrança da taxa de ativação do serviço.
>
> O valor pode ser consultado no campo `receivedInCashFeeValue` do objeto de negativação.

Se a confirmação tiver sido realizada por engano, utilize [Desfazer confirmação de recebimento em dinheiro](https://docs.asaas.com/reference/desfazer-confirmacao-de-recebimento-em-dinheiro).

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
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/confirmar-recebimento-em-dinheiro)

## Desfazer confirmação de recebimento em dinheiro

`asaasfy payments undo-received-in-cash` · `POST /v3/payments/{id}/undoReceivedInCash`

Tool MCP `asaas_payments` com `operation: "undo-received-in-cash"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Desfaz a confirmação manual de recebimento em dinheiro de uma cobrança pelo ID.

Use esta operação somente quando a cobrança tiver sido marcada anteriormente como recebida em dinheiro e essa baixa manual precisar ser revertida.

A reversão remove o efeito da confirmação manual. O estado resultante da cobrança depende da situação aplicável no momento da operação.

Esta operação não movimenta dinheiro e não realiza estorno ou reembolso de pagamentos processados por Pix, boleto, cartão ou TED.

> ### Acompanhamento da reversão
>
> O evento `PAYMENT_RECEIVED_IN_CASH_UNDONE` comunica que o recebimento em dinheiro foi desfeito.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Se precisar registrar novamente um pagamento realizado fora do processamento financeiro do Asaas, utilize [Confirmar recebimento em dinheiro](https://docs.asaas.com/reference/confirmar-recebimento-em-dinheiro).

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
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/desfazer-confirmacao-de-recebimento-em-dinheiro)

## Simulador de vendas

`asaasfy payments simulate` · `POST /v3/payments/simulate`

Tool MCP `asaas_payments` com `operation: "simulate"`.

Simula condições de venda com base no valor, na quantidade de parcelas e nas formas de pagamento informadas.

Use esta operação para obter previamente as condições calculadas pelo Asaas antes de criar a cobrança, como em checkouts ou interfaces que apresentam opções de parcelamento ao pagador.

A resposta representa apenas o resultado da simulação para os parâmetros enviados e não substitui a criação da cobrança.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `value` | number | sim | Valor total do parcelamento ou da cobrança | — | 100 |
| `installmentCount` | integer (int32) | não | Quantidade de parcelas | — | 2 |
| `billingTypes` | array | sim | Forma de pagamento | — | ["CREDIT_CARD","BOLETO","PIX"] |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentSimulateResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

[Documentação oficial](https://docs.asaas.com/reference/simulador-de-vendas)

## Recuperando limites de cobranças

`asaasfy payments limits-get` · `GET /v3/payments/limits`

Tool MCP `asaas_payments` com `operation: "limits-get"`.

Recupera os limites aplicáveis à criação de cobranças na conta.

Use esta operação para consultar as restrições vigentes antes da emissão ou para exibir esses limites em interfaces administrativas.

Este endpoint consulta limites de cobrança. Para limites de requisições, cota e concorrência da API, consulte [Limites da API](https://docs.asaas.com/reference/rate-e-quota-limit).

#### Conteúdos relacionados

##### Guides

* [Como configurar sua conta no Sandbox](https://docs.asaas.com/docs/como-configurar-sua-conta-no-sandbox)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLimitsResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Como configurar sua conta no Sandbox](../guias/como-configurar-sua-conta-no-sandbox.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperando-limites-de-cobrancas-1)
