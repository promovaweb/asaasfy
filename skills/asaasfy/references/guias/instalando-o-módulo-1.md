# Instalando o módulo

Como usar o Asaas no Magento

# Instale o módulo Asaas no Magento

Instale o módulo oficial do Asaas para disponibilizar pagamentos por Pix, boleto bancário e cartão de crédito em lojas Magento.

Após concluir a instalação, configure o ambiente, a API Key, os meios de pagamento e o Webhook na etapa de [Configurações iniciais](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-iniciais-1).

## Antes de começar

Confirme que o ambiente atende aos requisitos:

| Requisito | Compatibilidade                                                                     |
| --------- | ----------------------------------------------------------------------------------- |
| Magento   | `2.3.x` ou `2.4.x`                                                                  |
| PHP       | `7.1.x` ou superior, respeitando a versão mínima exigida pela sua versão do Magento |

Você também precisa:

* de acesso ao servidor da aplicação;
* de permissão para executar comandos do Magento;
* de suporte à instalação via Composer ou pelo diretório `app/code`;
* de um backup antes de alterar a loja.

> ### Importante
>
> Recomenda-se realizar a instalação inicialmente em ambiente de homologação e somente depois replicar as alterações em produção.

## Escolha a forma de instalação

O módulo pode ser instalado pelo Adobe Commerce Marketplace, pelo Composer ou diretamente pelo repositório oficial do Asaas.

### Adobe Commerce Marketplace

> ### Através do Adobe Commerce Marketplace

Acesse o [Asaas Payment no Adobe Commerce Marketplace](https://commercemarketplace.adobe.com/asaas-module-magento2.html) e adicione a extensão à sua conta.

Depois, siga o processo de instalação de extensões definido pela Adobe:

[Consulte o guia de instalação de extensões do Adobe Commerce](https://experienceleague.adobe.com/pt-br/docs/commerce-operations/installation-guide/tutorials/extensions).

### Composer

> ### Através do repositório Asaas ($git clone)

Instale o pacote:

```bash
composer require asaas/module-magento2
```

Durante o processo, o Magento poderá solicitar as credenciais utilizadas para acesso aos pacotes.

Depois da instalação, execute:

```bash
php bin/magento setup:upgrade
php bin/magento setup:static-content:deploy
```

Se sua loja utiliza conteúdo estático específico para `pt_BR`, execute:

```bash
php bin/magento setup:static-content:deploy pt_BR
```

### Repositório oficial

> ### Instalar usando o Github

Utilize o [repositório oficial do módulo Magento](https://github.com/asaasdev/asaas-magento-2).

1. Baixe ou clone o repositório.
2. Posicione o módulo em:

```text
app/code/Asaas/Magento2
```

3. Confirme se a estrutura de diretórios está correta.
4. Execute:

```bash
bin/magento setup:upgrade
```

5. Compile as dependências:

```bash
bin/magento setup:di:compile
```

6. Gere o conteúdo estático:

```bash
bin/magento setup:static-content:deploy -f
```

7. Limpe o cache:

```bash
bin/magento cache:clean
```

## Valide a instalação

Após concluir os comandos, acesse o painel administrativo do Magento:

**Lojas > Configuração > Vendas > Formas de Pagamento**

Confirme se **Asaas pagamentos** aparece entre os meios de pagamento disponíveis.

A presença dessa configuração confirma que o módulo foi carregado pelo Magento. A integração ainda precisa ser configurada antes de processar cobranças.

## Da instalação ao primeiro pagamento

```mermaid id="b5k9xr"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Instalar o módulo"] --> B["Configurar ambiente e API Key"]
    B --> C["Habilitar formas de pagamento"]
    C --> D["Realizar compra de teste"]
    D --> E["Confirmar o pagamento"]
    E --> F["Receber Webhook"]
    F --> G["Atualizar pedido no Magento"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E,F validacao
    class G sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

A configuração da API Key, ambiente, formas de pagamento e URL de Webhook é feita na próxima etapa.

## Erros comuns na instalação

### O módulo não aparece no Magento

Verifique se:

* o diretório está em `app/code/Asaas/Magento2`, quando a instalação for manual;
* `setup:upgrade` foi executado após a instalação;
* a compilação foi concluída sem erro;
* o cache do Magento foi limpo.

Após corrigir, acesse novamente **Lojas > Configuração > Vendas > Formas de Pagamento**.

### O módulo parou de funcionar após atualizar o Magento

Valide a compatibilidade em um ambiente de homologação antes de aplicar a atualização em Produção.

Se necessário, revise a instalação e execute novamente os comandos de upgrade, compilação, deploy de conteúdo estático e limpeza de cache.

## Próximos passos

* [Configure o módulo Asaas](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-iniciais-1)
* [Consulte o FAQ do Magento](https://docs.asaas.com/docs/faq-magento)
* [Volte à visão geral da integração](https://docs.asaas.com/docs/magento)

[Documentação oficial](https://docs.asaas.com/docs/instalando-o-módulo-1)
