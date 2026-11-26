# Diferença entre Pix Automático e Assinaturas

# Escolha entre Pix Automático e Assinaturas

**Assinaturas** e **Pix Automático** atendem cobranças recorrentes, mas resolvem necessidades diferentes.

A principal diferença está na forma de pagamento: Assinaturas geram cobranças recorrentes; Pix Automático realiza débitos recorrentes via Pix após autorização do pagador.

## Compare os recursos

| Característica                    | Assinaturas                        | Pix Automático                                                                |
| --------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------- |
| Meios de pagamento                | Boleto, Pix ou cartão de crédito   | Pix                                                                           |
| Autorização recorrente do pagador | Não                                | Sim                                                                           |
| Primeira cobrança                 | Gerada pela assinatura             | QR Code para pagamento e autorização                                          |
| Cobranças futuras                 | Geradas automaticamente pelo Asaas | `MANUAL`: criadas pela aplicação  
`SUBSCRIPTION`: geradas automaticamente |
| Débito automático                 | Cartão de crédito                  | Pix                                                                           |
| Pagamento com Pix                 | Pagador realiza cada pagamento     | Débito ocorre com base na autorização                                         |
| Principal recurso controlado      | Assinatura                         | Autorização do Pix Automático                                                 |

> ### Importante
>
> Uma Assinatura com `billingType = PIX` não equivale ao Pix Automático.
>
> Na Assinatura, o Asaas gera uma cobrança Pix e o pagador realiza o pagamento. No Pix Automático, uma autorização ativa permite o débito recorrente via Pix sem uma nova confirmação a cada ciclo.

## Como escolher

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Definir o modelo de recorrência"] --> B{"Precisa de débito recorrente via Pix?"}

    B --> BSim(("Sim"))
    B --> BNao(("Não"))

    BSim --> C["Utilizar Pix Automático"]
    BNao --> D["Utilizar Assinaturas"]

    C --> E["Criar a autorização"]
    D --> F["Criar a assinatura"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef decisao fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    classDef respostaSim fill:#22C55E,stroke:#15803D,color:#FFFFFF,stroke-width:3px,font-size:16px
    classDef respostaNao fill:#EF4444,stroke:#B91C1C,color:#FFFFFF,stroke-width:3px,font-size:16px

    class A inicio
    class B decisao
    class C,D validacao
    class E,F sucesso

    class BSim respostaSim
    class BNao respostaNao

    linkStyle default stroke:#94A3B8,stroke-width:2px
    linkStyle 1 stroke:#22C55E,stroke-width:4px
    linkStyle 2 stroke:#EF4444,stroke-width:4px
```

## Assinaturas

Utilize Assinaturas quando sua operação precisar gerar cobranças recorrentes com boleto, Pix ou cartão de crédito.

Após criar a assinatura, o Asaas gera as próximas cobranças conforme a periodicidade configurada.

No cartão de crédito, o pagamento pode ser processado automaticamente nos vencimentos. Em boleto ou Pix, o Asaas gera a cobrança e o pagador realiza o pagamento.

As cobranças pertencentes à assinatura possuem ciclo de vida próprio e devem ser acompanhadas pelos [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas). Alterações na própria recorrência podem ser acompanhadas pelos [Eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas).

[Conheça as Assinaturas](https://docs.asaas.com/docs/assinaturas).

## Pix Automático

Utilize Pix Automático quando sua operação precisar realizar débitos recorrentes via Pix após autorização prévia do pagador.

Na Jornada 3 do Pix Automático (autorização por QR Code com pagamento imediato), o QR Code inicial reúne o primeiro pagamento e a autorização para os próximos ciclos. Depois da ativação, a autorização passa para `ACTIVE`.

A criação das cobranças futuras depende de `paymentCreationMode`:

| Valor          | Comportamento                                               |
| -------------- | ----------------------------------------------------------- |
| `MANUAL`       | Sua aplicação cria cada cobrança vinculada à autorização    |
| `SUBSCRIPTION` | As cobranças são geradas automaticamente por uma assinatura |

`MANUAL` é o modo padrão.

Quando `paymentCreationMode = SUBSCRIPTION`, o campo `value` deve ser informado na autorização.

[Conheça o Pix Automático](https://docs.asaas.com/docs/pix-automatico).

## Como o valor é controlado

### Assinaturas

O valor é configurado na assinatura.

Quando necessário, a assinatura pode ser atualizada para alterar as próximas cobranças. Alterações suportadas também podem ser aplicadas às cobranças pendentes com `updatePendingPayments`.

[Consulte o endpoint Atualizar assinatura existente](https://docs.asaas.com/reference/atualizar-assinatura-existente).

### Pix Automático

O comportamento depende da autorização.

Quando `value` é informado, as cobranças vinculadas devem respeitar o valor fixo autorizado.

No modo `MANUAL`, autorizações sem valor fixo permitem que a integração informe o valor de cada cobrança conforme as condições da autorização.

No modo `SUBSCRIPTION`, `value` é obrigatório.

[Consulte o endpoint Criar uma autorização](https://docs.asaas.com/reference/criar-uma-autorizacao-pix-automatico).

## Acompanhe cada fluxo por Webhook

Nos dois modelos, prefira Webhooks para manter sua aplicação sincronizada e evite consultas frequentes apenas para verificar mudanças de estado.

Para Assinaturas, acompanhe:

* [Eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)
* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

Para Pix Automático, acompanhe autorizações, instruções de pagamento e cobranças pelos [Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook).

## Próximos passos

* [Crie uma assinatura](https://docs.asaas.com/docs/criando-uma-assinatura)
* [Crie uma assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito)
* [Acompanhe os eventos de assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)
* [Conheça o Pix Automático](https://docs.asaas.com/docs/pix-automatico)
* [Implemente o Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)
* [Acompanhe os Fluxos de Webhook do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook)

[Documentação oficial](https://docs.asaas.com/docs/diferença-entre-pix-automático-e-assinaturas-1)
