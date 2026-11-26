# Introdução - Notificações

# Conheça as Notificações

As notificações mantêm você e seus clientes informados sobre eventos das cobranças, como criação, vencimento, recebimento, atraso e alterações.

[Vídeo](https://www.youtube.com/watch?v=CqPOOPX1Sfk)

## Escolha como configurar

Cada cliente possui suas próprias configurações de notificação.

| Necessidade                                                   | Como seguir                                                                                              |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Utilizar a configuração criada automaticamente pelo Asaas     | [Consulte as notificações padrões](https://docs.asaas.com/docs/notificacoes-padroes)                     |
| Alterar canais, eventos ou momento de envio                   | [Altere as notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente) |
| Desabilitar todas as notificações de cobrança para um cliente | Utilize `notificationDisabled` no cadastro do cliente                                                    |

![](https://files.readme.io/8e09c0a-image.png)

## Canais de envio

O Asaas pode enviar notificações por:

* WhatsApp;
* e-mail;
* SMS;
* Correios;
* robô de voz.

Os canais disponíveis e habilitados dependem da configuração de cada notificação.

> Taxas são aplicadas no envio de notificações de cobrança. Confira os valores a [seção de Taxas no Minha conta](https://www.asaas.com/config/index?tab=fees).

> Para ativar notificações por voz (`phoneCallEnabledForCustomer: true`) é necessário que o cliente possua um telefone fixo ou móvel cadastrado.

## Desabilite todas as notificações de um cliente

Ao criar um cliente, envie:

```json id="87m4az"
{
  "notificationDisabled": true
}
```

Essa configuração desabilita o envio de notificações de cobrança para o cliente.

[Consulte o endpoint Criar novo cliente](https://docs.asaas.com/reference/criar-novo-cliente).

Se precisar manter as notificações ativas e alterar apenas eventos ou canais específicos, utilize as configurações individuais do cliente.

[Consulte como alterar notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente).

## Próximos passos

* [Consulte as notificações padrões](https://docs.asaas.com/docs/notificacoes-padroes)
* [Altere as notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente)
* [Consulte o endpoint Criar novo cliente](https://docs.asaas.com/reference/criar-novo-cliente)

Para informações sobre o produto de notificações, consulte a [Central de Ajuda do Asaas](https://ajuda.asaas.com/pt-BR/?q=NOTIFICA%C3%87%C3%95ES).

[Documentação oficial](https://docs.asaas.com/docs/notificacoes)
