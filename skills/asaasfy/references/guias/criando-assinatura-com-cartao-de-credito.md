# Criando assinatura com cartão de crédito

# Crie uma assinatura com cartão de crédito

Crie uma assinatura para que o Asaas gere cobranças recorrentes e processe o cartão nas datas de vencimento.

Na criação, o cartão é validado. A primeira cobrança ocorre em `nextDueDate`, salvo quando essa data corresponde ao dia atual.

## Quando utilizar

Utilize este fluxo quando sua integração precisar:

* realizar cobranças recorrentes no cartão de crédito;
* reutilizar o mesmo cartão nos próximos ciclos;
* validar o cartão na contratação;
* automatizar a cobrança sem solicitar os dados do cartão a cada vencimento.

## Antes de começar

Antes de criar a assinatura:

* cadastre o cliente e armazene seu ID;
* defina valor, periodicidade e primeiro vencimento;
* configure os Webhooks de assinaturas e cobranças;
* utilize HTTPS caso sua aplicação capture os dados do cartão.

Se já possuir um `creditCardToken` válido para o cliente, prefira utilizá-lo no lugar dos dados completos do cartão.

## Como funciona

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Cadastrar ou localizar o cliente"] --> B["Informar o cartão"]
    B --> C["Criar a assinatura"]
    C --> D["Validar o cartão"]
    D --> E["Gerar as cobranças"]
    E --> F["Processar cada vencimento"]
    F --> G["Receber os Webhooks"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C,D,E,F validacao
    class G sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

A validação realizada na criação não garante a aprovação das cobranças futuras. O cartão pode expirar, ser bloqueado, cancelado ou ficar sem limite antes de um próximo vencimento.

## 1. Crie a assinatura

Utilize:

```http
POST /v3/subscriptions
```

Exemplo com os dados do cartão:

```json
{
  "customer": "cus_0T1mdomVMi39",
  "billingType": "CREDIT_CARD",
  "nextDueDate": "2027-01-15",
  "value": 19.90,
  "cycle": "MONTHLY",
  "description": "Plano Pró",
  "creditCard": {
    "holderName": "Marcelo Henrique Almeida",
    "number": "5162306219378829",
    "expiryMonth": "05",
    "expiryYear": "2030",
    "ccv": "318"
  },
  "creditCardHolderInfo": {
    "name": "Marcelo Henrique Almeida",
    "email": "marcelo.almeida@gmail.com",
    "cpfCnpj": "24971563792",
    "postalCode": "89223005",
    "addressNumber": "277",
    "addressComplement": null,
    "phone": "4738010919",
    "mobilePhone": "47998781877"
  },
  "remoteIp": "203.0.113.10"
}
```

Informe em `remoteIp` o IP do dispositivo utilizado pelo pagador. Não envie o IP do seu servidor.

[Consulte o endpoint Criar assinatura com cartão de crédito](https://docs.asaas.com/reference/criar-assinatura-com-cartao-de-credito).

### Utilizando um cartão tokenizado

Se já possuir um token válido para o cliente, utilize `creditCardToken` no lugar de `creditCard` e `creditCardHolderInfo`:

```json
{
  "customer": "cus_0T1mdomVMi39",
  "billingType": "CREDIT_CARD",
  "nextDueDate": "2027-01-15",
  "value": 19.90,
  "cycle": "MONTHLY",
  "creditCardToken": "a75a1d98-c52d-4a6b-a413-71e00b193c99",
  "remoteIp": "203.0.113.10"
}
```

O token pertence ao cliente que o originou e não pode ser reutilizado para outro cliente.

[Consulte a Tokenização de cartão de crédito](https://docs.asaas.com/reference/tokenizacao-de-cartao-de-credito).

### Resultado esperado

A API retorna a assinatura criada e seu `id`.

Armazene esse identificador para acompanhar, atualizar ou remover a assinatura.

Se `nextDueDate` corresponder à data atual, a primeira cobrança poderá ser processada imediatamente.

> ### Atenção
>
> Caso sua aplicação capture dados do cartão, utilize HTTPS. Contas que processam cartões sem SSL podem ser bloqueadas para transações com cartão de crédito.
>
> Configure também timeout mínimo de **60 segundos** para reduzir o risco de requisições duplicadas em caso de demora no processamento.

## 2. Acompanhe a assinatura e os pagamentos

Prefira Webhooks para manter sua aplicação sincronizada com o Asaas.

Utilize os [Eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas) para acompanhar alterações no ciclo de vida da assinatura.

Utilize os [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas) para acompanhar cada cobrança gerada e seu processamento no cartão.

> ### Recomendado
>
> Utilize Webhooks como mecanismo principal de sincronização.
>
> Evite polling frequente por `GET` apenas para verificar alterações de status. Essas consultas consomem a cota da API e podem resultar em `HTTP 429 Too Many Requests`.
>
> Consulte [Limites da API](https://docs.asaas.com/reference/rate-e-quota-limit).

## 3. Atualize os dados da assinatura

Para alterar informações como valor, vencimento ou periodicidade, utilize:

```http
PUT /v3/subscriptions/{id}
```

Por padrão, as alterações afetam as cobranças que ainda serão geradas.

Quando precisar aplicar as alterações suportadas também às cobranças pendentes já existentes, informe:

```json
{
  "updatePendingPayments": true
}
```

Para alterações de valor ou vencimento em assinaturas com cartão de crédito, a funcionalidade de tokenização deve estar habilitada.

A tokenização está disponível para testes no Sandbox. Em produção, o recurso depende de habilitação na sua conta. Para solicitar a liberação, entre em contato com o atendimento do Asaas. A habilitação está sujeita à análise das informações cadastrais e da operação.

[Consulte o endpoint Atualizar assinatura existente](https://docs.asaas.com/reference/atualizar-assinatura-existente).

## 4. Atualize o cartão da assinatura

Para substituir apenas o cartão utilizado na recorrência, sem realizar uma cobrança imediata, utilize:

```http
PUT /v3/subscriptions/{id}/creditCard
```

Se possuir um token do novo cartão:

```json
{
  "creditCardToken": "a75a1d98-c52d-4a6b-a413-71e00b193c99",
  "remoteIp": "203.0.113.10"
}
```

Também é possível enviar `creditCard` e `creditCardHolderInfo` no lugar do token.

A atualização:

* não realiza cobrança imediata;
* altera o cartão da assinatura;
* atualiza também as cobranças pendentes vinculadas à assinatura para utilizar o novo cartão.

[Consulte o endpoint Atualizar cartão de crédito da assinatura](https://docs.asaas.com/reference/atualizar-cartao-de-credito-assinatura).

## Erros comuns

Se a assinatura não for criada, verifique:

* se o cartão foi recusado;
* se os dados do cartão e do titular são válidos;
* se o cliente pertence à conta;
* se os campos obrigatórios foram enviados;
* se `remoteIp` corresponde ao dispositivo do pagador.

A criação pode retornar `HTTP 400` quando os dados enviados ou o processamento do cartão impedirem a operação.

Não repita automaticamente uma requisição sem avaliar o retorno anterior, principalmente em cenários de timeout.

## Teste no Sandbox

Utilize os cartões próprios de teste para validar aprovações, recusas, tokenização e Webhooks antes de utilizar o fluxo em Produção.

[Consulte Testando pagamento com cartão de crédito](https://docs.asaas.com/docs/testando-pagamento-com-cart%C3%A3o-de-cr%C3%A9dito).

## Próximos passos

* [Tokenize cartões para reutilização](https://docs.asaas.com/reference/tokenizacao-de-cartao-de-credito)
* [Atualize o cartão de crédito da assinatura](https://docs.asaas.com/reference/atualizar-cartao-de-credito-assinatura)
* [Acompanhe os eventos de assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)
* [Acompanhe os eventos de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)
* [Teste pagamentos com cartão de crédito](https://docs.asaas.com/docs/testando-pagamento-com-cart%C3%A3o-de-cr%C3%A9dito)
* [Consulte o FAQ de Assinaturas](https://docs.asaas.com/docs/faq-assinaturas)

[Documentação oficial](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito)
