# Como reativar fila interrompida

O Asaas interrompe automaticamente a fila de uma configuração de Webhook após **15 falhas consecutivas**.

Enquanto a fila estiver interrompida, novos eventos continuam sendo gerados, mas não são enviados até a reativação. Corrija a causa das falhas antes de retomar os envios.

> ### **Atenção**
>
> **Reativar a fila sem corrigir a causa do problema fará com que ela seja interrompida novamente após novas falhas consecutivas.**

## Antes de reativar

Com a fila interrompida:

* os eventos deixam de ser enviados para a aplicação;
* novos eventos continuam sendo gerados e armazenados;
* a sincronização do sistema integrado fica interrompida;
* eventos armazenados por mais de 14 dias são excluídos permanentemente.

## 1. Verifique os Logs de Webhooks

Consulte os [Logs de Webhooks](https://docs.asaas.com/docs/logs-de-webhooks) para identificar a causa das falhas.

Verifique:

* código HTTP retornado;
* payload enviado;
* horário da tentativa;
* quantidade de reenvios;
* mensagem de erro recebida pelo Asaas.

## 2. Corrija o endpoint

Corrija o problema identificado antes de reativar a fila.

As causas mais comuns são:

| Problema                                           | Onde investigar                                                                                |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| URL ou requisição rejeitada                        | [Erro 400 (Bad Request)](https://docs.asaas.com/docs/erro-400-bad-request)                     |
| Firewall, WAF ou autenticação bloqueando a chamada | [Erro 403 (Forbidden)](https://docs.asaas.com/docs/erro-403-forbidden)                         |
| URL ou rota inexistente                            | [Erro 404 (Not Found)](https://docs.asaas.com/docs/erro-404-not-found)                         |
| Endpoint demora para responder                     | [Erro 408 - Read Timed Out](https://docs.asaas.com/docs/erro-read-timed-out)                   |
| Falha interna da aplicação                         | [Erro 500 (Internal Server Error)](https://docs.asaas.com/docs/erro-500-internal-server-error) |
| Não foi possível estabelecer a conexão             | [Erro Connect Timed Out](https://docs.asaas.com/docs/erro-connect-timed-out)                   |
| Outro comportamento                                | [Outros erros](https://docs.asaas.com/docs/outros-erros)                                       |

Se o problema estiver relacionado ao firewall, consulte também [IPs oficiais do Asaas](https://docs.asaas.com/docs/ips-oficiais-do-asaas) e [Bloqueio do Firewall na CloudFlare](https://docs.asaas.com/docs/bloqueio-do-firewall-na-cloudflare).

O endpoint deve estar disponível e retornar `HTTP 200` para que a entrega do Webhook seja considerada bem-sucedida.

> ### **Importante**
>
> **A fila deve ser reativada somente após a correção da falha, garantindo que a aplicação esteja pronta para receber novos eventos.**

## 3. Reative a fila

Você pode reativar a configuração pela aplicação web ou pela API.

### Pela aplicação web

Acesse:

**Menu do usuário → Integrações → Webhooks**

Localize a configuração interrompida e reative a fila.

![](https://files.readme.io/b53eb7acd8f2517810bd92485c64fb18c1b9e575862ec29f03c57001fe4e9969-image.png)

### Pela API

Atualize o Webhook:

```http
PUT /v3/webhooks/{id}
```

Envie `interrupted` como `false`:

```json
{
  "interrupted": false
}
```

A resposta `HTTP 200` confirma a atualização da configuração.

[Consulte o endpoint Atualizar webhook existente](https://docs.asaas.com/reference/atualizar-webhook-existente).

## Fluxo de recuperação

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Falhas consecutivas"] --> B["Fila interrompida"]
    B --> C["Consultar os logs"]
    C --> D["Identificar o problema"]
    D --> E["Corrigir a aplicação"]
    E --> F["Reativar a fila"]
    F --> G["Reenviar eventos acumulados"]
    G --> H["Normalizar a sincronização"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C,D,E,F,G validacao
    class H sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

## Valide a reativação

Após reativar:

1. gere ou aguarde um novo evento monitorado pelo Webhook;
2. confirme o recebimento no seu endpoint;
3. consulte os Logs de Webhooks;
4. verifique se as novas entregas retornam `HTTP 200`.

Os eventos que permaneceram armazenados também voltarão a ser enviados após a reativação.

> ### **Recomendamos**
>
> - Monitorar os logs periodicamente.
> - Implementar idempotência para suportar reenvios.
> - Processar os eventos de forma assíncrona.
> - Garantir que o endpoint responda rapidamente.
> - Sempre retornar HTTP 200 após processar o evento.
> - Verificar se o firewall não está bloqueando os IPs do Asaas.
> - Não reativar a fila sem corrigir a causa da falha.

  

> ### **Importante**
>
> Se você acabou de criar um novo webhook e ele já aparece como interrompido, verifique se a fila de sincronização da configuração está ativa.

## Próximos passos

* [Consulte os Logs de Webhooks](https://docs.asaas.com/docs/logs-de-webhooks)
* [Entenda a Penalização de filas](https://docs.asaas.com/docs/penaliza%C3%A7%C3%A3o-de-filas)
* [Entenda o comportamento da Fila pausada](https://docs.asaas.com/docs/fila-pausada)
* [Implemente idempotência em Webhooks](https://docs.asaas.com/docs/como-implementar-idempotencia-em-webhooks)
* [Consulte os IPs oficiais do Asaas](https://docs.asaas.com/docs/ips-oficiais-do-asaas)
* [Resolva bloqueios do Firewall na CloudFlare](https://docs.asaas.com/docs/bloqueio-do-firewall-na-cloudflare)

[Documentação oficial](https://docs.asaas.com/docs/como-reativar-fila-interrompida)
