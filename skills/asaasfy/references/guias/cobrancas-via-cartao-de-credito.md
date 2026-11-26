# Cobranças via cartão de crédito

Segurança e praticidade nas cobranças online.

Crie cobranças com cartão pela Fatura do Asaas ou envie os dados do pagamento diretamente pela API.

> ### **Importante**
>
> Ao concluir este guia, você terá criado uma cobrança, processado o cartão e configurado o acompanhamento do pagamento por Webhooks.

[Vídeo](https://www.youtube.com/watch?v=PmKjDXgTLa4)

## Quando utilizar

Utilize cobranças via cartão para:

* direcionar o cliente à Fatura do Asaas;
* processar o cartão no checkout da sua aplicação;
* reutilizar um cartão tokenizado;
* criar pagamentos parcelados.

Para cobranças recorrentes, consulte [Assinaturas](https://docs.asaas.com/docs/assinaturas).

## Antes de começar

Você precisa:

1. cadastrar ou localizar o cliente;
2. armazenar o ID retornado pela API;
3. escolher entre a Fatura do Asaas e o checkout próprio;
4. configurar os Webhooks de cobranças.

Caso sua aplicação capture os dados do cartão, ela deve utilizar HTTPS.

## Como funciona

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Cadastrar ou localizar o cliente"] --> B{"Onde o pagador informará o cartão?"}

    B --> BFatura(("Fatura"))
    B --> BAPI(("API"))

    BFatura --> C["Criar a cobrança sem os dados do cartão"]
    C --> D["Redirecionar para invoiceUrl"]

    BAPI --> E["Enviar os dados do cartão e do titular"]
    E --> F["Processar o pagamento imediatamente"]

    D --> G["Acompanhar o status por Webhooks"]
    F --> G
    G --> H["Conciliar o pagamento"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef decisao fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    classDef respostaFatura fill:#8B5CF6,stroke:#6D28D9,color:#FFFFFF,stroke-width:3px
    classDef respostaAPI fill:#22C55E,stroke:#15803D,color:#FFFFFF,stroke-width:3px

    class A inicio
    class B decisao
    class C,D,E,F,G validacao
    class H sucesso

    class BFatura respostaFatura
    class BAPI respostaAPI

    linkStyle default stroke:#94A3B8,stroke-width:2px
    linkStyle 1 stroke:#8B5CF6,stroke-width:4px
    linkStyle 2 stroke:#22C55E,stroke-width:4px
```

## 1. Escolha como o cartão será informado

### Utilize a Fatura do Asaas

Crie a cobrança sem enviar os dados do cartão:

```http
POST /v3/payments
```

```json
{
  "customer": "cus_000005219613",
  "billingType": "CREDIT_CARD",
  "value": 109.90,
  "dueDate": "2027-01-15",
  "externalReference": "PEDIDO-123"
}
```

A API retornará o campo `invoiceUrl`. Direcione o cliente para essa URL para que ele informe os dados do cartão na interface do Asaas.

[Consulte o endpoint: Criar cobrança com cartão de crédito](https://docs.asaas.com/reference/criar-cobranca-com-cartao-de-credito).

### Cartão de débito

Os dados de cartão de débito não podem ser enviados diretamente pela API.

Para disponibilizar essa opção, direcione o cliente para a `invoiceUrl` utilizando `billingType` como `CREDIT_CARD` ou `UNDEFINED`.

## 2. Processe o cartão pela API

Para processar o pagamento no checkout da sua aplicação, envie os objetos `creditCard` e `creditCardHolderInfo` na criação da cobrança.

```http
POST /v3/payments
```

```json
{
  "customer": "cus_000005219613",
  "billingType": "CREDIT_CARD",
  "value": 100.00,
  "dueDate": "2027-01-15",
  "externalReference": "PEDIDO-123",
  "creditCard": {
    "holderName": "Marcelo Almeida",
    "number": "4444444444444444",
    "expiryMonth": "12",
    "expiryYear": "2028",
    "ccv": "123"
  },
  "creditCardHolderInfo": {
    "name": "Marcelo Almeida",
    "email": "marcelo.almeida@example.com",
    "cpfCnpj": "24971563792",
    "postalCode": "89223005",
    "addressNumber": "277",
    "phone": "4738010919",
    "mobilePhone": "47998781877"
  },
  "remoteIp": "203.0.113.10"
}
```

Informe em `remoteIp` o IP do dispositivo do pagador, não o IP do servidor da sua aplicação.

### Resultado esperado

Quando a transação for autorizada:

* a cobrança será criada;
* a API retornará `HTTP 200`;
* o pagamento será processado no momento da requisição.

Quando a transação for recusada:

* a cobrança não será persistida;
* a API retornará `HTTP 400`.

> ### **Atenção**
>
> O campo `dueDate` não agenda a captura do cartão.
>
> Quando os dados do cartão são enviados na criação, o processamento ocorre imediatamente.

Para testar no Sandbox, consulte [Teste pagamentos com cartão de crédito](https://docs.asaas.com/docs/testando-pagamento-com-cart%C3%A3o-de-cr%C3%A9dito).

## 3. Reutilize o cartão com tokenização

Após uma transação aprovada, a resposta pode retornar o campo `creditCardToken`.

Nas próximas cobranças do mesmo cliente, envie o token no lugar dos objetos `creditCard` e `creditCardHolderInfo`:

```json
{
  "customer": "cus_000005219613",
  "billingType": "CREDIT_CARD",
  "value": 100.00,
  "dueDate": "2027-01-15",
  "creditCardToken": "76496073-536f-4835-80db-c45d00f33695",
  "remoteIp": "203.0.113.10"
}
```

Também é possível gerar um token diretamente pelo endpoint:

```http
POST /v3/creditCard/tokenizeCreditCard
```

[Consulte o endpoint: Tokenização de cartão de crédito](https://docs.asaas.com/reference/tokenizacao-de-cartao-de-credito).

> ### **Atenção**
>
> A tokenização está disponível para testes no Sandbox. Em produção, o recurso depende de habilitação na sua conta. Para solicitar a liberação, entre em contato com o atendimento do Asaas. A habilitação está sujeita à análise das informações cadastrais e da operação.
>
> O token pertence ao cliente para o qual foi criado e não pode ser utilizado em cobranças de outro cliente.

## 4. Crie um parcelamento

Para cobranças parceladas, informe `installmentCount` com `installmentValue` ou `totalValue`.

Exemplo:

```json
{
  "customer": "cus_000005219613",
  "billingType": "CREDIT_CARD",
  "dueDate": "2027-01-15",
  "installmentCount": 10,
  "installmentValue": 200.00,
  "creditCardToken": "76496073-536f-4835-80db-c45d00f33695",
  "remoteIp": "203.0.113.10"
}
```

Os limites são:

* até 21 parcelas para Visa e Mastercard;
* até 12 parcelas para as demais bandeiras.

Para cobranças avulsas, não envie `installmentCount`, `installmentValue` ou `totalValue`. Utilize apenas `value`.

Consulte: [Crie uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada).

## 5. Acompanhe o pagamento

Configure Webhooks para acompanhar o processamento.

Os principais eventos são:

* `PAYMENT_CONFIRMED`: pagamento confirmado;
* `PAYMENT_RECEIVED`: valor disponível na conta;
* `PAYMENT_CREDIT_CARD_CAPTURE_REFUSED`: captura recusada;
* `PAYMENT_AWAITING_RISK_ANALYSIS`: aguardando análise de risco;
* `PAYMENT_REPROVED_BY_RISK_ANALYSIS`: recusado na análise de risco.

Consulte:

* [Configure Webhooks](https://docs.asaas.com/docs/webhooks-2)
* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

Não libere o produto ou serviço considerando apenas a criação da cobrança. Utilize o status e os eventos aplicáveis ao seu fluxo.

## Erros comuns

Por segurança, uma transação recusada pode retornar uma mensagem genérica:

```json
{
  "errors": [
    {
      "code": "invalid_creditCard",
      "description": "Transação não autorizada. Verifique os dados do cartão de crédito e tente novamente."
    }
  ]
}
```

Caso ocorra uma recusa:

* não exponha detalhes internos ao pagador;
* oriente-o a revisar os dados ou utilizar outro cartão;
* registre o código retornado para análise;
* verifique se os dados do titular correspondem aos dados do emissor.

Em caso de timeout ou resposta inconclusiva, consulte a cobrança antes de repetir a requisição. Uma nova tentativa sem verificação pode gerar uma cobrança duplicada.

## Próximos passos

* [Consulte o endpoint de cobrança com cartão](https://docs.asaas.com/reference/criar-cobranca-com-cartao-de-credito)
* [Configure a tokenização](https://docs.asaas.com/reference/tokenizacao-de-cartao-de-credito)
* [Crie uma cobrança parcelada](https://docs.asaas.com/docs/criar-uma-cobranca-parcelada)
* [Configure Webhooks](https://docs.asaas.com/docs/webhooks-2)
* [Entenda os estornos](https://docs.asaas.com/docs/estornos)
* [Entenda o chargeback](https://docs.asaas.com/docs/chargeback)

[Documentação oficial](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito)
