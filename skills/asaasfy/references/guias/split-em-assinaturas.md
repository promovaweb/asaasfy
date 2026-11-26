# Split em assinaturas

# Configure Split em assinaturas

Adicione `split` à assinatura para definir como os valores das cobranças recorrentes serão distribuídos entre outras contas Asaas.

A configuração funciona como um template: cada nova cobrança gerada pela assinatura recebe o Split definido nela.

## Antes de começar

Tenha o `walletId` de cada conta que receberá parte do valor e defina a regra de repasse com `fixedValue` ou `percentualValue`.

As regras de cálculo sobre `netValue`, limites e combinações estão em [Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos).

## Como funciona

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Definir os recebedores"] --> B["Configurar o Split"]
    B --> C["Criar a assinatura"]
    C --> D["Gerar nova cobrança"]
    D --> E["Aplicar o Split"]
    E --> F["Receber a cobrança"]
    F --> G["Liquidar o Split"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C,D,E,F validacao
    class G sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

## 1. Configure o Split na assinatura

Inclua o array `split` na criação da assinatura:

```json
{
  "...": "...",
  "split": [
    {
      "walletId": "48548710-9baa-4ec1-a11f-9010193527c6",
      "fixedValue": 20.00
    },
    {
      "walletId": "0b763922-aa88-4cbe-a567-e3fe8511fa06",
      "percentualValue": 10.00
    }
  ]
}
```

[Consulte o endpoint Criar nova assinatura](https://docs.asaas.com/reference/criar-nova-assinatura).

> ### Importante
>
> O Split configurado na assinatura funciona como um template. A configuração será aplicada às novas cobranças geradas pela recorrência.

### Resultado esperado

A assinatura será criada com a configuração de Split.

Quando uma nova cobrança for gerada, ela receberá o Split definido na assinatura.

## 2. Atualize o Split da assinatura

Para alterar a configuração, utilize:

```http
PUT /v3/subscriptions/{id}
```

Envie o novo `split`:

```json
{
  "split": [
    {
      "walletId": "48548710-9baa-4ec1-a11f-9010193527c6",
      "fixedValue": 10.00
    }
  ]
}
```

[Consulte o endpoint Atualizar assinatura existente](https://docs.asaas.com/reference/atualizar-assinatura-existente).

> ### Atenção
>
> Se não quiser alterar o Split ao atualizar a assinatura, não envie `split`.
>
> Enviar `split` como `null` ou `[]` desabilita a configuração.

A alteração passa a ser utilizada pelas próximas cobranças geradas.

**Cobranças já geradas não têm o Split atualizado automaticamente.**

Para alterar uma cobrança existente:

1. liste as cobranças já geradas pela assinatura;
2. identifique a cobrança que precisa ser alterada;
3. atualize o `split` diretamente nessa cobrança.

[Liste as cobranças de uma assinatura](https://docs.asaas.com/reference/listar-cobrancas-de-uma-assinatura).

[Consulte o endpoint Atualizar cobrança existente](https://docs.asaas.com/reference/atualizar-cobranca-existente).

## 3. Consulte o Split configurado

Para consultar uma assinatura específica:

```http
GET /v3/subscriptions/{id}
```

[Consulte o endpoint Recuperar uma única assinatura](https://docs.asaas.com/reference/recuperar-uma-unica-assinatura).

Para consultar várias assinaturas, utilize [Listar assinaturas](https://docs.asaas.com/reference/listar-assinaturas).

## Acompanhe por Webhooks

Utilize os eventos de assinatura para acompanhar alterações na configuração da recorrência.

Quando precisar confirmar a liquidação de cada Split das cobranças geradas, acompanhe:

```text
PAYMENT_SPLIT_DONE
```

Esse evento pertence ao ciclo da cobrança e é disparado individualmente para cada Split liquidado.

* [Eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)
* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

## Divergência de Split

Se o valor configurado para o Split ultrapassar o valor líquido disponível, a assinatura pode ser bloqueada e deixar de gerar novas cobranças.

Nesse cenário, trate os eventos:

```text
SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK
SUBSCRIPTION_SPLIT_DIVERGENCE_BLOCK_FINISHED
```

[Consulte o fluxo de bloqueio de assinatura por divergência de Split](https://docs.asaas.com/docs/fluxo-de-bloqueio-de-assinatura-por-diverg%C3%AAncia-de-split).

## Próximos passos

* [Consulte as regras gerais do Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos)
* [Liste as cobranças de uma assinatura](https://docs.asaas.com/reference/listar-cobrancas-de-uma-assinatura)
* [Acompanhe os Eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)
* [Acompanhe os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)
* [Trate bloqueios por divergência de Split](https://docs.asaas.com/docs/fluxo-de-bloqueio-de-assinatura-por-diverg%C3%AAncia-de-split)
* [Consulte o FAQ do Split](https://docs.asaas.com/docs/faq-do-split)

[Documentação oficial](https://docs.asaas.com/docs/split-em-assinaturas)
