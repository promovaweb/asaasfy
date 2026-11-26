# Shopify

# Integre o Asaas à Shopify

O Asaas disponibiliza três Apps de Pagamento para Shopify: **Boleto**, **Pix** e **Cartão de Crédito**.

Cada forma de pagamento possui um app próprio. Instale somente os apps necessários para o checkout da sua loja ou combine as três opções.

## Escolha o app de pagamento

| App                                                                              | Experiência no checkout                                                                                   | Quando utilizar                                                          |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [Boleto Asaas](https://docs.asaas.com/docs/boleto-shopify)                       | O comprador é direcionado para a fatura do Asaas para acessar a linha digitável ou baixar o boleto.       | Quando a loja precisa oferecer boleto bancário.                          |
| [Pix Asaas](https://docs.asaas.com/docs/pix-shopify)                             | O comprador é direcionado para a página de pagamento do Asaas para utilizar QR Code ou Pix Copia e Cola.  | Quando a loja precisa oferecer Pix diretamente no checkout.              |
| [Cartão de Crédito Asaas](https://docs.asaas.com/docs/cartao-de-credito-shopify) | O pagamento é concluído diretamente no checkout da Shopify, sem redirecionamento para uma página externa. | Quando a loja precisa aceitar cartão de crédito e oferecer parcelamento. |

O app de cartão de crédito permite configurar quantidade máxima de parcelas, até 12 vezes, e valor mínimo por parcela.

> ### Atenção
>
> Para utilizar Pix na Shopify, é necessário possuir uma chave Pix cadastrada na conta Asaas.
>
> Caso a conta não possua chave Pix cadastrada, a compensação das cobranças pode ocorrer de forma tardia, impactando a confirmação do pedido na Shopify.

## Antes de começar

Para configurar os Apps Asaas na Shopify:

* tenha uma conta Asaas e uma loja Shopify;
* informe uma chave de API de Produção em cada app instalado;
* informe uma chave de API de Sandbox caso queira realizar testes;
* configure o **Modo de teste** de acordo com o ambiente utilizado;
* para cartão de crédito, configure a forma de contato do cliente na Shopify exclusivamente como **e-mail**.

A chave de Sandbox é opcional. Quando o **Modo de teste** estiver ativado, o app utiliza a chave de Sandbox; quando estiver desativado, utiliza a chave de Produção.

Para as configurações compartilhadas entre os apps, consulte [Configurações gerais](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-gerais).

> ### Atenção
>
> A chave de API é exibida apenas uma vez no momento da criação.
>
> Armazene a chave em local seguro. Caso ela seja perdida, será necessário gerar uma nova chave.

## Como funciona a configuração

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Escolher o app de pagamento"] --> B["Instalar o app na Shopify"]
    B --> C["Configurar as chaves de API"]
    C --> D["Definir Produção ou Sandbox"]
    D --> E["Ajustar as configurações do app"]
    E --> F["Ativar o app"]
    F --> G["Realizar uma compra de teste"]
    G --> H["Disponibilizar no checkout"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E,F,G validacao
    class H sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

As etapas de instalação e as configurações específicas estão nas páginas de cada forma de pagamento.

## Próximos passos

* [Instale e configure o Boleto Asaas](https://docs.asaas.com/docs/boleto-shopify)
* [Instale e configure o Pix Asaas](https://docs.asaas.com/docs/pix-shopify)
* [Instale e configure o Cartão de Crédito Asaas](https://docs.asaas.com/docs/cartao-de-credito-shopify)
* [Consulte as configurações gerais da Shopify](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-gerais)
* [Consulte o FAQ da integração Shopify](https://docs.asaas.com/docs/d%C3%BAvidas-frequentes)

[Documentação oficial](https://docs.asaas.com/docs/shopify)
