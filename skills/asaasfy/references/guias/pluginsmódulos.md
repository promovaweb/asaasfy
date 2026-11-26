# Plugins/Módulos/Parceiros

Escolha e configure plugins, módulos e parceiros disponíveis para integrar o Asaas a plataformas de e-commerce, automação e gestão.

# Escolha uma integração pronta

Use esta seção para conectar o Asaas a plataformas de e-commerce, automação e gestão sem desenvolver toda a integração diretamente pela API.

Escolha a ferramenta que já faz parte da sua operação e acesse a documentação específica para consultar requisitos, instalação, configuração e testes.

## Integração pronta ou API?

| Necessidade                                                                                                 | Caminho recomendado                       |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Sua plataforma possui uma integração disponível nesta seção e o fluxo padrão atende à operação              | Utilize a integração pronta               |
| Você precisa de regras próprias, recursos não suportados pela integração ou integração com outra plataforma | Implemente diretamente com a API do Asaas |

## Integrações disponíveis

### E-commerce e pagamentos

| Plataforma                                               | Quando utilizar                                                                                                   |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [Shopify](https://docs.asaas.com/docs/shopify)           | Para receber por boleto, Pix ou cartão de crédito na Shopify utilizando os Apps de Pagamento do Asaas.            |
| [WooCommerce](https://docs.asaas.com/docs/woocommerce-1) | Para processar pagamentos no WooCommerce e utilizar recursos como parcelamento, assinaturas e Split de pagamento. |
| [Nuvemshop](https://docs.asaas.com/docs/nuvemshop)       | Para utilizar o Asaas como gateway de pagamentos da Nuvemshop com Pix, boleto e cartão de crédito.                |
| [Magento](https://docs.asaas.com/docs/magento)           | Para processar pagamentos por Pix, boleto e cartão de crédito em lojas Magento 2.3 ou 2.4.                        |

### Automação entre sistemas

| Plataforma                                          | Quando utilizar                                                                                                |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [Pluga](https://docs.asaas.com/docs/pluga)          | Para criar automações entre o Asaas e planilhas, CRMs, ERPs e outras ferramentas por meio de gatilhos e ações. |
| [Make/Integromat](https://docs.asaas.com/docs/make) | Para criar cenários de automação que consultam, processam e enviam dados entre o Asaas e outros sistemas.      |
| [n8n](https://docs.asaas.com/docs/n8n)              | Para criar workflows utilizando o nó oficial do Asaas no n8n.                                                  |

### Checkout e gestão de vendas

| Plataforma                                                             | Quando utilizar                                                                                             |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [Digital Manager Guru](https://docs.asaas.com/docs/digitalmanagerguru) | Para processar vendas avulsas e assinaturas pelo Checkout Guru e utilizar recursos como Split de pagamento. |

### Emissão de NF-e no WooCommerce

| Integração                                                                                         | Quando utilizar                                                                                              |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [Emissor NF-e para WooCommerce - BaseERP](https://docs.asaas.com/docs/emissor-nf-para-woocommerce) | Para conectar pedidos do WooCommerce ao Base ERP e utilizar os produtos da loja no fluxo de emissão de NF-e. |

## Antes de configurar

Os requisitos variam conforme a integração escolhida. Consulte a página específica antes de iniciar a instalação.

Dependendo da ferramenta, você poderá precisar de:

* uma conta ativa na plataforma integrada;
* uma conta Asaas;
* uma chave de API;
* credenciais específicas de Sandbox ou Produção;
* plugins, módulos ou extensões adicionais.

Não reutilize uma configuração de Sandbox em Produção. Quando a integração utilizar uma chave de API do Asaas, use a credencial correspondente ao ambiente configurado.

## Próximos passos

Escolha a integração na tabela acima e siga a documentação específica da ferramenta.

Se sua integração utilizar a API do Asaas:

* [Crie e gerencie suas chaves de API](https://docs.asaas.com/docs/chaves-de-api)
* [Teste sua integração no Sandbox](https://docs.asaas.com/docs/sandbox)
* [Consulte a API Reference](https://docs.asaas.com/reference/criar-nova-cobranca)

[Documentação oficial](https://docs.asaas.com/docs/pluginsmódulos)
