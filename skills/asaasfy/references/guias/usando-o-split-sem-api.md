# Usando o split sem API

Escolha uma integração sem código para configurar o split de pagamentos do Asaas por plugin ou conector.

# Use Split sem desenvolver uma integração própria

O Split é processado pela API do Asaas, mas você pode configurá-lo por meio de plugins e plataformas de automação sem desenvolver uma integração própria.

Escolha a opção de acordo com o sistema utilizado na sua operação.

## Escolha a integração

| Cenário                                                               | Opção                                                                          |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Sua loja utiliza WooCommerce                                          | [Split no WooCommerce](https://docs.asaas.com/docs/split-no-woocommerce)       |
| Você quer criar automações entre o Asaas, planilhas e outros sistemas | [Split na Pluga](https://docs.asaas.com/docs/split-no-pluga)                   |
| Você utiliza cenários e módulos do Make                               | [Make/Integromat](https://docs.asaas.com/docs/make)                            |
| Você precisa controlar diretamente payloads e regras de negócio       | [Split de Pagamentos via API](https://docs.asaas.com/docs/split-de-pagamentos) |

## Antes de começar

Independentemente da ferramenta escolhida:

* os recebedores precisam possuir contas Asaas;
* defina quais contas receberão parte do valor;
* defina a regra de divisão permitida pela integração utilizada;
* configure a divisão antes da criação da cobrança que deverá possuir Split.

Dependendo da ferramenta, o recebedor poderá ser informado por `walletId` ou selecionado entre subcontas disponíveis.

> ### Importante
>
> Utilizar um plugin ou plataforma de automação não altera as regras do Split de Pagamentos.
>
> Regras de cálculo, valor líquido, recebedores e demais comportamentos continuam seguindo as definições do Asaas.

[Consulte as regras do Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos).

## WooCommerce

Utilize esta opção quando as cobranças forem criadas pelo Plugin Asaas para WooCommerce.

A configuração do Split é realizada no painel do WooCommerce e aplicada às cobranças criadas pelo plugin conforme a regra configurada.

[Configure o Split no WooCommerce](https://docs.asaas.com/docs/split-no-woocommerce).

## Pluga

Utilize a Pluga quando quiser criar cobranças com Split a partir de automações conectadas a planilhas ou outros sistemas.

A automação pode trabalhar com subcontas cadastradas ou `walletId`, conforme o fluxo configurado.

[Configure o Split na Pluga](https://docs.asaas.com/docs/split-no-pluga).

## Make

O Make permite criar cenários que executam operações no Asaas, incluindo cobranças com Split.

Dependendo do fluxo, podem ser utilizados módulos disponíveis na integração ou chamadas à API do Asaas.

[Consulte a integração com Make](https://docs.asaas.com/docs/make).

## Quando utilizar a API diretamente

Prefira uma integração própria quando precisar de:

* regras customizadas para definir os recebedores ou valores;
* controle direto sobre criação e atualização das cobranças;
* recursos de Split não disponíveis na ferramenta escolhida;
* tratamento próprio de validações, erros e conciliação.

Nesse caso, siga o guia correspondente ao tipo de cobrança:

* [Split em cobranças avulsas](https://docs.asaas.com/docs/split-em-cobrancas-avulsas)
* [Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos)
* [Split em assinaturas](https://docs.asaas.com/docs/split-em-assinaturas)

## Valide a configuração

Após configurar a integração, crie uma cobrança de teste e confirme:

1. se o Split foi aplicado à cobrança;
2. se os recebedores estão corretos;
3. se os valores correspondem à regra configurada.

Você pode acompanhar Splits pagos e recebidos pela aplicação Asaas.

[Consulte Splits pela interface](https://docs.asaas.com/docs/consulta-de-splits-via-interface).

## Próximos passos

* [Configure o Split no WooCommerce](https://docs.asaas.com/docs/split-no-woocommerce)
* [Configure o Split na Pluga](https://docs.asaas.com/docs/split-no-pluga)
* [Consulte a integração com Make](https://docs.asaas.com/docs/make)
* [Conheça as regras do Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos)
* [Consulte Splits pela interface](https://docs.asaas.com/docs/consulta-de-splits-via-interface)
* [Consulte o FAQ do Split](https://docs.asaas.com/docs/faq-do-split)

[Documentação oficial](https://docs.asaas.com/docs/usando-o-split-sem-api)
