# Fluxos de Webhook do Pix Automático

# Entenda os fluxos de Webhook do Pix Automático

Acompanhe o ciclo de vida das autorizações e instruções de pagamento do Pix Automático pelos eventos enviados por Webhook.

Esta página apresenta as **sequências esperadas de eventos**. Para consultar todos os eventos, payloads e campos retornados, acesse [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico).

## Antes de começar

Antes de acompanhar os fluxos:

* implemente a criação da autorização e das cobranças recorrentes;
* configure um Webhook para receber os eventos do Pix Automático.

Consulte:

* [Implementação do Pix Automático](https://docs.asaas.com/docs/pix-automatico-implementacao)
* [Webhooks](https://docs.asaas.com/docs/webhooks-2)
* [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)

> ### Atenção
>
> Os Webhooks seguem a premissa **at least once**. Um mesmo evento pode ser reenviado.
>
> Utilize o `id` do evento para implementar idempotência e não dependa apenas da ordem de entrega para determinar o estado atual do recurso.

# Fluxo da autorização

Na Jornada 3, a ativação da autorização acontece em duas etapas: o pagamento da cobrança inicial é concluído e, em seguida, a instituição do pagador envia ao Asaas a confirmação da autorização.

A autorização pode ser recusada quando:

* o QR Code expira sem pagamento ou o pagador não conclui o processo;
* o pagamento inicial é concluído, mas a instituição do pagador não envia a confirmação da autorização.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["PIX_AUTOMATIC_RECURRING<br/>AUTHORIZATION_CREATED"] --> B{"Primeiro pagamento<br/>foi concluído?"}

    B --> BSim(("Sim"))
    B --> BNao(("Não"))

    BSim --> C["PAYMENT_CREATED"]
    C --> D["PAYMENT_RECEIVED"]
    D --> G{"A instituição do pagador<br/>confirmou a autorização?"}

    G --> GSim(("Sim"))
    G --> GNao(("Não"))

    GSim --> E["PIX_AUTOMATIC_RECURRING<br/>AUTHORIZATION_ACTIVATED"]
    GNao --> F2["PIX_AUTOMATIC_RECURRING<br/>AUTHORIZATION_REFUSED"]

    BNao --> F["PIX_AUTOMATIC_RECURRING<br/>AUTHORIZATION_REFUSED"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef decisao fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px
    classDef analise fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D,stroke-width:3px,font-size:17px

    classDef respostaSim fill:#22C55E,stroke:#15803D,color:#FFFFFF,stroke-width:3px,font-size:16px
    classDef respostaNao fill:#EF4444,stroke:#B91C1C,color:#FFFFFF,stroke-width:3px,font-size:16px

    class A inicio
    class B,G decisao
    class C,D validacao
    class E sucesso
    class F,F2 analise

    class BSim,GSim respostaSim
    class BNao,GNao respostaNao

    linkStyle default stroke:#94A3B8,stroke-width:2px
    linkStyle 1,6 stroke:#22C55E,stroke-width:4px
    linkStyle 2,7 stroke:#EF4444,stroke-width:4px
```

> ### `PAYMENT_RECEIVED` não garante autorização ativa
>
> Aguarde o evento `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_ACTIVATED` antes de vincular novas cobranças à autorização.
>
> Se receber `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_REFUSED` depois do pagamento, o valor da cobrança inicial continua recebido, mas a autorização não foi ativada. Consulte a [FAQ do Pix Automático](https://docs.asaas.com/docs/faq-2) para saber o que fazer.

Com a autorização em `ACTIVE`, novas cobranças recorrentes podem ser vinculadas a ela.

## Encerramento da autorização

Após a ativação, acompanhe também os eventos que encerram a recorrência:

| Evento                                            | Quando ocorre                       | Efeito                                              |
| ------------------------------------------------- | ----------------------------------- | --------------------------------------------------- |
| `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED` | A autorização é cancelada           | Novas instruções de pagamento deixam de ser criadas |
| `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_EXPIRED`   | A autorização atinge o `finishDate` | A recorrência deixa de permanecer ativa             |

Quando ocorrer `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED`, o objeto `authorization` informa:

* `cancellationReason`: motivo do cancelamento da autorização;
* `cancellationDate`: data em que o cancelamento ocorreu.

Consulte [Motivos de cancelamento da autorização do Pix Automático](https://docs.asaas.com/docs/motivos-de-cancelamento-da-autoriza%C3%A7%C3%A3o-do-pix-autom%C3%A1tico) para conhecer os possíveis valores de `cancellationReason`.

O evento `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_EXPIRED` representa o encerramento da autorização ao atingir sua `finishDate` e não retorna `cancellationReason`.

Esse cenário é diferente de `ANALYSIS_EXPIRATION`, que é um motivo de cancelamento e pode ser retornado em `authorization.cancellationReason` no evento `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED`.

Quando uma autorização é cancelada, instruções já agendadas também podem ser canceladas.

# Fluxo das instruções de pagamento

Ao criar uma cobrança vinculada a uma autorização ativa, o Asaas gera uma instrução de pagamento para o banco pagador.

A instrução pode ser recusada durante o agendamento ou após ter sido agendada.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["PAYMENT_CREATED"] --> B["PIX_AUTOMATIC_RECURRING<br/>PAYMENT_INSTRUCTION<br/>CREATED"]

    B --> C{"Agendamento<br/>foi aceito?"}

    C --> CSim(("Sim"))
    C --> CNao(("Não"))

    CSim --> D["PIX_AUTOMATIC_RECURRING<br/>PAYMENT_INSTRUCTION<br/>SCHEDULED"]

    CNao --> E["PIX_AUTOMATIC_RECURRING<br/>PAYMENT_INSTRUCTION<br/>REFUSED"]

    D --> F{"Pagamento<br/>foi liquidado?"}

    F --> FSim(("Sim"))
    F --> FNao(("Não"))

    FSim --> G["PAYMENT_CONFIRMED"]

    FNao --> H["PIX_AUTOMATIC_RECURRING<br/>PAYMENT_INSTRUCTION<br/>REFUSED"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef decisao fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px
    classDef analise fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D,stroke-width:3px,font-size:17px

    classDef respostaSim fill:#22C55E,stroke:#15803D,color:#FFFFFF,stroke-width:3px,font-size:16px
    classDef respostaNao fill:#EF4444,stroke:#B91C1C,color:#FFFFFF,stroke-width:3px,font-size:16px

    class A inicio
    class C,F decisao
    class B,D validacao
    class G sucesso
    class E,H analise

    class CSim,FSim respostaSim
    class CNao,FNao respostaNao

    linkStyle default stroke:#94A3B8,stroke-width:2px
    linkStyle 2 stroke:#22C55E,stroke-width:4px
    linkStyle 3 stroke:#EF4444,stroke-width:4px
    linkStyle 7 stroke:#22C55E,stroke-width:4px
    linkStyle 8 stroke:#EF4444,stroke-width:4px
```

Uma instrução recusada pode indicar falha no agendamento ou na liquidação, como ausência de saldo ou limite no banco pagador.

Consulte [Motivos de Recusa](https://docs.asaas.com/docs/motivos-de-recusa) para identificar o comportamento esperado em cada cenário.

## Cancelamento das instruções

Além das recusas, uma instrução agendada pode ser cancelada.

| Cenário                                      | Sequência esperada                                                                                          |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Instrução cancelada                          | `PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CANCELLED`                                                     |
| Cobrança paga por outro meio                 | `PAYMENT_CONFIRMED` → `PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CANCELLED`                               |
| Autorização cancelada com instrução agendada | `PIX_AUTOMATIC_RECURRING_AUTHORIZATION_CANCELLED` → `PIX_AUTOMATIC_RECURRING_PAYMENT_INSTRUCTION_CANCELLED` |

Se a cobrança for paga por outro meio, a instrução automática é cancelada para evitar uma nova execução.

## Como tratar os eventos

Ao receber um evento:

1. utilize o `id` para evitar processamento duplicado;
2. relacione o recurso retornado aos registros da sua aplicação;
3. atualize o estado interno conforme o evento recebido;
4. consulte o recurso pela API quando precisar confirmar seu estado atual.

Para conhecer os payloads e campos específicos de autorizações, instruções e elegibilidade, consulte [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico).

## Próximos passos

* [Consulte os eventos e payloads do Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)
* [Conheça os Motivos de Recusa](https://docs.asaas.com/docs/motivos-de-recusa)
* [Implemente o processo de retentativas](https://docs.asaas.com/docs/pix-autom%C3%A1tico-processo-de-retentativas-jornada-3-api)
* [Entenda o comportamento de fila pausada](https://docs.asaas.com/docs/fila-pausada)
* [Consulte o FAQ do Pix Automático](https://docs.asaas.com/docs/faq-2)

[Documentação oficial](https://docs.asaas.com/docs/fluxos-de-webhook)
