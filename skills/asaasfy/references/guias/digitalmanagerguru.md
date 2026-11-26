# Digital Manager Guru

Use o Asaas como processador de pagamentos do Checkout Guru para vendas avulsas e assinaturas.

A integração também permite utilizar parcelamento no cartão de crédito e Split de Pagamentos para comissionar participantes da venda.

## O que a integração permite

| Recurso                 | Disponibilidade |
| ----------------------- | --------------- |
| Pix                     | ✅               |
| Boleto bancário         | ✅               |
| Cartão de crédito       | ✅               |
| Parcelamento no cartão  | ✅               |
| Vendas avulsas          | ✅               |
| Assinaturas recorrentes | ✅               |
| Split de Pagamentos     | ✅               |

O Split pode ser utilizado em operações com afiliados, coprodutores e outros participantes comissionados, conforme as regras configuradas na Guru.

> ### Atenção
>
> Atualmente, não é possível conectar mais de uma conta Guru à mesma conta Asaas.

## Antes de começar

Para configurar a integração, tenha:

* uma conta Asaas ativa;
* uma conta na Digital Manager Guru;
* uma API Key de Produção do Asaas.

Se ainda não possui a credencial, consulte [Chaves de API](https://docs.asaas.com/docs/chaves-de-api).

Os produtos e ofertas serão configurados na Guru depois da ativação da integração.

## Como funciona

```mermaid id="8fv2kx"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Acessar a conta Asaas"] --> B["Gerar API Key de Produção"]
    B --> C["Configurar a integração na Guru"]
    C --> D["Cadastrar produtos e ofertas"]
    D --> E["Vincular a oferta ao Asaas"]
    E --> F["Divulgar o checkout"]
    F --> G["Receber pagamentos"]
    G --> H["Gerenciar vendas e assinaturas"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E,F,G validacao
    class H sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

A Guru utiliza a conta Asaas configurada para processar os pagamentos realizados pelo Checkout Guru.

A gestão de produtos, ofertas, formas de pagamento, parcelamento, descontos, assinaturas e comissões é realizada na Guru.

## Quando utilizar

Considere esta integração quando sua operação utiliza o Checkout Guru para:

* vender produtos físicos ou digitais;
* processar vendas avulsas;
* operar assinaturas;
* trabalhar com afiliados ou coprodutores;
* utilizar uma integração pronta em vez de desenvolver diretamente com a API do Asaas.

Se sua operação precisa controlar diretamente regras, payloads e fluxos da API, considere uma integração própria com o Asaas.

## Configure a integração

A página [Introdução - Guru](https://docs.asaas.com/docs/digital-manager-guru) concentra a implementação da integração, incluindo:

* geração e configuração da API Key;
* ativação do Asaas na Guru;
* prazos de Pix e boleto;
* notificações ao comprador;
* configuração de produtos e ofertas;
* parcelamento e descontos;
* geração do link de checkout;
* Split de Pagamentos.

## Próximos passos

* [Configure a integração com a Guru](https://docs.asaas.com/docs/digital-manager-guru)
* [Crie e gerencie suas chaves de API](https://docs.asaas.com/docs/chaves-de-api)

[Documentação oficial](https://docs.asaas.com/docs/digitalmanagerguru)
