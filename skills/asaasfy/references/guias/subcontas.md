# Subcontas

Subcontas permitem criar contas Asaas para parceiros, clientes ou estabelecimentos vinculados a uma conta-pai. Cada subconta pode ter sua própria operação financeira, clientes, cobranças, transferências, saldo e configurações.

Antes de iniciar a integração, escolha entre **subconta não-BaaS** e **subconta BaaS**. A criação utiliza a mesma API, mas a experiência do titular, o onboarding e as responsabilidades da conta-pai são diferentes.

## Escolha o modelo de subconta

| Modelo       | Quando utilizar                                                                                 | Acesso do titular                                                                                       | Onboarding e comunicação                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Não-BaaS** | Quando o titular utilizará os recursos diretamente no Asaas.                                    | O titular acessa o site ou aplicativo do Asaas após definir sua senha.                                  | O Asaas envia a comunicação de ativação e o titular conclui as etapas cadastrais pela interface.                     |
| **BaaS**     | Quando os serviços financeiros serão disponibilizados dentro do seu próprio site ou aplicativo. | O cliente utiliza a experiência desenvolvida pela conta-pai e não precisa acessar o dashboard do Asaas. | A conta-pai conduz a jornada do cliente. O envio de documentos ocorre pelo fluxo de onboarding previsto para o BaaS. |

> ### Antes de começar
>
> A criação de subcontas via API é permitida para contas-pai de pessoa jurídica (CNPJ).
>
> Novos clientes que iniciam a criação de subcontas via API também ficam sujeitos ao período de avaliação regulatória para serviços na API.

Consulte a [FAQ do Período de Avaliação](https://docs.asaas.com/docs/faq-periodo-de-avaliacao) para entender os limites e as condições desse período.

## Subcontas não-BaaS

Utilize esse modelo quando o titular da subconta precisar acessar o Asaas diretamente.

Após a criação, o titular recebe a comunicação de ativação para definir a senha e continuar sua jornada no Asaas.

Siga estes conteúdos:

* [Criação de subcontas](https://docs.asaas.com/docs/criacao-de-subcontas) — implemente a criação e armazene os identificadores retornados.
* [Detalhamento do Fluxo de Aprovação de Subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas) — entenda como o titular conclui a ativação e o envio de documentos.

## Subcontas BaaS

Utilize BaaS quando sua plataforma oferecer os serviços financeiros dentro da própria experiência, sem que o cliente precise gerenciar a conta pelo dashboard do Asaas.

O modelo BaaS deve ser previamente alinhado e habilitado para sua operação. Criar uma conta pela API sem essa configuração não a transforma automaticamente em uma subconta BaaS.

Se ainda estiver definindo o modelo, consulte [BaaS (Banking As A Service) com o Asaas](https://docs.asaas.com/docs/sobre-baas).

Para implementar:

* [Criação de subcontas com o BaaS do Asaas](https://docs.asaas.com/docs/cria%C3%A7%C3%A3o-de-subcontas-baas) — crie a subconta conforme a configuração BaaS da sua operação.
* [Onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link) — conduza o envio da documentação cadastral.
* [Detalhamento do Fluxo de Aprovação de Subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas) — acompanhe as diferenças entre a aprovação BaaS e não-BaaS.

## Gerencie subcontas existentes

Depois da criação e aprovação, utilize o conteúdo correspondente à operação que precisa realizar.

| Necessidade                                               | Conteúdo                                                                                                                                           |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Confirmar ou atualizar periodicamente os dados cadastrais | [Confirmação Anual de Dados Comerciais para Subcontas](https://docs.asaas.com/docs/confirma%C3%A7%C3%A3o-anual-de-dados-comerciais-para-subcontas) |
| Alterar o nome de uma subconta PJ                         | [Alterar o nome de uma subconta PJ via API](https://docs.asaas.com/docs/alterar-o-nome-de-uma-subconta-pj-via-api)                                 |
| Gerenciar chaves de API de subcontas BaaS                 | [Gerenciamento das chaves de API de subcontas](https://docs.asaas.com/docs/gerenciamento-de-chaves-de-api-de-subcontas)                            |
| Encerrar uma subconta não-BaaS elegível                   | [Encerramento de subcontas não-BaaS](https://docs.asaas.com/docs/encerramento-de-subcontas-n%C3%A3o-baas)                                          |

> ### **Encerramento sem custo**
>
> Subcontas não-BaaS encerradas em até **48 horas** após a criação não geram cobrança da taxa de criação, quando aplicável. Para isso, a subconta deve atender aos critérios de [encerramento de subcontas não-BaaS](https://docs.asaas.com/docs/encerramento-de-subcontas-n%C3%A3o-baas#2-verifique-se-a-subconta-pode-ser-encerrada), incluindo nunca ter realizado login. Após esse prazo, o encerramento por esse fluxo não é mais permitido.
>
> Consulte os valores aplicáveis ao seu contrato em **Configurações de Conta > Taxas**.

## Próximos passos

* [Crie uma subconta](https://docs.asaas.com/docs/criacao-de-subcontas)
* [Crie uma subconta com o BaaS do Asaas](https://docs.asaas.com/docs/cria%C3%A7%C3%A3o-de-subcontas-baas)
* [Entenda o fluxo de aprovação das subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas)
* [Implemente o onboarding e envio de documentos via link](https://docs.asaas.com/docs/onboarding-e-envio-de-documentos-via-link)
* [Consulte a FAQ do Período de Avaliação](https://docs.asaas.com/docs/faq-periodo-de-avaliacao)

[Documentação oficial](https://docs.asaas.com/docs/subcontas)
