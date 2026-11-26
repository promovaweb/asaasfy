# FAQ - Make/Integromat

Consulte as principais dúvidas sobre autenticação, Sandbox, módulos, duplicidade, Split, Webhooks e falhas em cenários que utilizam o Asaas no Make.

Para configurar um fluxo completo, consulte os templates e guias específicos desta seção.

## O Make é uma integração oficial do Asaas?

Sim.

O app do Asaas no Make é mantido pelo Asaas e disponibiliza módulos nativos para diferentes operações, além do módulo **Fazer uma chamada API** para recursos que precisem ser acessados diretamente pela API.

## O Make substitui uma integração própria via API?

Depende da operação.

O Make atende cenários de automação e orquestração entre sistemas. Uma integração própria pode ser mais adequada quando você precisa de:

* regras de negócio específicas;
* controle próprio de idempotência;
* processamento assíncrono customizado;
* arquitetura e observabilidade próprias;
* controle mais granular sobre alto volume de requisições.

> ### Recomendado
>
> Para fluxos simples ou validação inicial de processos, o Make pode acelerar bastante a implementação. Para operações críticas ou de grande escala, avalie se uma integração própria via API é mais adequada.

## Como configurar Produção e Sandbox?

A conexão deve utilizar a API Key correspondente ao ambiente selecionado.

Nos templates desta seção:

* **Real** corresponde à Produção;
* **Sandbox** corresponde ao ambiente de testes.

> ### Importante
>
> A API Key utilizada deve pertencer ao mesmo ambiente selecionado no Make. Uma chave de Sandbox não deve ser utilizada em Produção, e uma chave de Produção não deve ser utilizada em Sandbox.

As contas, dados e credenciais de Sandbox e Produção são independentes.

[Consulte como criar e gerenciar Chaves de API](https://docs.asaas.com/docs/chaves-de-api).

[Entenda o ambiente Sandbox](https://docs.asaas.com/docs/sandbox).

> ### Recomendado
>
> Antes de ativar cenários em Produção, teste o fluxo completo em Sandbox, validando criação de clientes, cobranças, assinaturas, parcelamentos, split e notificações esperadas.

## Quais operações posso automatizar?

O app do Asaas no Make possui módulos para operações relacionadas a clientes, cobranças, assinaturas, parcelamentos e outros recursos.

Quando não houver um módulo adequado para a operação, utilize **Fazer uma chamada API** e siga as regras do endpoint correspondente.

Para conhecer os recursos e quando utilizá-los, consulte [Vantagens e funcionalidades](https://docs.asaas.com/docs/vantagens-e-funcionalidades).

## Posso criar cobranças pelo Google Sheets?

Sim.

O template desta seção utiliza uma nova linha do Google Sheets como início do cenário e consulta o cliente antes da criação da cobrança.

```mermaid id="f4n7ks"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Adicionar linha no Google Sheets"] --> B["Consultar cliente no Asaas"]
    B --> C{"Cliente encontrado?"}

    C --> Sim(("Sim"))
    C --> Nao(("Não"))

    Sim --> D["Utilizar o ID existente"]
    Nao --> E["Criar o cliente"]

    D --> F["Criar a cobrança"]
    E --> F

    F --> G["Registrar o resultado"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef decisao fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px
    classDef respostaSim fill:#22C55E,stroke:#15803D,color:#FFFFFF,stroke-width:3px
    classDef respostaNao fill:#EF4444,stroke:#B91C1C,color:#FFFFFF,stroke-width:3px

    class A inicio
    class C decisao
    class B,D,E,F validacao
    class G sucesso
    class Sim respostaSim
    class Nao respostaNao

    linkStyle default stroke:#94A3B8,stroke-width:2px
    linkStyle 2 stroke:#22C55E,stroke-width:4px
    linkStyle 3 stroke:#EF4444,stroke-width:4px
```

Siga [Criar uma cobrança avulsa a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-uma-cobran%C3%A7a-avulsa-%C3%A0-partir-de-uma-linha-no-google-sheets).

## Posso criar assinaturas pelo Make?

Sim.

O Asaas possui módulo nativo para criação de assinaturas. O template desta seção também permite criar uma assinatura a partir do Google Sheets e utiliza chamada API nos ajustes necessários para o fluxo documentado com Split.

Após a criação, o Asaas gera novas cobranças conforme a recorrência configurada.

> ### Atenção
>
> Execuções repetidas do mesmo cenário podem criar assinaturas duplicadas caso não existam validações adicionais.

Siga [Criar uma assinatura a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-uma-assinatura-%C3%A0-partir-de-uma-linha-no-google-sheets).

## Posso criar parcelamentos pelo Make?

Sim.

O Asaas possui módulo nativo para criação de cobranças parceladas. O template desta seção permite iniciar o fluxo pelo Google Sheets e utiliza chamada API nos ajustes necessários para o cenário documentado com Split.

Siga [Criar um parcelamento a partir de uma linha no Google Sheets](https://docs.asaas.com/docs/criar-um-parcelamento-%C3%A0-partir-de-uma-linha-no-google-sheets).

## Posso utilizar Split de Pagamentos?

Sim.

O Split pode ser utilizado em cobranças, assinaturas e parcelamentos, desde que a configuração respeite as regras do recurso.

A forma de configurar os dados depende do módulo ou template utilizado. Em alguns cenários, pode ser necessário utilizar **Fazer uma chamada API**.

> ### Importante
>
> Antes de utilizar split em Produção, valide se os dados de distribuição estão corretos e se as contas envolvidas estão aptas a receber os valores.

[Consulte as regras do Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos).

## Como evitar clientes duplicados?

A API permite criar mais de um cadastro para o mesmo cliente.

Quando a operação exigir reaproveitamento do cadastro existente:

* consulte o cliente antes da criação;
* utilize CPF/CNPJ ou outro identificador adequado ao cenário;
* armazene o ID retornado pelo Asaas;
* reutilize esse ID nas próximas operações.

A consulta prévia reduz duplicidades, mas não representa idempotência automática.

## Como evitar cobranças, assinaturas ou parcelamentos duplicados?

O Make não garante idempotência automática dos cenários.

Antes de reprocessar uma linha ou evento:

* registre o ID retornado pelo Asaas;
* utilize uma referência da operação;
* confirme se o recurso já foi criado;
* configure filtros quando necessário;
* consulte o histórico da execução que falhou.

> ### Atenção
>
> Reexecutar manualmente um cenário sem validação pode criar novas cobranças, assinaturas ou parcelamentos.

## O que acontece se um módulo falhar?

Uma falha pode interromper o cenário depois que módulos anteriores já executaram suas ações.

Por exemplo:

```mermaid id="c8p2wv"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Identificar nova linha"] --> B["Criar o cliente"]
    B --> C["Falhar ao criar a cobrança"]
    C --> D["Interromper o cenário"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C validacao
    class D sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Nesse caso, o cliente pode ter sido criado mesmo que a cobrança não tenha sido concluída.

Antes de executar novamente:

1. consulte o histórico do Make;
2. identifique o último módulo concluído;
3. confirme quais recursos já existem no Asaas;
4. corrija a causa da falha;
5. só então reexecute o fluxo.

## As notificações do Asaas continuam sendo enviadas?

Sim.

Se a operação criada estiver configurada para utilizar as notificações do Asaas, elas continuam seguindo as regras da conta, cliente e cobrança correspondente.

> ### Atenção
>
> Em Produção, cobranças criadas automaticamente podem gerar notificações reais aos clientes.

## Posso utilizar Webhooks do Asaas com o Make?

Sim.

Use Webhooks quando um cenário precisar reagir a mudanças ocorridas no Asaas, em vez de executar consultas recorrentes para descobrir se um estado mudou.

```mermaid id="r6h9mt"
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Evento ocorre no Asaas"] --> B["Enviar o Webhook"]
    B --> C["Receber o evento no Make"]
    C --> D["Processar os dados"]
    D --> E["Executar a próxima ação"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D validacao
    class E sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

Os Webhooks do Asaas utilizam entrega **at least once**. Se o cenário executar uma ação que não pode ser repetida, utilize o `id` do evento para impedir processamento duplicado.

Para acompanhar cobranças, utilize os eventos de `PAYMENT_*`. Para o ciclo da assinatura, utilize os eventos de `SUBSCRIPTION_*`.

* [Entenda como funcionam os Webhooks](https://docs.asaas.com/docs/sobre-os-webhooks)
* [Consulte os eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)
* [Consulte os eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)

## O Make está sujeito aos limites da API?

Sim.

As chamadas realizadas pelos módulos do Make continuam sujeitas aos limites, regras e validações da API do Asaas.

Quando um limite é excedido, a API pode retornar `HTTP 429 Too Many Requests`.

[Consulte os Limites da API](https://docs.asaas.com/reference/rate-e-quota-limit).

> ### Recomendado
>
> Em cenários com alto volume, utilize agendamento, filtros e controle de execução para evitar chamadas desnecessárias.

## Erros comuns

| Situação                                       | O que verificar                                                |
| ---------------------------------------------- | -------------------------------------------------------------- |
| API Key recusada                               | Chave utilizada, validade da credencial e conta correspondente |
| Ambiente incorreto                             | `Environment` e ambiente da API Key                            |
| Cliente duplicado                              | Consulta prévia e reaproveitamento do ID                       |
| Cobrança, assinatura ou parcelamento duplicado | Reprocessamento e controles de referência                      |
| Campo obrigatório ausente                      | Mapeamento e dados recebidos da origem                         |
| Erro no Split                                  | Recebedores e regra de distribuição                            |
| Cenário interrompido                           | Histórico da execução e módulo que falhou                      |
| Cenário falhou após alteração da planilha      | Colunas e mapeamentos utilizados pelos módulos                 |

## O que validar antes de usar Produção?

> ### Recomendado
>
> - Teste os cenários em Sandbox antes de utilizar em Produção.
> - Utilize a API Key correspondente ao ambiente correto.
> - Monitore os logs de execução do Make.
> - Configure tratamento de erros.
> - Utilize filtros para evitar duplicidade.
> - Armazene IDs retornados pelo Asaas.
> - Evite expor API Keys em planilhas, campos públicos ou logs.
> - Documente internamente os cenários mais importantes.
> - Revise os cenários após alterações em planilhas, formulários ou sistemas externos.

## Próximos passos

* [Volte à visão geral do Make](https://docs.asaas.com/docs/make)
* [Conheça as funcionalidades do Make](https://docs.asaas.com/docs/vantagens-e-funcionalidades)
* [Escolha um template](https://docs.asaas.com/docs/templates)
* [Entenda como funcionam os Webhooks](https://docs.asaas.com/docs/sobre-os-webhooks)
* [Consulte as regras do Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos)

[Documentação oficial](https://docs.asaas.com/docs/faq-makeintegromat)
