# Eventos de Webhooks

Os eventos permitem que sua aplicação reaja automaticamente às alterações dos recursos do Asaas.

Use esta página para localizar os eventos disponíveis para cada produto. Os nomes, payloads e comportamentos específicos ficam nas páginas de cada categoria.

## Como funciona

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Evento ocorre no Asaas"] --> B["Gerar o evento"]
    B --> C["Enviar o Webhook"]
    C --> D["Persistir o evento"]
    D --> E["Responder HTTP 200"]
    E --> F["Processar a atualização"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E validacao
    class F sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Os Webhooks seguem o modelo **at least once**. Um mesmo evento pode ser enviado mais de uma vez, portanto utilize o `id` para implementar idempotência.

## Estrutura de um evento

Os eventos seguem uma estrutura semelhante:

```json
{
  "id": "evt_05b708f961d739ea7eba7e4db318f621",
  "event": "PAYMENT_RECEIVED",
  "dateCreated": "2024-06-12 16:45:03",
  "payment": {
    "id": "pay_080225913252"
  }
}
```

Os campos principais são:

| Campo             | Descrição                                                                             |
| ----------------- | ------------------------------------------------------------------------------------- |
| `id`              | Identificador único do evento. Utilize-o para idempotência.                           |
| `event`           | Identifica o evento ocorrido.                                                         |
| `dateCreated`     | Data de criação do evento.                                                            |
| Objeto do recurso | Contém os dados relacionados ao evento, como `payment`, `transfer` ou `subscription`. |

O objeto retornado varia conforme a categoria e o evento recebido.

## Escolha os eventos da sua integração

Configure somente os eventos necessários para a lógica da sua aplicação.

| Recurso                | Eventos                                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Cobranças              | [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)                                     |
| Assinaturas            | [Eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)                                 |
| Notas fiscais          | [Eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais)                             |
| Transferências         | [Eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias)                           |
| Pague Contas           | [Eventos para Pague Contas](https://docs.asaas.com/docs/webhook-para-pague-contas)                               |
| Antecipações           | [Eventos para antecipações](https://docs.asaas.com/docs/webhook-para-antecipacoes)                               |
| Recargas de celular    | [Eventos para recargas de celular](https://docs.asaas.com/docs/webhook-para-recargas-de-celular)                 |
| Situação da conta      | [Eventos para verificar situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta) |
| Checkout               | [Eventos para Checkout](https://docs.asaas.com/docs/eventos-para-checkout)                                       |
| Bloqueios de saldo     | [Eventos para bloqueios de saldo](https://docs.asaas.com/docs/eventos-para-bloqueios-de-saldo)                   |
| Movimentações internas | [Eventos para movimentações internas](https://docs.asaas.com/docs/eventos-para-movimenta%C3%A7%C3%B5es-internas) |
| Chaves de API          | [Eventos para chaves de API](https://docs.asaas.com/docs/eventos-para-chaves-de-api)                             |
| Pix Automático         | [Eventos para Pix Automático](https://docs.asaas.com/docs/eventos-para-pix-autom%C3%A1tico)                      |

A página específica de cada recurso informa quais eventos podem ser recebidos e como interpretar o respectivo payload.

## Ao receber um evento

Sua aplicação deve:

1. identificar o evento pelo campo `event`;
2. persistir o `id` para evitar processamento duplicado;
3. responder `HTTP 200` após confirmar a persistência;
4. processar a regra de negócio de forma assíncrona.

Para implementar esse fluxo, consulte:

* [Receba eventos do Asaas no seu endpoint de Webhook](https://docs.asaas.com/docs/receba-eventos-do-asaas-no-seu-endpoint-de-webhook)
* [Como implementar idempotência em Webhooks](https://docs.asaas.com/docs/como-implementar-idempotencia-em-webhooks)

## Eventos em subcontas

> ### Eventos em subcontas
>
> Você pode configurar Webhooks também para suas subcontas. Para saber mais, consulte a [seção sobre Subcontas](https://docs.asaas.com/docs/criacao-de-subcontas).
>
> Os eventos do Webhook sempre ficarão disponíveis na interface da conta em que foram configurados.
>
> Além disso, é possível filtrar os eventos das subcontas diretamente pela conta principal.

![](https://files.readme.io/6e2d41ccb23867c8fc0551c8b38710a996418c196abdf1992a167285e3335d85-image.png)

## Próximos passos

* [Receba eventos do Asaas no seu endpoint de Webhook](https://docs.asaas.com/docs/receba-eventos-do-asaas-no-seu-endpoint-de-webhook)
* [Implemente idempotência em Webhooks](https://docs.asaas.com/docs/como-implementar-idempotencia-em-webhooks)
* [Escolha o tipo de envio](https://docs.asaas.com/docs/tipos-de-envio)
* [Monitore os Logs de Webhooks](https://docs.asaas.com/docs/logs-de-webhooks)

[Documentação oficial](https://docs.asaas.com/docs/eventos-de-webhooks)
