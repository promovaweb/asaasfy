# Formas de cobrança

Entenda quando usar cobrança avulsa, parcelada ou recorrente e quais regras aplicar em cada forma de pagamento.

# Escolha a forma de cobrança no WooCommerce

Defina como sua loja cobrará cada venda antes de configurar os meios de pagamento no Plugin Asaas.

Você pode utilizar **cobrança avulsa**, **parcelamento** ou **cobrança recorrente**. A disponibilidade de Boleto, Pix e Cartão de Crédito depende do modelo escolhido.

> ### Como escolher?
>
> Antes de configurar sua loja, defina se a venda será realizada em uma única cobrança, parcelada ou recorrente. Essa decisão impacta diretamente a experiência do cliente durante o checkout.

## Compare as formas de cobrança

| Forma de cobrança          | Quando utilizar                                    | Formas de pagamento             | Limite                              |
| -------------------------- | -------------------------------------------------- | ------------------------------- | ----------------------------------- |
| **Cobrança avulsa**        | Compras únicas                                     | Boleto, Pix e Cartão de Crédito | —                                   |
| **Parcelamento no Cartão** | Dividir uma compra em parcelas no cartão           | Cartão de Crédito               | Até **12x**                         |
| **Parcelamento no Boleto** | Gerar diferentes boletos para uma compra parcelada | Boleto                          | Até **60x**                         |
| **Cobrança recorrente**    | Mensalidades, planos e assinaturas                 | Boleto e Cartão de Crédito      | Conforme configuração da assinatura |

### Compatibilidade

| Forma de cobrança |   Boleto  |      Pix      | Cartão de Crédito |
| ----------------- | :-------: | :-----------: | :---------------: |
| Avulsa            |     ✅     |       ✅       |         ✅         |
| Parcelada         | ✅ Até 60x |       ❌       |     ✅ Até 12x     |
| Recorrente        |     ✅     | ⚠️ Via boleto |         ✅         |

> ### Pagamento de assinaturas via Pix
>
> As assinaturas não possuem **Pix** como forma de pagamento direta.
>
> Caso deseje que o cliente pague utilizando Pix, configure a assinatura com **Boleto**. O boleto gerado pelo Asaas exibirá um **QR Code Pix**, permitindo que o pagamento seja realizado utilizando essa modalidade.

## Entenda cada modelo

### Cobrança avulsa

Utilize para uma compra ou serviço pago uma única vez.

A cobrança pode utilizar **Boleto, Pix ou Cartão de Crédito**.

### Parcelamento

Utilize quando o valor da compra será dividido em parcelas.

O Plugin Asaas suporta:

* **Cartão de Crédito:** até 12 parcelas;
* **Boleto:** até 60 parcelas.

Pix não está disponível como forma de pagamento parcelada.

As regras de quantidade de parcelas, valor mínimo e juros são configuradas em [Formas de pagamentos](https://docs.asaas.com/docs/forma-de-pagamento).

### Cobrança recorrente

Utilize para mensalidades, planos, clubes de assinatura e outros pagamentos periódicos.

As cobranças recorrentes dependem do **WooCommerce Subscriptions** e podem utilizar:

* Boleto Bancário;
* Cartão de Crédito;
* Pix indiretamente, por meio do QR Code disponível no boleto.

Para configurar esse fluxo, consulte [Assinaturas no WooCommerce](https://docs.asaas.com/docs/assinaturas-no-woocommerce).

## Fluxo de configuração

```mermaid id="k6s8vu"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Escolher a forma de cobrança"] --> B["Definir as formas de pagamento"]
    B --> C["Configurar o parcelamento, se aplicável"]
    C --> D["Configurar assinaturas, se aplicável"]
    D --> E["Realizar compras no Sandbox"]
    E --> F["Validar pagamentos e pedidos"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E validacao
    class F sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

> ### Importante
>
> O tipo de cobrança define apenas como os pagamentos serão gerados. As regras de parcelamento, notificações e Webhooks continuam sendo configuradas normalmente no Plugin Asaas.

As alterações realizadas na forma de cobrança afetam novas compras. Pedidos já criados não são alterados automaticamente.

## Exemplos

| Cenário                     | Forma de cobrança      |
| --------------------------- | ---------------------- |
| Venda de um produto físico  | Cobrança avulsa        |
| Notebook parcelado em 10x   | Parcelamento no Cartão |
| Curso parcelado em boletos  | Parcelamento no Boleto |
| Academia, SaaS ou streaming | Cobrança recorrente    |

> ### Recomendações
>
> - Valide os limites de parcelamento antes de disponibilizar a loja.
> - Apresente ao cliente a quantidade de parcelas e os juros aplicados durante o checkout.
> - Utilize cobranças recorrentes apenas para produtos ou serviços contínuos.
> - Guarde o identificador retornado pelo Asaas para facilitar consultas, conciliação e suporte.
> - Sempre realize compras de teste após alterar regras de parcelamento ou recorrência.

## Acompanhe as atualizações por Webhook

O Plugin Asaas utiliza Webhooks para manter os pedidos sincronizados com as alterações das cobranças.

Para acompanhar confirmações, vencimentos, estornos e outras mudanças relevantes, utilize a sincronização por Webhook em vez de consultas periódicas.

[Consulte os Webhooks do WooCommerce](https://docs.asaas.com/docs/webhooks).

> ### Continue a configuração
>
> Depois de definir a forma de cobrança, consulte também:
>
> - **Forma de pagamento**
> - **Assinaturas**
> - **Webhooks**
> - **Configurações iniciais**
> - **Erros comuns**

## Próximos passos

* [Configure as formas de pagamento](https://docs.asaas.com/docs/forma-de-pagamento)
* [Configure assinaturas no WooCommerce](https://docs.asaas.com/docs/assinaturas-no-woocommerce)
* [Consulte os Webhooks do WooCommerce](https://docs.asaas.com/docs/webhooks)
* [Revise as configurações iniciais](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-iniciais-copy)
* [Consulte os erros comuns](https://docs.asaas.com/docs/erros-comuns)

[Documentação oficial](https://docs.asaas.com/docs/formas-de-cobrança)
