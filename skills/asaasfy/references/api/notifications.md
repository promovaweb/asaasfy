# Notificações

Os endpoints de Notificações permitem alterar as configurações das notificações de cobrança já existentes para os clientes, individualmente ou em lote. As notificações são criadas automaticamente pelo Asaas e não podem ser criadas ou excluídas via API.

### Operações disponíveis

* **Atualização individual:** altere uma notificação específica, incluindo sua ativação, canais de envio e, quando aplicável, o momento do disparo.
* **Atualização em lote:** altere várias notificações existentes de um mesmo cliente em uma única requisição.

Para consultar as notificações existentes e definir como configurá-las, consulte [Alterando notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente).

## Atualizar notificação existente

`asaasfy notifications update` · `PUT /v3/notifications/{id}`

Tool MCP `asaas_notifications` com `operation: "update"`.

Atualiza as configurações de uma notificação existente pelo ID.

Use esta operação para alterar individualmente os canais de envio, ativar ou desativar a notificação ou ajustar o momento do disparo em eventos compatíveis. Para alterar várias notificações do mesmo cliente em uma única requisição, utilize [Atualizar notificações existentes em lote](https://docs.asaas.com/reference/atualizar-notificacoes-existentes-em-lote).

Um cliente pode possuir mais de uma notificação para o mesmo evento. Utilize o `id` da configuração específica retornado por [Recuperar notificações de um cliente](https://docs.asaas.com/reference/recuperar-notificacoes-de-um-cliente).

> ### Comportamento da atualização
>
> Se `enabled` for `false`, a notificação não será enviada, mesmo que algum canal permaneça habilitado.
>
> As alterações afetam as próximas comunicações. Notificações já enviadas não são recriadas nem reenviadas automaticamente.

#### Conteúdos relacionados

##### Guides

* [Alterando notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente)
* [Notificações padrões](https://docs.asaas.com/docs/notificacoes-padroes)
* [Introdução - Notificações](https://docs.asaas.com/docs/notificacoes)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da notificação a ser atualizada | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `enabled` | boolean | não | Habilita/desabilita a notificação | — | true |
| `emailEnabledForProvider` | boolean | não | habilita/desabilita o email enviado para você | — | true |
| `smsEnabledForProvider` | boolean | não | habilita/desabilita o SMS enviado para você | — | true |
| `emailEnabledForCustomer` | boolean | não | habilita/desabilita o email enviado para o seu cliente | — | true |
| `smsEnabledForCustomer` | boolean | não | habilita/desabilita o SMS enviado para o seu cliente | — | true |
| `phoneCallEnabledForCustomer` | boolean | não | habilita/desabilita a notificação por voz enviada para o seu cliente | — | false |
| `whatsappEnabledForCustomer` | boolean | não | habilita/desabilita a mensagem de WhatsApp para seu cliente | — | false |
| `scheduleOffset` | integer (int32) | não | Especifica quantos dias antes do vencimento a notificação deve se enviada. Para o evento  `PAYMENT_DUEDATE_WARNING` os valores aceitos são: `0`, `5`, `10`, `15` e `30` Para o evento `PAYMENT_OVERDUE` os valores aceitos são: `1`, `7`, `15` e `30` | [0,1,5,7,10,15,30] | 1 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | NotificationGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Alterando notificações de um cliente](../guias/alterando-notificacoes-de-um-cliente.md)
- [Notificações padrões](../guias/notificacoes-padroes.md)
- [Introdução - Notificações](../guias/notificacoes.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-notificacao-existente)

## Atualizar notificações existentes em lote

`asaasfy notifications batch-update` · `PUT /v3/notifications/batch`

Tool MCP `asaas_notifications` com `operation: "batch-update"`.

É possível personalizar várias notificações, independente do canal de comunicação que utilizar (email, SMS e voz) e quem deve receber a notificação(você e/ou seu cliente) enviando qual o id do cliente e as notificações a serem atualizadas.

Atualiza, em uma única requisição, as configurações de várias notificações existentes de um mesmo cliente.

Use esta operação quando precisar alterar múltiplas notificações do cliente. Para atualizar apenas uma configuração, utilize [Atualizar notificação existente](https://docs.asaas.com/reference/atualizar-notificacao-existente).

A operação não cria novas notificações. Cada `id` informado em `notifications` deve identificar uma notificação existente e pertencer ao cliente informado em `customer`. Obtenha esses identificadores em [Recuperar notificações de um cliente](https://docs.asaas.com/reference/recuperar-notificacoes-de-um-cliente).

> ### Escopo da atualização
>
> Somente as notificações incluídas em `notifications` fazem parte da atualização. As demais configurações do cliente não são alteradas por esta operação.
>
> As alterações afetam as próximas comunicações. Notificações já enviadas não são recriadas nem reenviadas automaticamente.

#### Conteúdos relacionados

##### Guides

* [Alterando notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente)
* [Notificações padrões](https://docs.asaas.com/docs/notificacoes-padroes)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `customer` | string | sim | Identificador único do cliente no Asaas | — | cus_000005401844 |
| `notifications` | array | não | Lista de informações das notificações | — | — |
| `notifications.id` | string | sim | Identificador único da notificação a ser atualizada | — | not_wuGp97JeCr7G |
| `notifications.enabled` | boolean | não | Habilita/desabilita a notificação | — | true |
| `notifications.emailEnabledForProvider` | boolean | não | habilita/desabilita o email enviado para você | — | true |
| `notifications.smsEnabledForProvider` | boolean | não | habilita/desabilita o SMS enviado para você | — | true |
| `notifications.emailEnabledForCustomer` | boolean | não | habilita/desabilita o email enviado para o seu cliente | — | true |
| `notifications.smsEnabledForCustomer` | boolean | não | habilita/desabilita o SMS enviado para o seu cliente | — | true |
| `notifications.phoneCallEnabledForCustomer` | boolean | não | habilita/desabilita a notificação por voz enviada para o seu cliente | — | false |
| `notifications.whatsappEnabledForCustomer` | boolean | não | habilita/desabilita a mensagem de WhatsApp para seu cliente | — | false |
| `notifications.scheduleOffset` | integer (int32) | não | Especifica quantos dias antes do vencimento a notificação deve se enviada. Para o evento  `PAYMENT_DUEDATE_WARNING` os valores aceitos são: `0`, `5`, `10`, `15` e `30` Para o evento `PAYMENT_OVERDUE` os valores aceitos são: `1`, `7`, `15` e `30` | [0,1,5,7,10,15,30] | 1 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | NotificationBatchUpdateResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Alterando notificações de um cliente](../guias/alterando-notificacoes-de-um-cliente.md)
- [Notificações padrões](../guias/notificacoes-padroes.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-notificacoes-existentes-em-lote)
