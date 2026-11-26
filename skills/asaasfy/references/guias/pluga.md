# Pluga

O que é a Pluga?

![](https://files.readme.io/ea991e0-image.png)

  

Use a Pluga para conectar o Asaas a outras ferramentas e automatizar processos sem desenvolver uma integração própria.

As automações podem enviar dados para o Asaas, como na criação de cobranças, ou utilizar informações do Asaas em planilhas, CRMs, ERPs e outras ferramentas compatíveis.

[Vídeo](https://www.youtube.com/watch?v=poXikBcWPBo)

## Como funciona

As automações da Pluga são baseadas em um **gatilho**, que inicia o fluxo, e uma **ação**, executada na ferramenta de destino.

```mermaid id="k7m4zp"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Evento na ferramenta de origem"] --> B["Pluga identifica o gatilho"]
    B --> C["Mapear os dados"]
    C --> D["Executar a ação"]
    D --> E["Atualizar a ferramenta de destino"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D validacao
    class E sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Alguns exemplos:

| Origem                                     | Ação                                           |
| ------------------------------------------ | ---------------------------------------------- |
| Nova venda em outra ferramenta             | Criar uma cobrança no Asaas                    |
| Mudança de status de uma cobrança no Asaas | Enviar os dados para outra ferramenta          |
| Cobrança recebida no Asaas                 | Registrar os dados em uma planilha             |
| Evento financeiro no Asaas                 | Notificar um time em uma ferramenta compatível |

A disponibilidade de cada gatilho, ação e campo depende do modelo oferecido pela Pluga.

## Quando usar Pluga ou API

| Necessidade                                                    | Abordagem                                     |
| -------------------------------------------------------------- | --------------------------------------------- |
| Automatizar um fluxo disponível sem desenvolver código         | **Pluga**                                     |
| Conectar o Asaas a uma ferramenta já suportada pela Pluga      | **Pluga**                                     |
| Criar cobranças a partir de planilhas, CRMs ou outros sistemas | **Pluga**, se existir um modelo compatível    |
| Configurar Split sem desenvolver uma integração própria        | **Pluga**, quando o modelo oferecer o recurso |
| Implementar regras de negócio específicas                      | **API do Asaas**                              |
| Controlar filas, logs, retentativas e idempotência             | **API do Asaas**                              |
| Processar alto volume com arquitetura própria                  | **API do Asaas**                              |
| Utilizar recursos não disponíveis nos modelos da Pluga         | **API do Asaas**                              |

Antes de escolher a Pluga, confirme se o conector possui o gatilho, a ação e os campos necessários para sua operação.

## Antes de criar uma automação

Você precisará de:

* uma conta ativa no Asaas;
* uma conta na Pluga;
* acesso à ferramenta que será conectada;
* permissão para utilizar uma chave de API da conta Asaas;
* definição do evento que iniciará a automação;
* definição dos dados que serão enviados entre as ferramentas.

> ### Atenção
>
> A chave de API permite realizar operações na conta Asaas.
>
> Armazene e utilize essa credencial com segurança. Evite compartilhá-la em canais abertos, planilhas públicas, mensagens ou locais sem controle de acesso.

Sempre que possível, utilize uma chave identificável para a integração, como `Chave API - Pluga`.

## Entrada e saída de dados

O Asaas pode atuar como origem ou destino da automação.

| Direção              | Exemplo                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------- |
| **Entrada no Asaas** | Criar uma cobrança a partir de uma venda, formulário, planilha ou registro de outro sistema |
| **Saída do Asaas**   | Enviar informações de cobranças para uma planilha, CRM, ERP ou ferramenta de comunicação    |

Os campos necessários dependem da automação escolhida.

> ### Importante
>
> Os campos disponíveis para mapeamento podem variar conforme o modelo de automação selecionado na Pluga.
>
> Antes de ativar o fluxo, revise se todos os campos obrigatórios para a ação desejada foram preenchidos corretamente.

Quando a automação criar registros no Asaas, utilize um identificador da origem, como número do pedido ou ID da venda, sempre que o modelo permitir. Isso facilita a conciliação e ajuda a identificar reprocessamentos.

## Escolha por onde continuar

### Quero criar minha primeira automação

Consulte [Introdução - Pluga](https://docs.asaas.com/docs/introdu%C3%A7%C3%A3o).

Essa página apresenta os pré-requisitos, componentes da automação, mapeamento de campos e fluxo de configuração na Pluga.

### Quero criar cobranças com Split

Consulte [Split Asaas no Pluga](https://docs.asaas.com/docs/split-asaas-no-pluga).

O guia mostra como criar cobranças com regras de divisão entre diferentes recebedores utilizando uma automação da Pluga.

### Tenho dúvida ou uma automação apresentou erro

Consulte [FAQ - Pluga](https://docs.asaas.com/docs/faq-pluga).

O FAQ reúne orientações sobre:

* API Key;
* Sandbox;
* mapeamento;
* duplicidade;
* falhas de execução;
* disponibilidade de recursos;
* Split.

> ### Importante
>
> A disponibilidade de ferramentas, gatilhos, ações e modelos de automação é definida pela Pluga.
>
> Para consultar a lista completa e atualizada de integrações disponíveis para o Asaas, acesse a página do Asaas na Pluga.

## Próximos passos

* [Configure sua primeira automação](https://docs.asaas.com/docs/introdu%C3%A7%C3%A3o)
* [Configure Split com a Pluga](https://docs.asaas.com/docs/split-asaas-no-pluga)
* [Consulte o FAQ da Pluga](https://docs.asaas.com/docs/faq-pluga)

[Documentação oficial](https://docs.asaas.com/docs/pluga)
