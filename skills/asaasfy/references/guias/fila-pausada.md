# Fila pausada

O que fazer nestes casos?

Quando um Webhook apresenta falhas consecutivas de entrega, o Asaas realiza novas tentativas com intervalos progressivos. Após **15 falhas consecutivas**, a fila daquela configuração é interrompida.

A interrupção ocorre por configuração de Webhook. Outros Webhooks da mesma conta continuam funcionando normalmente.

## Quando uma entrega é considerada bem-sucedida

Para confirmar o recebimento do evento, o endpoint deve retornar:

```text
HTTP 200 OK
```

> ### Importante
>
> Embora os códigos da família 2xx representem sucesso no protocolo HTTP, o Asaas considera como entrega bem-sucedida apenas respostas HTTP 200.

Qualquer outro código HTTP, incluindo `201`, `204`, `3xx`, `4xx` e `5xx`, é tratado como falha de entrega.

Falhas de conexão e timeouts também entram no ciclo de retentativas.

[Entenda os intervalos e tentativas em Penalização de filas](https://docs.asaas.com/docs/penaliza%C3%A7%C3%A3o-de-filas).

## O que acontece quando a fila é interrompida

Após 15 falhas consecutivas:

* nenhum novo evento daquela configuração é enviado;
* novos eventos continuam sendo gerados;
* os eventos pendentes ficam armazenados;
* a configuração permanece interrompida até ser reativada;
* eventos armazenados por mais de 14 dias são excluídos permanentemente.

Você também receberá notificações por e-mail durante o processo de falha e interrupção.

> ### Atenção
>
> Caso a fila permaneça interrompida por mais de 14 dias, os eventos mais antigos serão removidos e não poderão ser recuperados.

## Exemplo de funcionamento

```mermaid id="0bnqwv"
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Enviar<br/>PAYMENT_CREATED"] --> B["Endpoint retorna<br/>HTTP 500"]
    B --> C["Realizar novas tentativas"]
    C --> D["Atingir 15 falhas consecutivas"]
    D --> E["Interromper a fila"]
    E --> F["Continuar armazenando<br/>novos eventos"]
    F --> G["Corrigir o endpoint"]
    G --> H["Reativar a fila"]
    H --> I["Retomar os envios"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C,D,E,F,G,H validacao
    class I sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Após a reativação, os eventos pendentes voltam a ser processados.

Em Webhooks com envio **Sequencial**, a ordem dos eventos é preservada. No envio **Não Sequencial**, as notificações podem ser processadas em paralelo e não há garantia de ordem.

[Consulte os Tipos de envio](https://docs.asaas.com/docs/tipos-de-envio).

## Identifique a causa da interrupção

Você receberá e-mails automáticos sobre as falhas. Também é possível verificar a situação da configuração em:

**Integrações → Webhooks**

Na configuração afetada será exibido o status de fila interrompida.

![Webhook com fila interrompida.](https://files.readme.io/f30d604-image_12.png)

Para descobrir a causa, consulte os [Logs de Webhooks](https://docs.asaas.com/docs/logs-de-webhooks).

Os logs permitem verificar:

* código HTTP retornado;
* mensagem de erro;
* horário das tentativas;
* payload enviado;
* quantidade de reenvios.

### Comportamento por tipo de resposta

| Resposta                    | Comportamento                                                         |
| --------------------------- | --------------------------------------------------------------------- |
| `HTTP 200`                  | O recebimento é confirmado e o evento é considerado entregue.         |
| `HTTP 3xx`                  | A entrega falha. O Asaas não segue redirecionamentos automaticamente. |
| `HTTP 4xx`                  | A entrega falha e entra no ciclo de retentativas.                     |
| `HTTP 5xx`                  | A entrega falha e entra no ciclo de retentativas.                     |
| Falha de conexão ou timeout | A entrega falha e entra no ciclo de retentativas.                     |

Se o log indicar um erro específico, consulte:

* [Erro 400 (Bad Request)](https://docs.asaas.com/docs/erro-400-bad-request)
* [Erro 403 (Forbidden)](https://docs.asaas.com/docs/erro-403-forbidden)
* [Erro 404 (Not Found)](https://docs.asaas.com/docs/erro-404-not-found)
* [Erro 408 - Read Timed Out](https://docs.asaas.com/docs/erro-read-timed-out)
* [Erro 500 (Internal Server Error)](https://docs.asaas.com/docs/erro-500-internal-server-error)
* [Erro Connect Timed Out](https://docs.asaas.com/docs/erro-connect-timed-out)
* [Outros erros](https://docs.asaas.com/docs/outros-erros)

## O que fazer com uma fila interrompida

Antes de reativar a configuração:

1. consulte os Logs de Webhooks;
2. identifique a causa das falhas;
3. corrija o endpoint;
4. valide que ele consegue receber e persistir o evento;
5. reative a fila.

A aplicação deve persistir o evento e responder `HTTP 200` sem depender da conclusão de processamentos demorados. Execute regras adicionais de forma assíncrona.

Como os Webhooks seguem o modelo **at least once**, implemente idempotência para tratar possíveis reenvios.

[Consulte como implementar idempotência em Webhooks](https://docs.asaas.com/docs/como-implementar-idempotencia-em-webhooks).

Para reativar pelo painel ou pela API, siga o guia [Como reativar fila interrompida](https://docs.asaas.com/docs/como-reativar-fila-interrompida).

> ### Recomendamos

* persistir o evento antes de responder `HTTP 200`;
* processar regras de negócio de forma assíncrona;
* monitorar os Logs de Webhooks;
* implementar idempotência para suportar reenvios;
* corrigir a causa da falha antes de reativar a fila;
* não manter a fila interrompida por mais de 14 dias.

## Próximos passos

* [Consulte os Logs de Webhooks](https://docs.asaas.com/docs/logs-de-webhooks)
* [Entenda a Penalização de filas](https://docs.asaas.com/docs/penaliza%C3%A7%C3%A3o-de-filas)
* [Reative uma fila interrompida](https://docs.asaas.com/docs/como-reativar-fila-interrompida)
* [Implemente idempotência em Webhooks](https://docs.asaas.com/docs/como-implementar-idempotencia-em-webhooks)
* [Entenda os Tipos de envio](https://docs.asaas.com/docs/tipos-de-envio)

[Documentação oficial](https://docs.asaas.com/docs/fila-pausada)
