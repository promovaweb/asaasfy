# Criação de subcontas

Crie uma subconta vinculada à sua conta-pai para operar clientes, parceiros ou estabelecimentos com separação de saldo, cobranças, clientes e configurações.

Este guia cobre a criação da subconta. Se sua operação utiliza BaaS, siga também o fluxo específico de [Criação de subcontas com o BaaS do Asaas](https://docs.asaas.com/docs/cria%C3%A7%C3%A3o-de-subcontas-baas).

> ### **Atenção**
>
> Todos os novos clientes que desejam criar subcontas via API estarão inicialmente sujeitos ao período de avaliação regulatória para serviços na API. Durante esse período obrigatório, as operações de subcontas e cobranças terão limites definidos. [Clique aqui](https://docs.asaas.com/docs/faq-periodo-de-avaliacao) e consulte o funcionamento completo.

## Quando utilizar

Crie subcontas quando sua integração precisar operar para diferentes titulares mantendo as operações financeiras separadas.

Esse modelo pode atender, por exemplo:

* marketplaces;
* plataformas SaaS;
* ERPs e sistemas de gestão;
* operações com múltiplos estabelecimentos;
* integrações que utilizam Split entre contas Asaas.

Cada subconta possui seus próprios clientes, cobranças, transferências, saldo e configurações operacionais.

## Antes de começar

A conta-pai que cria as subcontas deve ser de **pessoa jurídica (CNPJ)**.

> ### Importante
>
> Em conformidade com as Resoluções Conjuntas nº 16 e nº 17 do Banco Central para operações de BaaS, a criação de subcontas é permitida apenas para contas de pessoa jurídica (CNPJ). **Contas de pessoa física (CPF) não podem criar subcontas.**

Defina também qual modelo será utilizado:

* **não-BaaS:** o titular recebe acesso à interface do Asaas e conclui sua ativação e documentação por esse fluxo;
* **BaaS:** a jornada é conduzida pela sua plataforma e exige configuração prévia da operação.

Consulte [Detalhamento do Fluxo de Aprovação de Subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas) para comparar os dois modelos.

## Como funciona

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Preparar os dados da subconta"] --> B["Criar a subconta"]
    B --> C["Armazenar apiKey<br/>e walletId"]
    C --> D["Configurar recursos<br/>da subconta"]
    D --> E["Concluir ativação<br/>e documentação"]
    E --> F["Operar em nome<br/>da subconta"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C,D,E validacao
    class F sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

## 1. Crie a subconta

> **POST** `/v3/accounts`
> [Confira a referência completa deste endpoint](https://docs.asaas.com/reference/criar-subconta)

```json
{
    "name": "Subconta criada via API",
    "email": "emaildaempresa@gmail.com",
    "cpfCnpj": "66625514000140",
    "incomeValue": 25000,
    "companyType": "MEI",
    "taxRegime": "MEI",
    "phone": "11 32300606",
    "mobilePhone": "11 993367861",
    "address": "Av. Rolf Wiest",
    "addressNumber": "277",
    "complement": "Sala 502",
    "province": "Bom Retiro",
    "postalCode": "89223005"
}
```

O campo `incomeValue` é obrigatório. Como o exemplo cria uma subconta de pessoa jurídica (`companyType` informado), o campo `birthDate` não é enviado; ele é aplicável somente quando o titular da subconta for pessoa física.

O campo `taxRegime` (regime tributário) é opcional e deve ser informado somente para subcontas de pessoa jurídica.

Valores aceitos:

* MEI: Microempreendedor Individual.
* NATIONAL\_SIMPLE: Simples Nacional.
* NORMAL\_REGIME: regime normal, para empresas fora do Simples Nacional e do MEI, como Lucro Presumido e Lucro Real.
* UNKNOWN: regime tributário não conhecido pelo cliente.

Consulte a API Reference antes da implementação para verificar os campos obrigatórios atuais.

Se sua integração utilizar Webhooks, o campo `webhooks` permite configurá-los na própria criação da subconta. Prefira essa opção quando os eventos precisarem ser acompanhados desde o início da operação.

> ### Importante
>
> Em Sandbox é possível criar até 20 subcontas por dia. Ao atingir esse limite, novas tentativas retornarão erro.
>
> Além disso, as comunicações relacionadas às subcontas em Sandbox são direcionadas para o e-mail da conta raiz.

Quando a subconta criada não for BaaS, o Asaas envia um e-mail de ativação para o endereço informado no cadastro.

## 2. Armazene os identificadores retornados

A resposta da criação contém:

* `apiKey`: chave utilizada para autenticar chamadas em nome da subconta;
* `walletId`: identificador da carteira da subconta.

O `walletId` pode ser utilizado em recursos como [Split de pagamentos](https://docs.asaas.com/docs/split-de-pagamentos) e [Transferências entre contas Asaas](https://docs.asaas.com/reference/transferir-para-conta-asaas).

A `apiKey` é exibida na resposta da criação e deve ser capturada nesse momento.

> ### Boas práticas
>
> - Armazene a `apiKey` imediatamente após a criação da subconta.
> - Evite exibir a chave em logs ou interfaces administrativas.
> - Associe internamente a subconta criada ao cadastro correspondente em sua plataforma.
> - Utilize mecanismos seguros para armazenamento de credenciais.

Durante o período de avaliação, a criação retorna a `apiKey` da subconta. Para continuar utilizando o gerenciamento de chaves após esse período, a operação deve estar adequada ao BaaS do Asaas ou enquadrada como subcontas de filiais com o mesmo prefixo de CNPJ da conta principal.

Se sua operação utiliza BaaS, consulte [Gerenciamento das chaves de API de subcontas](https://docs.asaas.com/docs/gerenciamento-de-chaves-de-api-de-subcontas).

## 3. Configure os recursos da subconta

Algumas configurações são específicas de cada subconta e devem ser tratadas conforme os recursos utilizados pela integração.

| Configuração         | Tratamento                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| Webhooks             | Configure para a subconta. Quando possível, envie a configuração em `webhooks` durante a criação. |
| Informações fiscais  | Configure na própria subconta quando utilizar emissão de notas fiscais.                           |
| Chave de API         | Utilize uma credencial válida da subconta nas operações realizadas em nome dela.                  |
| Clientes e cobranças | Pertencem à própria subconta.                                                                     |
| Dados cadastrais     | Devem permanecer atualizados para a subconta.                                                     |

> ### Importante
>
> A criação de subcontas pode gerar cobranças de taxas específicas. Consulte **Configurações de Conta > Taxas** para verificar quais valores se aplicam ao seu contrato.

## 4. Conclua a ativação e aprovação

O próximo passo depende do modelo da subconta.

Para **subcontas não-BaaS**, o titular recebe o e-mail de ativação, define sua senha e envia a documentação pela interface do Asaas.

Para **subcontas BaaS**, siga o processo de [Onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link).

Para acompanhar alterações cadastrais de forma automática em operações integradas, utilize os [Webhooks de situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta), evitando consultas recorrentes apenas para detectar mudanças de status.

## Período de avaliação regulatória

O período de avaliação é iniciado com a primeira criação de subconta em **Produção**.

Durante esse período:

* a conta-pai pode criar até **10 subcontas**;
* cada subconta pode emitir até **R$ 2.000,00** em cobranças;
* o período possui duração máxima de **60 dias**.

> ### Importante
>
> Após atingir qualquer limite (quantidade, valor ou prazo), a criação de novas subcontas e a emissão adicional de cobranças, assinaturas ou links de pagamento serão bloqueadas até a conclusão do processo de avaliação regulatória.

A homologação pode ser solicitada durante o período de avaliação, sem necessidade de aguardar o bloqueio.

Consulte a [FAQ do Período de Avaliação](https://docs.asaas.com/docs/faq-periodo-de-avaliacao) para conhecer todas as regras aplicáveis.

> ### **Encerramento sem custo**
>
> Subcontas não-BaaS encerradas em até **48 horas** após a criação não geram cobrança da taxa de criação, quando aplicável. Para isso, a subconta deve atender aos critérios de [encerramento de subcontas não-BaaS](https://docs.asaas.com/docs/encerramento-de-subcontas-n%C3%A3o-baas#2-verifique-se-a-subconta-pode-ser-encerrada), incluindo nunca ter realizado login. Após esse prazo, o encerramento por esse fluxo não é mais permitido.
>
> Consulte os valores aplicáveis ao seu contrato em **Configurações de Conta > Taxas**.

## Manutenção cadastral

Os dados comerciais da subconta precisam ser confirmados ou atualizados periodicamente.

Consulte [Confirmação Anual de Dados Comerciais para Subcontas](https://docs.asaas.com/docs/confirma%C3%A7%C3%A3o-anual-de-dados-comerciais-para-subcontas) para implementar essa etapa.

## Próximos passos

* [Entenda o fluxo de aprovação das subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas)
* [Crie subcontas com o BaaS do Asaas](https://docs.asaas.com/docs/cria%C3%A7%C3%A3o-de-subcontas-baas)
* [Realize o onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link)
* [Configure os Webhooks de situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta)
* [Consulte a FAQ do Período de Avaliação](https://docs.asaas.com/docs/faq-periodo-de-avaliacao)

[Documentação oficial](https://docs.asaas.com/docs/criacao-de-subcontas)
