# Informações e personalização da conta

Os endpoints de Informações e personalização da conta permitem consultar e atualizar dados da própria conta Asaas, configurar a identidade visual da Fatura e acessar informações cadastrais e comerciais utilizadas pela integração.

### Operações disponíveis

* **Dados comerciais:** consulte ou atualize os dados comerciais cadastrados na conta.
* **Personalização da Fatura:** configure a identidade visual exibida ao pagador e consulte a configuração e o estado de sua análise.
* **Identificação e condições da conta:** recupere o número da conta Asaas, as taxas e condições comerciais aplicáveis e o `walletId` utilizado em operações como Splits e transferências entre contas.
* **Situação cadastral:** consulte o estado atual da aprovação cadastral da conta.
* **Encerramento de subconta BaaS:** encerre definitivamente a subconta autenticada quando ela pertencer a uma operação BaaS.

## Recuperar dados comerciais

`asaasfy my-account commercial-info-get` · `GET /v3/myAccount/commercialInfo/`

Tool MCP `asaas_my_account` com `operation: "commercial-info-get"`.

Recupera os dados comerciais atualmente cadastrados na conta Asaas.

Use esta operação para consultar ou validar as informações antes de uma atualização. Para subcontas sujeitas à confirmação anual, a resposta também informa o estado de expiração dos dados comerciais em `commercialInfoExpiration`.

Para alterar ou confirmar os dados cadastrados, utilize [Atualizar dados comerciais](https://docs.asaas.com/reference/atualizar-dados-comerciais).

> ### Acompanhamento de mudanças
>
> Para acompanhar alterações na situação cadastral e a expiração anual dos dados comerciais, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para recuperar os dados atuais quando necessário.
>
> [Consulte os eventos para verificar situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta).

#### Conteúdos relacionados

##### Guides

* [Confirmação Anual de Dados Comerciais para Subcontas](https://docs.asaas.com/docs/confirma%C3%A7%C3%A3o-anual-de-dados-comerciais-para-subcontas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountInfoGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para verificar situação da conta](../guias/webhook-para-verificar-situacao-da-conta.md)
- [Confirmação Anual de Dados Comerciais para Subcontas](../guias/confirmação-anual-de-dados-comerciais-para-subcontas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-dados-comerciais)

## Atualizar dados comerciais

`asaasfy my-account commercial-info-update` · `POST /v3/myAccount/commercialInfo/`

Tool MCP `asaas_my_account` com `operation: "commercial-info-update"`.

Atualiza os dados comerciais da conta Asaas.

Esta operação substitui os dados comerciais informados. Envie novamente todas as informações aplicáveis à conta, pois campos omitidos podem ser interpretados como `null` e remover valores já cadastrados. O campo `incomeValue`, referente à renda mensal para PF ou ao faturamento mensal para PJ, é obrigatório.

> ### Preenchimento da atualização
>
> Não envie apenas os campos que deseja alterar. Recupere os dados atuais quando necessário e envie novamente o conjunto completo de informações aplicáveis à conta.

Dependendo das informações alteradas, a conta pode passar por uma nova análise, com bloqueio temporário de algumas funcionalidades. A resposta retorna os dados comerciais resultantes da atualização, mas uma eventual análise cadastral pode continuar após a requisição.

Para acompanhar mudanças na situação cadastral, utilize os [eventos para verificar situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta).

Para subcontas PJ, ao alterar `companyName`, utilize exatamente um dos valores retornados em `availableCompanyNames` pela operação [Recuperar dados comerciais](https://docs.asaas.com/reference/recuperar-dados-comerciais).

> ### Alteração de município
>
> Se a alteração dos dados comerciais resultar em mudança de município e a conta possuir configuração fiscal, as configurações fiscais serão redefinidas, as NFS-e agendadas serão canceladas e a emissão automática de NFS-e nas assinaturas será interrompida.
>
> Para voltar a emitir, configure novamente as informações fiscais conforme as exigências do novo município.
>
> [Consulte como configurar as informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais).

#### Conteúdos relacionados

##### Guides

* [Confirmação Anual de Dados Comerciais para Subcontas](https://docs.asaas.com/docs/confirma%C3%A7%C3%A3o-anual-de-dados-comerciais-para-subcontas)
* [Alterar o nome de uma subconta PJ via API](https://docs.asaas.com/docs/alterar-o-nome-de-uma-subconta-pj-via-api)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `personType` | string | não | Tipo de Pessoa | ["JURIDICA","FISICA"] | JURIDICA |
| `cpfCnpj` | string | não | CPF ou CNPJ do proprietário da conta | — | 66625514000140 |
| `birthDate` | string (date) | não | Data de nascimento necessária caso as informações forem de pessoa física | — | 1995-04-12 |
| `companyType` | string | não | Tipo da empresa (somente quando Pessoa Jurídica) | ["MEI","LIMITED","INDIVIDUAL","ASSOCIATION"] | MEI |
| `companyName` | string | não | Nome da empresa | — | ASAAS |
| `incomeValue` | number | não | Faturamento/Renda mensal | — | 25000 |
| `taxRegime` | string | não | Regime tributário (somente quando Pessoa Jurídica) | ["MEI","NATIONAL_SIMPLE","NORMAL_REGIME","UNKNOWN"] | NATIONAL_SIMPLE |
| `email` | string | não | E-mail da conta | — | john.doe@asaas.com.br |
| `phone` | string | não | Telefone | — | — |
| `mobilePhone` | string | não | Telefone Celular | — | — |
| `site` | string | não | Website | — | — |
| `postalCode` | string | não | CEP do endereço | — | 89223005 |
| `address` | string | não | Logradouro | — | Av. Rolf Wiest |
| `addressNumber` | string | não | Número do endereço | — | 659 |
| `complement` | string | não | Complemento do endereço | — | — |
| `province` | string | não | Bairro | — | Bom Retiro |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountInfoGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para verificar situação da conta](../guias/webhook-para-verificar-situacao-da-conta.md)
- [Configurar informações fiscais](../guias/configurar-informacoes-fiscais.md)
- [Confirmação Anual de Dados Comerciais para Subcontas](../guias/confirmação-anual-de-dados-comerciais-para-subcontas.md)
- [Alterar o nome de uma subconta PJ via API](../guias/alterar-o-nome-de-uma-subconta-pj-via-api.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-dados-comerciais)

## Salvar personalização da fatura

`asaasfy my-account payment-checkout-config-update` · `POST /v3/myAccount/paymentCheckoutConfig/`

Tool MCP `asaas_my_account` com `operation: "payment-checkout-config-update"`.

Salva a configuração de identidade visual da Fatura Asaas, permitindo personalizar suas cores e o logotipo exibido ao pagador.

A configuração enviada passa por análise antes de entrar em vigor. Enquanto a nova configuração estiver em análise, a personalização anteriormente aprovada continua sendo utilizada. A análise não é imediata e normalmente é concluída em algumas horas.

> ### Aprovação da personalização
>
> A resposta desta operação não significa que a nova personalização já está ativa. Cada novo envio passa novamente pelo processo de aprovação.
>
> Para verificar o estado atual e eventuais observações da análise, utilize [Recuperar configurações de personalização](https://docs.asaas.com/reference/recuperar-configuracoes-de-personalizacao).

A alteração afeta somente a personalização da Fatura e não modifica cobranças, clientes ou outras configurações da conta.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `logoBackgroundColor` | string | sim | Cor de fundo do logo | — | #00ff00 |
| `infoBackgroundColor` | string | sim | Cor de fundo das suas informações | — | #000fff |
| `fontColor` | string | sim | Cor da fonte das suas informações | — | #00ff0 |
| `enabled` | boolean | não | Indica se a personalização está habilitada | — | true |
| `logoFile` | string (binary) | não | Arquivo | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentCheckoutConfigGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

[Documentação oficial](https://docs.asaas.com/reference/salvar-personalizacao-da-fatura)

## Recuperar configurações de personalização

`asaasfy my-account payment-checkout-config-get` · `GET /v3/myAccount/paymentCheckoutConfig/`

Tool MCP `asaas_my_account` com `operation: "payment-checkout-config-get"`.

Recupera a configuração atual de personalização da fatura da conta Asaas.

Use esta operação para consultar as cores, o logotipo, a habilitação da personalização e o estado da análise da configuração enviada. A resposta também pode incluir observações relacionadas ao processo de análise.

Para enviar ou atualizar a configuração, utilize [Salvar personalização da fatura](https://docs.asaas.com/reference/salvar-personalizacao-da-fatura).

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentCheckoutConfigGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-configuracoes-de-personalizacao)

## Recuperar número de conta no Asaas

`asaasfy my-account account-number-get` · `GET /v3/myAccount/accountNumber`

Tool MCP `asaas_my_account` com `operation: "account-number-get"`.

Recupera a agência, o número e o dígito da própria conta Asaas.

Use esta operação quando a integração precisar obter os dados bancários da conta autenticada.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MyAccountGetAccountNumberResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-numero-de-conta-no-asaas)

## Recuperar taxas da conta

`asaasfy my-account fees-get` · `GET /v3/myAccount/fees/`

Tool MCP `asaas_my_account` com `operation: "fees-get"`.

Recupera as taxas e condições comerciais aplicáveis à conta Asaas autenticada.

Use esta operação para consultar os valores e condições vigentes da conta, incluindo eventuais descontos e prazos de recebimento retornados para os meios de cobrança.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MyAccountGetAccountFeesResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-taxas-da-conta)

## Consultar situação cadastral da conta

`asaasfy my-account status-get` · `GET /v3/myAccount/status/`

Tool MCP `asaas_my_account` com `operation: "status-get"`.

Recupera a situação cadastral da conta Asaas autenticada, separando o estado dos dados comerciais, dados bancários, documentação e aprovação geral.

Use esta operação para consultar pontualmente o estado atual da conta. Para acompanhar mudanças de situação cadastral, utilize os Webhooks relacionados em vez de consultar este endpoint repetidamente.

##### Interpretação dos status

* `commercialInfo`: `PENDING` indica que os dados comerciais ainda não foram totalmente preenchidos; `AWAITING_APPROVAL` indica que aguardam análise manual.
* `bankAccountInfo`: `PENDING` indica que os dados bancários ainda não foram enviados.
* `documentation`: `PENDING` indica que a documentação ainda não foi enviada; `AWAITING_APPROVAL` indica que os documentos solicitados foram enviados, mas a aprovação automática não foi concluída e a análise seguirá manualmente.
* `general`: `PENDING` indica que os dados comerciais ou a documentação ainda possuem pendência, estão em análise ou foram rejeitados; `AWAITING_APPROVAL` indica que as demais etapas foram aprovadas, mas a aprovação geral ainda depende de análise manual.

> ### Aprovação geral
>
> `general = APPROVED` indica que a aprovação cadastral geral da conta foi concluída.
>
> Em subcontas sujeitas à confirmação anual dos dados comerciais, esse valor pode permanecer como `APPROVED` mesmo quando os dados comerciais estiverem expirados, pois essa pendência é controlada separadamente.

#### Conteúdos relacionados

##### Guides

* [Detalhamento do Fluxo de Aprovação de Subcontas](https://docs.asaas.com/docs/detalhamento-do-fluxo-de-aprova%C3%A7%C3%A3o-de-subcontas)
* [Confirmação Anual de Dados Comerciais para Subcontas](https://docs.asaas.com/docs/confirma%C3%A7%C3%A3o-anual-de-dados-comerciais-para-subcontas)

##### Webhooks

* [Eventos para verificar situação da conta](https://docs.asaas.com/docs/webhook-para-verificar-situacao-da-conta)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MyAccountGetStatusResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Detalhamento do Fluxo de Aprovação de Subcontas](../guias/detalhamento-do-fluxo-de-aprovação-de-subcontas.md)
- [Confirmação Anual de Dados Comerciais para Subcontas](../guias/confirmação-anual-de-dados-comerciais-para-subcontas.md)
- [Eventos para verificar situação da conta](../guias/webhook-para-verificar-situacao-da-conta.md)

[Documentação oficial](https://docs.asaas.com/reference/consultar-situacao-cadastral-da-conta)

## Recuperar WalletId

`asaasfy my-account wallet-id-get` · `GET /v3/wallets/`

Tool MCP `asaas_my_account` com `operation: "wallet-id-get"`.

Recupera o `walletId` da conta Asaas autenticada.

Use esta operação quando a integração precisar identificar a carteira da conta, por exemplo para configurá-la como destinatária de um Split de Pagamentos ou de uma transferência entre contas Asaas.

#### Conteúdos relacionados

##### Guides

* [Introdução - Split de pagamento](https://docs.asaas.com/docs/split-de-pagamentos)
* [Introdução - Transferências](https://docs.asaas.com/docs/transferencias)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | WalletShowResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Introdução - Split de pagamento](../guias/split-de-pagamentos.md)
- [Introdução - Transferências](../guias/transferencias.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-walletid)

## Excluir subconta White Label

`asaasfy my-account delete` · `DELETE /v3/myAccount/`

Tool MCP `asaas_my_account` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Encerra definitivamente a subconta BaaS autenticada.

A requisição deve ser autenticada com a chave de API da própria subconta que será encerrada. Esta operação não se aplica ao fluxo de encerramento de subcontas não-BaaS.

> ### Cuidado
>
> O encerramento é irreversível. A subconta perde o acesso às funcionalidades do Asaas e os dados vinculados à conta, incluindo cobranças, clientes e documentos, são removidos.

Para realizar o encerramento, a subconta não pode:

* possuir pendências no saldo;
* possuir saques ou notas fiscais agendadas;
* possuir cobranças pendentes;
* possuir valores em aberto no Cartão de Crédito Asaas, incluindo faturas abertas, fechadas ou futuras;
* possuir saldo no Cartão Pré-pago.

#### Conteúdos relacionados

##### Guides

* [BaaS (Banking As A Service) com o Asaas](https://docs.asaas.com/docs/sobre-baas)
* [Encerramento de subcontas não-BaaS](https://docs.asaas.com/docs/encerramento-de-subcontas-n%C3%A3o-baas)

##### References

* [Encerrar subconta não-BaaS](https://docs.asaas.com/reference/encerrar-subconta-nao-baas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `removeReason` | string | não | Motivo da remoção | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MyAccountDisableAccountResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [BaaS (Banking As A Service) com o Asaas](../guias/sobre-baas.md)
- [Encerramento de subcontas não-BaaS](../guias/encerramento-de-subcontas-não-baas.md)

[Documentação oficial](https://docs.asaas.com/reference/excluir-subconta-baas)

## Verificar situação da consulta ao BC Protege+

`asaasfy my-account opening-permission-get` · `GET /v3/myAccount/accountOpeningPermission/`

Tool MCP `asaas_my_account` com `operation: "opening-permission-get"`.

Retorna a situação da consulta mais recente ao BC Protege+. Quando o status indicar bloqueio, a resposta inclui a lista de pessoas com bloqueio, com documento mascarado.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MyAccountFindBacenAccountOpeningPermissionResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/verificar-situacao-do-bc-protege)

## Solicitar nova consulta ao BC Protege+

`asaasfy my-account opening-permission-query` · `POST /v3/myAccount/accountOpeningPermission/query`

Tool MCP `asaas_my_account` com `operation: "opening-permission-query"`.

Solicita uma nova consulta ao BC Protege+. A primeira consulta é disparada pelo Asaas e não pode ser solicitada por este endpoint.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 204 | No Content | — |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

[Documentação oficial](https://docs.asaas.com/reference/solicitar-nova-consulta-ao-bc-protege)

## Check BC Protege+ query status

`asaasfy my-account bc-protege-status` · `GET /v3/myAccount/accountOpeningPermission/`

Tool MCP `asaas_my_account` com `operation: "bc-protege-status"`.

Returns the status of the most recent BC Protege+ query. When the status indicates a block, the response includes the list of blocked people, with masked document.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | MyAccountFindBacenAccountOpeningPermissionResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Occurs when the request body is filled, GET method calls must have an empty body. | — |

[Documentação oficial](https://docs.asaas.com/reference/check-bc-protege-status)

## Request a new BC Protege+ query

`asaasfy my-account bc-protege-query` · `POST /v3/myAccount/accountOpeningPermission/query`

Tool MCP `asaas_my_account` com `operation: "bc-protege-query"`.

Requests a new query to BC Protege+. The first query is triggered by Asaas and cannot be requested through this endpoint.

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 204 | No Content | — |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

[Documentação oficial](https://docs.asaas.com/reference/request-new-bc-protege-query)
