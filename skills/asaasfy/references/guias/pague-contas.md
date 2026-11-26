# Pague Contas

O Pague Contas permite integrar o pagamento de boletos ao seu sistema utilizando o saldo disponível na conta Asaas.

Esta seção reúne os conteúdos necessários para implementar o recurso, definir quando o pagamento será processado, acompanhar seu status e tratar falhas.

## Antes de implementar

Considere estes pontos na definição do fluxo:

* a conta precisa ter concluído a prova de vida;
* o boleto é identificado pela linha digitável;
* o pagamento pode ocorrer no mesmo dia ou ser agendado, conforme as regras aplicáveis;
* horários e condições de processamento variam conforme o tipo e o valor do boleto;
* o processamento possui estados intermediários e deve ser acompanhado preferencialmente por Webhooks;
* o Sandbox possui comportamento próprio para homologação e não realiza compensação financeira real.

As regras operacionais de horários e processamento podem mudar. Consulte as páginas específicas deste guia antes de implementar validações fixas na aplicação.

## Escolha o conteúdo conforme sua necessidade

| Se você precisa...                                           | Consulte                                                                                                       |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Entender como o Pague Contas funciona                        | [Introdução - Pague Contas](https://docs.asaas.com/docs/introdu%C3%A7%C3%A3o-2)                                |
| Decidir entre pagamento no mesmo dia e agendamento           | [Pagamento imediato x Pagamento agendado](https://docs.asaas.com/docs/pagamento-imediato-x-pagamento-agendado) |
| Validar horários, vencimento e outras condições do pagamento | [Regras importantes](https://docs.asaas.com/docs/regras-importantes)                                           |
| Interpretar o estado atual de um pagamento                   | [Status possíveis](https://docs.asaas.com/docs/status-poss%C3%ADveis)                                          |
| Tratar falhas e respostas de erro                            | [Erros e exceções comuns](https://docs.asaas.com/docs/mensagens-de-erro-comuns)                                |
| Homologar o fluxo antes de utilizar Produção                 | [Testando no Sandbox](https://docs.asaas.com/docs/testando-no-sandbox)                                         |
| Revisar o tratamento técnico da integração                   | [Boas práticas gerais](https://docs.asaas.com/docs/boas-pr%C3%A1ticas-gerais)                                  |

## Acompanhe o processamento por Webhooks

O pagamento pode passar por diferentes estados após sua criação.

Utilize os [Eventos para Pague Contas](https://docs.asaas.com/docs/webhook-para-pague-contas) para atualizar sua aplicação quando ocorrerem mudanças no processamento.

Prefira Webhooks a consultas periódicas da API. Use consultas GET quando precisar recuperar o estado atual de uma operação de forma pontual ou consultar o histórico.

## Regras operacionais do produto

Horários-limite e condições de processamento dependem do tipo e do valor do boleto.

A documentação técnica detalha como esses cenários devem ser tratados na integração. Para consultar também as regras operacionais vigentes do produto, acesse a [Central de Ajuda do Pague Contas](https://central.ajuda.asaas.com/hc/pt-br/sections/32060104043291-Pague-Contas).

## Próximos passos

* [Entenda o funcionamento do Pague Contas](https://docs.asaas.com/docs/introdu%C3%A7%C3%A3o-2)
* [Compare pagamento imediato e agendado](https://docs.asaas.com/docs/pagamento-imediato-x-pagamento-agendado)
* [Consulte as regras importantes](https://docs.asaas.com/docs/regras-importantes)
* [Conheça os eventos para Pague Contas](https://docs.asaas.com/docs/webhook-para-pague-contas)
* [Teste a integração no Sandbox](https://docs.asaas.com/docs/testando-no-sandbox)

[Documentação oficial](https://docs.asaas.com/docs/pague-contas)
