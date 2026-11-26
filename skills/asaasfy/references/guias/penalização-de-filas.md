# Penalização de filas

Quando o endpoint de um Webhook apresenta falhas consecutivas, o Asaas aumenta progressivamente o intervalo entre as tentativas de entrega.

Esse mecanismo se aplica aos Webhooks com envio **Sequencial** e **Não Sequencial**.

## Quando a penalização é aplicada

Uma entrega é considerada bem-sucedida quando o endpoint responde com um código de sucesso `2xx`, como `200`, `201`, `202` ou `204`. Para Webhooks configurados com versão da API anterior à `3`, o corpo da resposta também deve conter `SUCCESS`.

Qualquer outro resultado é considerado falha, por exemplo:

* `400 Bad Request`;
* `403 Forbidden`;
* `404 Not Found`;
* `408 Read Timed Out`;
* `500 Internal Server Error`;
* falhas de conexão;
* timeouts.

Cada falha consecutiva aumenta o intervalo até a próxima tentativa.

## Intervalos de retentativa

| Tentativa | Intervalo  | Notificação              |
| --------- | ---------- | ------------------------ |
| 1         | 0          |                          |
| 2         | 30 s       |                          |
| 3         | 1 min      |                          |
| 4         | 3 min 30 s |                          |
| 5         | 5 min      | 1º E-mail de alerta      |
| 6         | 15 min     |                          |
| 7         | 25 min     |                          |
| 8         | 1 h        |                          |
| 9         | 1 h        |                          |
| 10        | 1 h        | 2º E-mail de alerta      |
| 11        | 1 h        |                          |
| 12        | 1 h        |                          |
| 13        | 2 h        |                          |
| 14        | 2 h        |                          |
| 15        | 3 h        | 3º E-mail (Fila pausada) |

Após **15 falhas consecutivas**, a fila do Webhook é interrompida.

```mermaid id="04f8zp"
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Enviar evento"] --> B["Receber falha"]
    B --> C["Aplicar nova tentativa"]
    C --> D["Aumentar intervalo"]
    D --> E["Atingir 15 falhas consecutivas"]
    E --> F["Interromper a fila"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C,D,E validacao
    class F sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

## Quando a fila é interrompida

Após a interrupção:

* novos eventos continuam sendo gerados;
* os eventos ficam armazenados na fila;
* nenhum novo envio é realizado até a reativação;
* os eventos permanecem armazenados por até 14 dias;
* eventos com mais de 14 dias são excluídos permanentemente.

> ### **Importante**
>
> **A interrupção ocorre por configuração de webhook. Caso existam outros webhooks cadastrados, eles continuarão funcionando normalmente.**

Corrija a causa da falha antes de reativar a fila.

[Consulte como reativar uma fila interrompida](https://docs.asaas.com/docs/como-reativar-fila-interrompida).

## Impacto no envio Sequencial

No modo **Sequencial**, os eventos respeitam a ordem em que ocorreram. Se um evento estiver penalizado, os eventos seguintes daquela fila aguardam sua entrega.

Exemplo:

```mermaid id="cqp05f"
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["PAYMENT_CREATED"] --> B["PAYMENT_CONFIRMED"]
    B --> C["PAYMENT_RECEIVED"]
    C --> D["PAYMENT_REFUNDED"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C validacao
    class D sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Se `PAYMENT_CONFIRMED` estiver penalizado, `PAYMENT_RECEIVED` e `PAYMENT_REFUNDED` permanecerão aguardando.

> ### Importante
>
> Caso a aplicação dependa da ordem cronológica dos eventos, recomenda-se utilizar o envio Sequencial.

Para comparar os dois comportamentos, consulte [Tipos de envio](https://docs.asaas.com/docs/tipos-de-envio).

## Remova a penalização após corrigir o endpoint

Se a configuração ainda estiver penalizada, mas a causa da falha já tiver sido corrigida, você pode remover o backoff sem aguardar o próximo intervalo automático.

A remoção da penalização não deve ser confundida com a **reativação de uma fila já interrompida**. Quando a fila atingir 15 falhas e for interrompida, utilize o fluxo de reativação.

### Pela aplicação web

Acesse **Integrações → Webhooks**.

1. localize o Webhook com eventos penalizados;
2. clique em **Remover penalização**;
3. confirme a ação.

O Asaas poderá tentar novamente o envio sem aguardar o intervalo restante da penalização.

### Pela API

Utilize:

```http
POST /v3/webhooks/{id}/removeBackoff
```

Uma resposta `HTTP 204` confirma a remoção da penalização.

[Consulte o endpoint Remover penalização de webhook](https://docs.asaas.com/reference/remover-penalizacao-webhook).

> ### Atenção
>
> Este endpoint possui um rate limit mais restrito para desencorajar automações que removam a penalização repetidamente.
>
> A funcionalidade foi projetada para ser utilizada somente após a correção do problema que causou as falhas.

> ### Recomendamos
>
> - Monitorar os Logs de Webhooks regularmente.
> - Processar os eventos de forma assíncrona.
> - Garantir que o endpoint responda rapidamente.
> - Implementar idempotência para suportar reenvios.
> - Investigar erros antes de remover a penalização.
> - Não automatizar a remoção contínua da penalização.
> - Configurar alertas para monitorar indisponibilidades.

## Próximos passos

* [Consulte os Logs de Webhooks](https://docs.asaas.com/docs/logs-de-webhooks)
* [Entenda o comportamento da fila pausada](https://docs.asaas.com/docs/fila-pausada)
* [Reative uma fila interrompida](https://docs.asaas.com/docs/como-reativar-fila-interrompida)
* [Conheça os tipos de envio](https://docs.asaas.com/docs/tipos-de-envio)
* [Implemente idempotência em Webhooks](https://docs.asaas.com/docs/como-implementar-idempotencia-em-webhooks)

[Documentação oficial](https://docs.asaas.com/docs/penalização-de-filas)
