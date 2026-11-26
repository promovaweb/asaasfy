# Make/Integromat

O que é o Make?

![](https://files.readme.io/33802f4-image.png)

  

# Automatize o Asaas com o Make

Use o Make para conectar o Asaas a planilhas, CRMs, formulários, bancos de dados e outras ferramentas por meio de cenários de automação.

A integração disponibiliza módulos nativos do Asaas e, quando necessário, permite realizar chamadas autenticadas diretamente à API.

## Quando utilizar

Considere o Make quando precisar:

* criar clientes, cobranças, assinaturas ou parcelamentos a partir de outro sistema;
* conectar o Asaas a planilhas, formulários ou CRMs;
* aplicar filtros e rotas entre diferentes etapas da automação;
* executar ações em outras ferramentas a partir de dados financeiros;
* utilizar templates prontos como ponto de partida;
* automatizar um fluxo sem desenvolver toda a orquestração da integração.

Para regras de negócio específicas, alto volume ou controle próprio de filas, retentativas, logs e idempotência, considere uma integração direta com a API do Asaas.

## Antes de começar

Tenha:

* uma conta ativa no Asaas;
* uma conta no Make;
* uma API Key do Asaas;
* acesso às demais ferramentas que participarão do cenário;
* permissão para criar as conexões necessárias no Make.

[Consulte como criar e gerenciar Chaves de API](https://docs.asaas.com/docs/chaves-de-api).

> ### Importante
>
> Ao configurar a conexão com o Asaas no Make, selecione corretamente o ambiente desejado, como produção ou sandbox, e utilize a API Key correspondente ao ambiente selecionado.

## Como funciona

No Make, cada automação é chamada de **cenário**. O cenário conecta módulos responsáveis por receber, tratar e enviar dados entre as ferramentas.

```mermaid id="q8m4zc"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Receber um evento"] --> B["Iniciar o cenário"]
    B --> C["Validar e tratar os dados"]
    C --> D["Executar ação no Asaas"]
    D --> E["Enviar o resultado"]
    E --> F["Registrar a execução"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E validacao
    class F sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Um cenário pode utilizar:

| Recurso                   | Uso                                                      |
| ------------------------- | -------------------------------------------------------- |
| **Módulos Asaas**         | Executam operações disponíveis diretamente na integração |
| **Gatilhos**              | Iniciam o cenário a partir de um evento monitorado       |
| **Filtros**               | Definem quais dados podem seguir para a próxima etapa    |
| **Rotas**                 | Criam diferentes caminhos dentro do mesmo cenário        |
| **Agendamento**           | Define quando o cenário será executado                   |
| **Tratamento de erros**   | Define o comportamento do fluxo quando um módulo falha   |
| **Fazer uma chamada API** | Acessa recursos da API do Asaas quando necessário        |

## O que pode ser automatizado

Os módulos atuais do Asaas no Make permitem trabalhar com recursos como:

* clientes;
* cobranças;
* assinaturas;
* parcelamentos;
* Split de Pagamentos;
* QR Code Pix;
* configurações de emissão de notas fiscais.

A disponibilidade de módulos pode mudar conforme a integração evolui. Quando um recurso não estiver disponível como módulo nativo, avalie o módulo **Fazer uma chamada API**.

## Escolha por onde continuar

### Quer conhecer os recursos do Make?

Consulte [Vantagens e funcionalidades](https://docs.asaas.com/docs/vantagens-e-funcionalidades).

Essa página apresenta cenários, módulos, filtros, rotas, agendamentos e tratamento de erros.

### Quer partir de um cenário pronto?

Consulte [Templates](https://docs.asaas.com/docs/templates).

Os templates fornecem cenários pré-configurados que podem ser conectados às suas contas e adaptados ao fluxo da operação.

### Quer criar uma cobrança pelo Google Sheets?

Siga o guia [Criar uma cobrança avulsa a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-uma-cobran%C3%A7a-avulsa-%C3%A0-partir-de-uma-linha-no-google-sheets).

O cenário localiza ou cria o cliente e, depois, cria a cobrança no Asaas.

### Quer criar cobranças recorrentes?

Siga o guia [Criar uma assinatura a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-uma-assinatura-%C3%A0-partir-de-uma-linha-no-google-sheets).

Use esse fluxo quando o Asaas precisar gerar cobranças recorrentes conforme a assinatura criada.

### Quer criar uma venda parcelada?

Siga o guia [Criar um parcelamento a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-um-parcelamento-%C3%A0-partir-de-uma-linha-no-google-sheets).

O cenário pode localizar ou criar o cliente antes de gerar o parcelamento.

### Tem uma dúvida ou cenário com erro?

Consulte [FAQ - Make/Integromat](https://docs.asaas.com/docs/faq-makeintegromat).

O FAQ reúne orientações sobre ambiente, API Key, módulos, duplicidade e falhas de execução.

## Próximos passos

* [Conheça as funcionalidades do Make](https://docs.asaas.com/docs/vantagens-e-funcionalidades)
* [Utilize um template](https://docs.asaas.com/docs/templates)
* [Crie uma cobrança pelo Google Sheets](https://docs.asaas.com/docs/criar-uma-cobran%C3%A7a-avulsa-%C3%A0-partir-de-uma-linha-no-google-sheets)
* [Crie uma assinatura pelo Google Sheets](https://docs.asaas.com/docs/criar-uma-assinatura-%C3%A0-partir-de-uma-linha-no-google-sheets)
* [Crie um parcelamento pelo Google Sheets](https://docs.asaas.com/docs/criar-um-parcelamento-%C3%A0-partir-de-uma-linha-no-google-sheets)
* [Consulte o FAQ do Make](https://docs.asaas.com/docs/faq-makeintegromat)

[Documentação oficial](https://docs.asaas.com/docs/make)
