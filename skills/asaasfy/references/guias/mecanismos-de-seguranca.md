# Mecanismos adicionais de segurança

Utilize os mecanismos abaixo para maior segurança em sua conta.

# Adicione camadas extras de segurança à sua integração

Além da chave de API, o Asaas oferece mecanismos adicionais para proteger o acesso à conta e as operações realizadas pela integração.

Recomendamos configurar pelo menos um deles e, sempre que possível, utilizar os dois em conjunto.

## Mecanismos disponíveis

| Mecanismo                         | Proteção oferecida                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| Whitelist de IPs                  | Restringe o uso da chave de API aos endereços IP autorizados                         |
| Autorização de saques por Webhook | Permite que sua aplicação aprove ou recuse operações de saque antes do processamento |

## Whitelist de IPs

A whitelist limita as requisições da API aos endereços IP cadastrados.

Requisições originadas de outros IPs são recusadas com `403 Forbidden`.

Mesmo que uma chave de API seja comprometida, requisições originadas de IPs não cadastrados serão recusadas.

[Configure a whitelist de IPs](https://docs.asaas.com/docs/whitelist-de-ips).

## Autorização de saques por Webhook

Esse mecanismo permite que sua aplicação valide operações de saída antes que sejam processadas pelo Asaas.

Após a solicitação, o Asaas envia um Webhook para o endpoint configurado. Sua aplicação deve verificar os dados e responder aprovando ou recusando a operação.

A operação será cancelada se sua aplicação responder com `REFUSED`, retornar uma resposta sem um status válido ou se a chamada ao webhook falhar três vezes consecutivas.

[Configure a autorização de saques por Webhook](https://docs.asaas.com/docs/mecanismo-para-validacao-de-saque-via-webhooks).

> Os mecanismos são complementares.
>
> A whitelist restringe a origem das requisições, enquanto o Webhook permite validar cada operação antes do processamento.

## Próximos passos

* [Configure a whitelist de IPs](https://docs.asaas.com/docs/whitelist-de-ips)
* [Configure a autorização de saques por Webhook](https://docs.asaas.com/docs/mecanismo-para-validacao-de-saque-via-webhooks)
* [Crie e gerencie suas chaves de API](https://docs.asaas.com/docs/chaves-de-api)

[Documentação oficial](https://docs.asaas.com/docs/mecanismos-de-seguranca)
