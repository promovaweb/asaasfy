# Templates

# Escolha um template do Make

Use os templates do Make para iniciar cenários pré-configurados com o Asaas e adaptar o fluxo à sua operação.

Nesta seção estão disponíveis templates para criar cobranças avulsas, assinaturas e parcelamentos a partir de linhas do Google Sheets.

## Escolha o template

| Necessidade                                        | Template                                                                                                                                                                   |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Criar uma cobrança avulsa a partir de uma planilha | [Criar uma cobrança avulsa a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-uma-cobran%C3%A7a-avulsa-%C3%A0-partir-de-uma-linha-no-google-sheets) |
| Criar cobranças recorrentes                        | [Criar uma assinatura a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-uma-assinatura-%C3%A0-partir-de-uma-linha-no-google-sheets)                |
| Criar uma cobrança parcelada                       | [Criar um parcelamento a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-um-parcelamento-%C3%A0-partir-de-uma-linha-no-google-sheets)              |

Cada página apresenta a planilha, o cenário e as configurações necessárias para executar o respectivo fluxo.

## Antes de começar

Para utilizar os templates, tenha:

* uma conta no Make;
* uma conta Asaas ativa;
* uma API Key válida;
* acesso ao Google Sheets e ao Google Drive;
* permissão para criar as conexões utilizadas no cenário.

A conexão do Asaas deve utilizar o mesmo ambiente da API Key:

* **Real** para Produção;
* **Sandbox** para testes.

[Consulte como criar e gerenciar Chaves de API](https://docs.asaas.com/docs/chaves-de-api).

## Como utilizar um template

```mermaid id="t9k4pw"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Escolher o template"] --> B["Conectar as contas"]
    B --> C["Selecionar a planilha"]
    C --> D["Configurar o Asaas"]
    D --> E["Revisar os campos"]
    E --> F["Testar o cenário"]
    F --> G["Ativar a automação"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D,E,F validacao
    class G sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Antes de ativar o cenário em Produção, execute o fluxo em Sandbox e valide o resultado criado no Asaas.

## Personalize o cenário

Os templates são pontos de partida. Você pode alterar módulos, filtros, rotas e ferramentas conforme a necessidade da integração.

Por exemplo, um cenário iniciado pelo Google Sheets pode receber dados de outra ferramenta e executar novas ações após o processamento no Asaas:

```mermaid id="h6m2qd"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Receber dados do Google Forms"] --> B["Registrar no Google Sheets"]
    B --> C["Executar ação no Asaas"]
    C --> D["Enviar mensagem no Slack"]
    D --> E["Registrar arquivo no Google Drive"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D validacao
    class E sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Outras possibilidades incluem:

* substituir a origem dos dados;
* adicionar notificações;
* incluir filtros e validações;
* gravar resultados em outros sistemas;
* adicionar módulos intermediários.

> ### Importante
>
> Os campos utilizados em cada template podem variar de acordo com o sistema integrado.

Alterações na estrutura do cenário podem exigir novos mapeamentos e validações.

## Valide antes de ativar

Antes de utilizar um template em Produção:

* confirme o ambiente e a API Key;
* revise os campos mapeados;
* valide as conexões utilizadas;
* execute o cenário com dados controlados;
* confirme o resultado no Asaas;
* verifique o histórico de execução do Make.

Templates que criam registros podem gerar duplicidades se o mesmo dado for processado novamente sem validações adicionais.

As chamadas realizadas pelo cenário continuam sujeitas às regras e limites da API do Asaas.

> ### Recomendado
>
> Utilize os templates como ponto de partida e adapte-os conforme as regras de negócio da sua operação.

## Templates disponíveis

### Criar uma cobrança avulsa

Cria uma cobrança no Asaas a partir de uma nova linha no Google Sheets. O cenário pode localizar ou cadastrar o cliente antes da criação da cobrança.

[Acesse o template de cobrança avulsa](https://docs.asaas.com/docs/criar-uma-cobran%C3%A7a-avulsa-%C3%A0-partir-de-uma-linha-no-google-sheets).

### Criar uma assinatura

Cria uma assinatura no Asaas a partir dos dados de uma linha no Google Sheets. Após a criação, o Asaas passa a gerar as cobranças recorrentes conforme a configuração da assinatura.

[Acesse o template de assinatura](https://docs.asaas.com/docs/criar-uma-assinatura-%C3%A0-partir-de-uma-linha-no-google-sheets).

### Criar um parcelamento

Cria um parcelamento no Asaas a partir dos dados informados no Google Sheets.

[Acesse o template de parcelamento](https://docs.asaas.com/docs/criar-um-parcelamento-%C3%A0-partir-de-uma-linha-no-google-sheets).

## Precisa de outro template?

Caso tenha sentido falta de algum cenário ou queira sugerir novos templates, entre em contato através do e-mail:

**<integracoes@asaas.com.br>**

Também é possível entrar em contato caso existam dúvidas relacionadas à utilização ou customização dos cenários.

## Próximos passos

* [Conheça os recursos do Make](https://docs.asaas.com/docs/vantagens-e-funcionalidades)
* [Crie uma cobrança pelo Google Sheets](https://docs.asaas.com/docs/criar-uma-cobran%C3%A7a-avulsa-%C3%A0-partir-de-uma-linha-no-google-sheets)
* [Crie uma assinatura pelo Google Sheets](https://docs.asaas.com/docs/criar-uma-assinatura-%C3%A0-partir-de-uma-linha-no-google-sheets)
* [Crie um parcelamento pelo Google Sheets](https://docs.asaas.com/docs/criar-um-parcelamento-%C3%A0-partir-de-uma-linha-no-google-sheets)
* [Consulte o FAQ do Make](https://docs.asaas.com/docs/faq-makeintegromat)
* [Volte à visão geral do Make](https://docs.asaas.com/docs/make)

[Documentação oficial](https://docs.asaas.com/docs/templates)
