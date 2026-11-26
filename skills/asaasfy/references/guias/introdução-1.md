# Introdução - Asaas Checkout

Saiba quando usar o Asaas Checkout, como criar um checkout pela API, quais parâmetros configurar, como tratar redirecionamentos, Webhooks e erros comuns.

# Implemente o Asaas Checkout

Crie um Checkout pela API, disponibilize a página de pagamento ao pagador e acompanhe o resultado por Webhook.

[Vídeo](https://www.youtube.com/watch?v=MX7H1PP7xpg)

## Antes de começar

Antes de criar o Checkout:

* defina se aceitará Pix, cartão de crédito ou ambos;
* escolha entre cobrança avulsa, parcelada ou recorrente;
* defina o tempo de expiração;
* prepare os itens que serão apresentados ao pagador;
* configure as URLs de sucesso, cancelamento e expiração;
* configure os Webhooks de Checkout.

Se precisar apenas entender qual modalidade atende à sua operação, consulte [Asaas Checkout](https://docs.asaas.com/docs/checkout-asaas).

## Como funciona

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Criar o pedido"] --> B["Criar o Checkout"]
    B --> C["Armazenar o ID"]
    C --> D["Montar o link"]
    D --> E["Redirecionar o pagador"]
    E --> F["Pagador conclui a jornada"]
    F --> G["Receber o Webhook"]
    G --> H["Atualizar o pedido"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C,D,E,F,G validacao
    class H sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

## 1. Defina o tipo de Checkout

Os campos `billingTypes` e `chargeTypes` definem o fluxo principal.

| Campo          | Valores                                |
| -------------- | -------------------------------------- |
| `billingTypes` | `PIX`, `CREDIT_CARD`                   |
| `chargeTypes`  | `DETACHED`, `INSTALLMENT`, `RECURRENT` |

Alguns fluxos exigem configurações adicionais:

* `installment` para parcelamento;
* `subscription` para recorrência;
* `splits` para Split de Pagamentos.

Consulte o guia específico antes de montar esses payloads:

* [Checkout para Pix](https://docs.asaas.com/docs/checkout-para-pix)
* [Checkout para Cartão de Crédito](https://docs.asaas.com/docs/checkout-para-cart%C3%A3o-de-cr%C3%A9dito)
* [Checkout com Assinatura](https://docs.asaas.com/docs/checkout-com-assinatura-recorrente)
* [Checkout com Split de Pagamento](https://docs.asaas.com/docs/checkout-com-split-de-pagamento)

## 2. Crie o Checkout

Envie uma requisição para:

```http
POST /v3/checkouts
```

Exemplo de uma cobrança avulsa com Pix e cartão de crédito:

```json
{
  "billingTypes": [
    "PIX",
    "CREDIT_CARD"
  ],
  "chargeTypes": [
    "DETACHED"
  ],
  "minutesToExpire": 60,
  "externalReference": "pedido-1001",
  "callback": {
    "successUrl": "https://meusite.com/sucesso",
    "cancelUrl": "https://meusite.com/cancelado",
    "expiredUrl": "https://meusite.com/expirado"
  },
  "items": [
    {
      "name": "Curso de Marketing",
      "description": "Curso completo de marketing digital",
      "quantity": 1,
      "value": 297.00
    }
  ]
}
```

`minutesToExpire` aceita valores entre **10 e 1440 minutos**.

Utilize `externalReference` para relacionar o Checkout ao pedido, carrinho ou contrato no seu sistema.

[Consulte o endpoint Criar novo checkout](https://docs.asaas.com/reference/criar-novo-checkout).

### Dados do cliente

Você pode:

* informar `customer`, caso o cliente já esteja cadastrado;
* enviar `customerData` para preencher os dados diretamente;
* não enviar nenhum deles e deixar o pagador preencher as informações no Checkout.

Não envie `customer` e `customerData` na mesma requisição.

[Consulte Como informar os dados do cliente](https://docs.asaas.com/docs/como-informar-os-dados-do-cliente).

## 3. Armazene o ID

Uma criação bem-sucedida retorna o identificador do Checkout:

```json
{
  "id": "c7b1c696-b27b-4d3d-80b9-d1c018e387f8"
}
```

Armazene esse ID junto ao pedido no seu sistema.

### Resultado esperado

Com o `id`, sua aplicação poderá montar a URL do Checkout e disponibilizá-la ao pagador.

## 4. Monte o link do Checkout

Utilize o ID retornado neste formato:

```text
https://asaas.com/checkoutSession/show?id=ID_RETORNADO
```

Exemplo:

```text
https://asaas.com/checkoutSession/show?id=c7b1c696-b27b-4d3d-80b9-d1c018e387f8
```

Redirecione o pagador para essa URL ou compartilhe o link pelo canal utilizado na sua jornada.

[Consulte Link do checkout e redirecionamento do cliente](https://docs.asaas.com/docs/link-do-checkout-e-redirecionamento-do-cliente).

## 5. Trate o retorno do pagador

O objeto `callback` define para onde o pagador será direcionado após a jornada:

| Campo        | Quando utilizar    |
| ------------ | ------------------ |
| `successUrl` | Checkout concluído |
| `cancelUrl`  | Jornada cancelada  |
| `expiredUrl` | Checkout expirado  |

> ### Atenção
>
> O redirecionamento informa o resultado da jornada do navegador, mas não deve ser utilizado como confirmação financeira.
>
> Confirme o estado do Checkout por Webhook.

## 6. Acompanhe o Checkout por Webhook

Acompanhe os eventos:

| Evento              | Significado        |
| ------------------- | ------------------ |
| `CHECKOUT_CREATED`  | Checkout criado    |
| `CHECKOUT_PAID`     | Checkout pago      |
| `CHECKOUT_CANCELED` | Checkout cancelado |
| `CHECKOUT_EXPIRED`  | Checkout expirado  |

[Consulte os Eventos para Checkout](https://docs.asaas.com/docs/eventos-para-checkout).

> ### Recomendado
>
> Utilize Webhooks como mecanismo principal de sincronização e evite polling para verificar mudanças de status.
>
> Os eventos utilizam entrega **at least once**. Processe cada evento de forma idempotente utilizando seu `id`.

## Erros comuns

Se o Checkout não for criado, verifique:

* se `billingTypes` e `chargeTypes` foram informados;
* se `minutesToExpire` está entre 10 e 1440;
* se `callback` e `items` foram preenchidos corretamente;
* se `subscription` foi enviado para `RECURRENT`;
* se `installment` foi enviado quando o Checkout utilizar `INSTALLMENT`;
* se a API key pertence ao ambiente utilizado.

Para outros cenários, consulte [Erros comuns e boas práticas](https://docs.asaas.com/docs/erros-comuns-e-boas-pr%C3%A1ticas).

## Próximos passos

* [Configure o link e o redirecionamento](https://docs.asaas.com/docs/link-do-checkout-e-redirecionamento-do-cliente)
* [Acompanhe os Eventos para Checkout](https://docs.asaas.com/docs/eventos-para-checkout)
* [Informe os dados do cliente](https://docs.asaas.com/docs/como-informar-os-dados-do-cliente)
* [Consulte erros comuns do Checkout](https://docs.asaas.com/docs/erros-comuns-e-boas-pr%C3%A1ticas)
* [Consulte o FAQ do Asaas Checkout](https://docs.asaas.com/docs/faq-do-asaas-checkout)

[Documentação oficial](https://docs.asaas.com/docs/introdução-1)
