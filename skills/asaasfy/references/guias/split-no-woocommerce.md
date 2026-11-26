# Split no WooCommerce

Como configurar a realização de splits no Plugin Asaas para WooCommerce

# Configure Split no WooCommerce

Configure uma regra de Split no Plugin Asaas para distribuir automaticamente parte do valor das vendas entre outras carteiras Asaas.

A configuração é **global**: todas as novas cobranças criadas pelo Plugin utilizam a regra de Split definida.

## Antes de começar

Confirme que:

* o Plugin Asaas está instalado e conectado à sua conta;
* sua versão do Plugin suporta Split de Pagamento;
* você possui o `walletId` de cada conta que receberá parte do valor;
* definiu o percentual destinado a cada recebedor.

O Split está disponível no Plugin Asaas a partir da versão **2.2.0**.

[Consulte como recuperar o walletId](https://docs.asaas.com/reference/recuperar-walletid).

## Como funciona

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Configurar as carteiras"] --> B["Salvar a regra de Split"]
    B --> C["Cliente realiza a compra"]
    C --> D["Plugin cria a cobrança"]
    D --> E["Asaas aplica o Split"]
    E --> F["Validar os repasses"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E validacao
    class F sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

## 1. Acesse as configurações de pagamento

No painel administrativo do WordPress, acesse:

```text
WooCommerce > Configurações > Pagamentos
```

Selecione uma das formas de pagamento disponibilizadas pelo Plugin Asaas e localize a seção **Split**.

![Formas de pagamento disponíveis pelo Asaas](https://files.readme.io/16c9d304b69f71fb9b88a9be8287506790e6ba3c94335e9ff486f59528f24140-image.png)

> ### Importante
>
> Embora a configuração de Split esteja disponível nas opções das formas de pagamento, a regra aplicada pelo Plugin é global.

## 2. Defina a quantidade de carteiras

Na seção **Split**, informe quantas carteiras receberão parte do valor e salve a configuração.

![Seção de configuração de splits](https://files.readme.io/28063ed7c14ad155a5806978d2336d652824946ccc62f47424c722b86aa07775-image.png)

Após salvar, os campos de configuração dos recebedores serão exibidos.

## 3. Configure os recebedores

Preencha os dados de cada carteira:

| Campo              | Como preencher                                                      |
| ------------------ | ------------------------------------------------------------------- |
| **Carteira**       | Identifica a carteira configurada                                   |
| **Apelido**        | Nome utilizado para identificar a carteira nas notas do pedido      |
| **ID da Carteira** | Informe o `walletId` da conta que receberá o repasse                |
| **Porcentagem**    | Informe o percentual do valor líquido que será destinado à carteira |

O percentual é calculado sobre o **valor líquido** da cobrança, após as taxas aplicáveis.

![Tela com os splits já configurados](https://files.readme.io/f915d45f9990ec73fc107414a38fac9d5215587196fe227ee098474410e38a56-image.png)

> ### Atenção
>
> - A soma dos percentuais não pode ultrapassar 100%.
> - Informe um `walletId` válido para cada recebedor.
> - Pendências na conta de destino podem impedir a realização do Split.

## 4. Salve e valide a configuração

Salve a regra e realize uma compra de teste.

### Resultado esperado

A cobrança criada pelo Plugin deve conter a configuração de Split e distribuir os valores entre as carteiras definidas.

Quando o pedido utilizar Split, as informações da divisão também podem ser consultadas nas notas do pedido no WooCommerce.

> ### Observação
>
> Alterações na configuração são aplicadas às novas cobranças. Cobranças já criadas não são alteradas.

Para conferir a liquidação dos repasses, consulte [Splits pagos e recebidos pela interface](https://docs.asaas.com/docs/consulta-de-splits-via-interface).

## Próximos passos

* [Conheça as regras do Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos)
* [Recupere o walletId de uma conta](https://docs.asaas.com/reference/recuperar-walletid)
* [Consulte Splits pagos e recebidos](https://docs.asaas.com/docs/consulta-de-splits-via-interface)
* [Consulte o FAQ do WooCommerce](https://docs.asaas.com/docs/faq-woocommerce)
* [Consulte o FAQ do Split](https://docs.asaas.com/docs/faq-do-split)

[Documentação oficial](https://docs.asaas.com/docs/split-no-woocommerce)
