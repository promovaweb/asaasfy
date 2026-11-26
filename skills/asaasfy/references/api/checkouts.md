# Checkout

Os endpoints de Checkout permitem criar uma página de pagamento hospedada pelo Asaas e encerrar sua jornada antes da expiração. O Checkout pode receber pagamentos via Pix ou cartão de crédito e gerar cobranças avulsas, parceladas ou recorrentes conforme a configuração utilizada.

### Operações disponíveis

* **Criação:** crie um Checkout e disponibilize a página de pagamento para que o pagador conclua a operação.
* **Cancelamento:** encerre um Checkout existente quando a jornada de pagamento não deve mais permanecer disponível.

> ### Acompanhamento do Checkout
>
> A criação do Checkout não confirma o pagamento. Utilize os Webhooks de Checkout para acompanhar pagamentos, cancelamentos e expirações.
>
> [Consulte os eventos de Webhook para Checkout](https://docs.asaas.com/docs/eventos-para-checkout).

Para conhecer os modelos de pagamento e escolher o fluxo de implementação, consulte [Asaas Checkout](https://docs.asaas.com/docs/checkout-asaas).

## Criar novo checkout

`asaasfy checkouts create` · `POST /v3/checkouts`

Tool MCP `asaas_checkouts` com `operation: "create"`.

Cria um novo Checkout Asaas para disponibilizar uma página de pagamento hospedada pelo Asaas.

Use esta operação quando o pagador concluirá o pagamento posteriormente na página do Checkout. A criação retorna o `id` do Checkout, utilizado para disponibilizar a página ao pagador, e não confirma o pagamento.

Informe ao menos uma forma de pagamento em `billingTypes` e um tipo de cobrança em `chargeTypes`.

Quando `chargeTypes` incluir `RECURRENT`, informe `subscription`. Quando incluir `INSTALLMENT`, informe `installment`.

Para associar o Checkout a um cliente já cadastrado no Asaas, informe seu ID em `customer`. Se o cliente ainda não estiver cadastrado, mas sua aplicação já possuir seus dados, utilize `customerData`. Não envie `customer` e `customerData` na mesma requisição.

Consulte [Como informar os dados do cliente](https://docs.asaas.com/docs/como-informar-os-dados-do-cliente) para conhecer os cenários de uso de cada opção.

> ### Acompanhamento do Checkout
>
> A criação do Checkout não representa confirmação financeira.
>
> Utilize os [Eventos para Checkout](https://docs.asaas.com/docs/eventos-para-checkout) para acompanhar o resultado da jornada, principalmente `CHECKOUT_PAID`, `CHECKOUT_CANCELED` e `CHECKOUT_EXPIRED`.
>
> As URLs de `callback` controlam o redirecionamento do pagador e não devem ser utilizadas para confirmar o pagamento.

#### Conteúdos relacionados

##### Guides

* [Asaas Checkout](https://docs.asaas.com/docs/checkout-asaas)
* [Como informar os dados do cliente](https://docs.asaas.com/docs/como-informar-os-dados-do-cliente)
* [Link do checkout e redirecionamento do cliente](https://docs.asaas.com/docs/link-do-checkout-e-redirecionamento-do-cliente)

##### Biblioteca de Erros

* [Erros comuns e boas práticas](https://docs.asaas.com/docs/erros-comuns-e-boas-pr%C3%A1ticas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `billingTypes` | array | sim | Formas de pagamento | ["CREDIT_CARD","PIX"] | ["CREDIT_CARD"] |
| `chargeTypes` | array | sim | Tipos de cobrança | ["DETACHED","RECURRENT","INSTALLMENT"] | ["DETACHED"] |
| `minutesToExpire` | integer (int32) | não | Tempo em minutos para expiração do checkout | — | 10 |
| `externalReference` | string | não | Identificador do checkout no seu sistema | — | dcf4dff9-b080-425c-b234-765f2ffac0ae |
| `callback` | object | sim | Informações de redirecionamento automático após pagamento na tela do checkout | — | — |
| `callback.successUrl` | string | sim | URL de direcionamento para checkout com sucesso | — | https://example.com/asaas/checkout/success |
| `callback.cancelUrl` | string | sim | URL de direciomento para checkout cancelado | — | https://example.com/asaas/checkout/cancel |
| `callback.expiredUrl` | string | não | URL de direcionamento para checkout expirado | — | https://example.com/asaas/checkout/expired |
| `items` | array | sim | Lista de itens no checkout | — | — |
| `items.externalReference` | string | não | Identificador único do item no seu sistema | — | c640a7b1-69dc-468e-944d-0a8e3fb4b67a |
| `items.description` | string | não | Descrição do item | — | Camisetas |
| `items.imageBase64` | string | sim | Imagem do item em Base64 | — | IMAGE IN BASE64 |
| `items.name` | string | sim | Nome do item | — | Roupas |
| `items.quantity` | integer (int32) | sim | Quantidade do item | — | 2 |
| `items.value` | number | sim | Valor do item | — | 100 |
| `customerData` | object | não | Dados do cliente | — | — |
| `customerData.name` | string | não | Nome do cliente | — | John Doe |
| `customerData.cpfCnpj` | string | não | CPF ou CNPJ do cliente | — | 24971563792 |
| `customerData.email` | string | não | E-mail do cliente | — | john.doe@asaas.com.br |
| `customerData.phone` | string | não | Telefone do cliente | — | 4738010919 |
| `customerData.address` | string | não | Endereço do cliente | — | Av. Paulista |
| `customerData.addressNumber` | integer (int32) | não | Número do endereço | — | 150 |
| `customerData.complement` | string | não | Complemento do endereço (máx. 255 caracteres) | — | Sala 201 |
| `customerData.province` | string | não | Província do endereço | — | Centro |
| `customerData.postalCode` | string | não | Código postal do endereço | — | 01310-000 |
| `customerData.city` | integer (int32) | não | Código da cidade | — | 12987382 |
| `subscription` | object | não | Detalhes da assinatura, obrigatório se chargeTypes incluir `RECURRENT` | — | — |
| `subscription.cycle` | string | não | Periodicidade da cobrança | ["WEEKLY","BIWEEKLY","MONTHLY","BIMONTHLY","QUARTERLY","SEMIANNUALLY","YEARLY"] | MONTHLY |
| `subscription.endDate` | string (date) | não | Data limite para vencimento das cobranças | — | 2025-01-01 |
| `subscription.nextDueDate` | string (date) | não | Vencimento do próximo pagamento a ser gerado | — | 2025-01-01 |
| `installment` | object | não | Detalhes do parcelamento. Caso informado, será obrigatório incluir o chargeType `INSTALLMENT` | — | — |
| `installment.maxInstallmentCount` | integer (int32) | não | Número máximo de parcelas | — | 1 |
| `splits` | array | não | Configurações do split | — | — |
| `splits.walletId` | string | sim | Identificador da carteira Asaas que receberá a transferência | — | 7bafd95a-e783-4a62-9be1-23999af742c6 |
| `splits.fixedValue` | number | não | Valor fixo a ser transferido para a conta quando a cobrança for recebida | — | Comissão referente ao serviço utilizado |
| `splits.percentageValue` | number | não | Percentual sobre o valor líquido da cobrança a ser transferido quando for recebida | — | 10 |
| `splits.totalFixedValue` | number | não | (Somente parcelamentos). Valor que será feito split referente ao valor total que será parcelado. | — | 15 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CheckoutSessionResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Como informar os dados do cliente](../guias/como-informar-os-dados-do-cliente.md)
- [Eventos para Checkout](../guias/eventos-para-checkout.md)
- [Asaas Checkout](../guias/checkout-asaas.md)
- [Link do checkout e redirecionamento do cliente](../guias/link-do-checkout-e-redirecionamento-do-cliente.md)
- [Erros comuns e boas práticas](../guias/erros-comuns-e-boas-práticas.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-novo-checkout)

## Cancelar um checkout

`asaasfy checkouts cancel` · `POST /v3/checkouts/{id}/cancel`

Tool MCP `asaas_checkouts` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Cancela um Checkout pelo ID.

Use esta operação quando a jornada de pagamento precisar ser encerrada antes da expiração do Checkout.

Após o cancelamento, utilize o evento `CHECKOUT_CANCELED` para sincronizar o estado da jornada na sua aplicação.

#### Conteúdos relacionados

##### Guides

* [Asaas Checkout](https://docs.asaas.com/docs/checkout-asaas)
* [Eventos para Checkout](https://docs.asaas.com/docs/eventos-para-checkout)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do checkout no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CheckoutSessionResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Asaas Checkout](../guias/checkout-asaas.md)
- [Eventos para Checkout](../guias/eventos-para-checkout.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-um-checkout)
