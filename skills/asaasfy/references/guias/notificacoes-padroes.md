# Notificações padrões

# Entenda as notificações padrões

Ao cadastrar um cliente, o Asaas cria automaticamente um conjunto de notificações para acompanhar o ciclo das cobranças.

Cada notificação possui um `id` próprio e pode ser posteriormente configurada para alterar canais, destinatários ou momento de envio.

## Notificações criadas automaticamente

Por padrão, todas são criadas com `enabled: true` e `deleted: false`.

O WhatsApp fica desabilitado em todas as configurações iniciais.

| Notificação                   | `event`                   | `scheduleOffset` | Envio padrão                                     |
| ----------------------------- | ------------------------- | ---------------: | ------------------------------------------------ |
| Cobrança criada               | `PAYMENT_CREATED`         |              `0` | Cliente: e-mail e SMS                            |
| Dia do vencimento             | `PAYMENT_DUEDATE_WARNING` |              `0` | Cliente: e-mail e SMS                            |
| Cobrança recebida             | `PAYMENT_RECEIVED`        |              `0` | Cliente: e-mail e SMS; provedor: e-mail          |
| Linha digitável no vencimento | `SEND_LINHA_DIGITAVEL`    |              `0` | Cliente: e-mail e SMS                            |
| Cobrança vencida              | `PAYMENT_OVERDUE`         |              `0` | Cliente: e-mail, SMS e ligação; provedor: e-mail |
| 7 dias após o vencimento      | `PAYMENT_OVERDUE`         |              `7` | Cliente: e-mail, SMS e ligação                   |
| 10 dias antes do vencimento   | `PAYMENT_DUEDATE_WARNING` |             `10` | Cliente: e-mail e SMS                            |
| Cobrança atualizada           | `PAYMENT_UPDATED`         |              `0` | Cliente: e-mail e SMS                            |

### Cobrança criada

`PAYMENT_CREATED` é enviada quando a cobrança é criada, exceto para cobranças geradas por assinaturas.

### Linha digitável

`SEND_LINHA_DIGITAVEL` é enviada no vencimento quando a fatura ou o boleto ainda não tiver sido visualizado pelo cliente.

### Cobrança atualizada

`PAYMENT_UPDATED` é enviada quando o valor ou a data de vencimento da cobrança é alterado.

## Entenda o `scheduleOffset`

Um mesmo evento pode possuir mais de uma notificação.

Por exemplo, `PAYMENT_DUEDATE_WARNING` é criado com:

* `scheduleOffset: 0` para o dia do vencimento;
* `scheduleOffset: 10` para 10 dias antes do vencimento.

O mesmo ocorre com `PAYMENT_OVERDUE`:

* `scheduleOffset: 0` para o aviso quando a cobrança vence sem pagamento;
* `scheduleOffset: 7` para o aviso periódico após o vencimento enquanto a cobrança continuar sem pagamento.

Cada configuração possui seu próprio `id`, mesmo quando utiliza o mesmo `event`.

Exemplo:

```json
{
  "object": "notification",
  "id": "not_EDaloT543tss",
  "customer": "cus_Y4AEif5zrMGK",
  "enabled": true,
  "emailEnabledForProvider": false,
  "smsEnabledForProvider": false,
  "emailEnabledForCustomer": true,
  "smsEnabledForCustomer": true,
  "phoneCallEnabledForCustomer": true,
  "whatsappEnabledForCustomer": false,
  "event": "PAYMENT_OVERDUE",
  "scheduleOffset": 7,
  "deleted": false
}
```

## Consulte as notificações do cliente

Os IDs apresentados nesta página são exemplos. Consulte as notificações do cliente para obter os identificadores criados para ele:

```http
GET /v3/customers/{id}/notifications
```

[Consulte o endpoint Recuperar notificações de um cliente](https://docs.asaas.com/reference/recuperar-notificacoes-de-um-cliente).

As notificações são criadas pelo Asaas e possuem estrutura fixa. Você pode alterar as configurações existentes, mas não criar ou excluir tipos de notificação pela API.

Para personalizar canais, destinatários ou momento de envio, consulte [Alterando notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente).

## Próximos passos

* [Altere as notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente)
* [Recupere as notificações de um cliente](https://docs.asaas.com/reference/recuperar-notificacoes-de-um-cliente)
* [Volte para a Introdução de Notificações](https://docs.asaas.com/docs/notificacoes)

[Documentação oficial](https://docs.asaas.com/docs/notificacoes-padroes)
