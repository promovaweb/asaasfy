# Nuvemshop

O que é a Nuvemshop?

![](https://files.readme.io/415433c-image.png)

  

# Integre o Asaas à Nuvemshop

Use a integração oficial do Asaas para processar pagamentos da sua loja Nuvemshop por **Pix, boleto bancário e cartão de crédito**, sem desenvolver uma integração própria.

O módulo utiliza checkout transparente e mantém os pedidos da Nuvemshop sincronizados automaticamente com as alterações dos pagamentos no Asaas.

## O que a integração suporta

| Recurso                     | Disponibilidade |
| --------------------------- | --------------- |
| Pix                         | ✅               |
| Boleto bancário             | ✅               |
| Cartão de crédito à vista   | ✅               |
| Cartão de crédito parcelado | ✅               |
| Cartão de débito            | ❌               |
| Cobranças recorrentes       | ❌               |
| Sandbox                     | ❌               |

> ### Importante
>
> Atualmente, pagamentos via cartão de débito e cobranças recorrentes não são suportados pela integração com a Nuvemshop.

O parcelamento está disponível somente para **cartão de crédito**.

## Antes de instalar

Confirme que:

* sua loja Nuvemshop está ativa;
* a loja utiliza, no mínimo, o plano **Essencial**;
* você possui acesso administrativo à loja;
* você possui uma conta Asaas de Produção ou realizará a abertura durante a instalação do módulo.

> ### Atenção
>
> A integração com a Nuvemshop não possui suporte ao ambiente Sandbox.
>
> Utilize uma API Key da conta de Produção e realize compras de teste controladas, com valores baixos, antes de disponibilizar os meios de pagamento aos clientes.

## Como funciona

```mermaid id="z4j8np"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Instalar o módulo Asaas"] --> B["Conectar a conta de Produção"]
    B --> C["Configurar os meios de pagamento"]
    C --> D["Realizar uma compra de teste"]
    D --> E["Processar o pagamento no Asaas"]
    E --> F["Receber atualização por Webhook"]
    F --> G["Atualizar o pedido na Nuvemshop"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E,F validacao
    class G sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

A comunicação necessária para sincronizar os pedidos é configurada automaticamente durante a instalação. Não é necessário implementar polling para acompanhar as mudanças dos pagamentos.

## O que pode ser configurado

Após instalar o módulo, você pode definir regras como:

* vencimento do boleto;
* período de expiração do Pix;
* quantidade máxima de parcelas no cartão;
* juros por quantidade de parcelas;
* valor mínimo por parcela;
* descontos para Pix, boleto e cartão de crédito.

As configurações detalhadas ficam em [Configurações iniciais](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-iniciais).

## Escolha por onde continuar

### Ainda não instalou o módulo?

Siga para [Instalando o módulo](https://docs.asaas.com/docs/instalando-o-m%C3%B3dulo).

Essa etapa conecta a loja à conta Asaas de Produção e permite informar a API Key.

### Já instalou e quer ajustar o checkout?

Siga para [Configurações iniciais](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-iniciais).

Configure parcelamento, juros, descontos, vencimento do boleto e expiração do Pix.

### Precisa consultar limitações ou comportamentos específicos?

Consulte o [FAQ - Nuvemshop](https://docs.asaas.com/docs/faq).

## Próximos passos

* [Instale o módulo Asaas](https://docs.asaas.com/docs/instalando-o-m%C3%B3dulo)
* [Configure os meios de pagamento](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-iniciais)
* [Consulte o FAQ da Nuvemshop](https://docs.asaas.com/docs/faq)

[Documentação oficial](https://docs.asaas.com/docs/nuvemshop)
