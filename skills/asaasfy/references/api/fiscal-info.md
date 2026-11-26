# Informações fiscais

Os endpoints de Informações fiscais permitem consultar as exigências do município, configurar os dados fiscais da conta e obter os serviços e códigos utilizados na emissão de Nota Fiscal de Serviço (NFS-e).

### Operações disponíveis

* **Configuração fiscal:** consulte as exigências municipais e crie, atualize ou recupere as informações fiscais cadastradas na conta.
* **Portal emissor:** configure o uso do Portal Nacional como emissor de NFS-e quando aplicável à conta.
* **Serviços:** consulte os serviços municipais disponíveis para identificar o serviço utilizado na emissão.
* **Códigos fiscais:** consulte códigos NBS, serviços federais, indicadores de operação, situações e classificações tributárias utilizados nos cenários fiscais aplicáveis, incluindo IBS/CBS.

Para configurar os dados da conta conforme as exigências do município, consulte [Configurar informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais). Para os códigos relacionados a IBS/CBS, consulte [Adequando sua integração à Reforma Tributária](https://docs.asaas.com/docs/adequando-sua-integra%C3%A7%C3%A3o-%C3%A0-reforma-tribut%C3%A1ria).

## Listar configurações municipais

`asaasfy fiscal-info municipal-options-list` · `GET /v3/fiscalInfo/municipalOptions`

Tool MCP `asaas_fiscal_info` com `operation: "municipal-options-list"`.

Recupera as exigências fiscais do município vinculado ao CNPJ da conta para emissão de Nota Fiscal de Serviço (NFS-e).

Use esta operação antes de criar ou atualizar as informações fiscais da conta. O retorno define, conforme o município, o método de autenticação e os dados condicionais necessários para a configuração fiscal.

Os campos com sufixo `Help` contêm orientações fornecidas pela prefeitura, podem retornar `null` e não devem ser enviados ao configurar as informações fiscais.

Para salvar os dados identificados nesta consulta, utilize [Criar e atualizar informações fiscais](https://docs.asaas.com/reference/criar-e-atualizar-informacoes-fiscais).

#### Conteúdos relacionados

##### Guides

* [Configurar informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoMunicipalOptionsGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Configurar informações fiscais](../guias/configurar-informacoes-fiscais.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-configuracoes-municipais)

## Criar e atualizar informações fiscais

`asaasfy fiscal-info update` · `POST /v3/fiscalInfo/`

Tool MCP `asaas_fiscal_info` com `operation: "update"`.

Cria ou atualiza as informações fiscais da conta utilizadas na emissão de Nota Fiscal de Serviço (NFS-e).

Use esta operação após consultar as exigências do município em [Listar configurações municipais](https://docs.asaas.com/reference/listar-configuracoes-municipais). Os dados e as credenciais necessários variam conforme a prefeitura vinculada ao CNPJ da conta.

> ### Campos condicionais
>
> Envie somente as credenciais correspondentes ao `authenticationType` retornado para o município.
>
> Quando `usesSpecialTaxRegimes` indicar exigência de regime especial, informe `specialTaxRegime` utilizando um valor disponível em `specialTaxRegimesList`. Quando `usesServiceListItem` indicar essa exigência, informe `serviceListItem`.

##### Série da nota fiscal

Informe a série de emissão em `rpsSerie`. Em Campinas/SP, Campo Grande/MS, João Pessoa/PB, Sorocaba/SP e Teresina/PI, a prefeitura exige uma série entre `10001` e `49999`. Notas emitidas com série fora dessa faixa são rejeitadas.

##### Município padrão da prestação do serviço

Use `serviceProvisionCityDefaultType` para definir qual cidade será utilizada como padrão na emissão de NFS-e. O campo é opcional, portanto integrações que não o enviam continuam funcionando sem alteração.

| Valor                                | Cidade utilizada                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `MY_ACCOUNT_CITY`                    | Cidade da conta Asaas, correspondente ao prestador do serviço                                    |
| `CUSTOMER_CITY`                      | Cidade do cliente, correspondente ao tomador do serviço                                          |
| `CUSTOMER_CITY_WHEN_ISS_IS_RETAINED` | Cidade do cliente quando houver retenção de ISS. Caso contrário, utiliza a cidade da conta Asaas |

Ao atualizar as informações fiscais, se `serviceProvisionCityDefaultType` não for enviado no payload, o valor já cadastrado é mantido.

> ### Valor inválido rejeita toda a requisição
>
> O campo aceita somente os valores definidos no enum. Valores inválidos, incluindo string vazia ou valores com diferença entre letras maiúsculas e minúsculas, como `my_account_city`, retornam `HTTP 400`.
>
> Nesse caso, a requisição inteira é rejeitada e nenhum campo do payload é salvo, incluindo outros campos válidos enviados na mesma requisição.

Exemplo de resposta para um valor inválido:

```json
{
  "errors": [
    {
      "code": "parse_error",
      "description": "O campo 'serviceProvisionCityDefaultType' informado é inválido."
    }
  ]
}
```

Após salvar a configuração, utilize [Recuperar informações fiscais](https://docs.asaas.com/reference/recuperar-informacoes-fiscais) para consultar os dados fiscais atualmente cadastrados na conta.

#### Conteúdos relacionados

##### Guides

* [Configurar informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `email` | string | sim | Email utilizado pelo Asaas para enviar notificações e alertas de notas fiscais | — | john.doe@asaas.com.br |
| `municipalInscription` | string | não | Inscrição municipal da empresa | — | 21779501 |
| `simplesNacional` | boolean | sim | Indica se a empresa é optante pelo simples nacional | — | false |
| `culturalProjectsPromoter` | boolean | não | Identifica se a empresa é classificada como incentivador cultural | — | false |
| `cnae` | string | não | Código CNAE | — | 6209100 |
| `specialTaxRegime` | string | não | Identificador do regime especial de tributação | — | 1 |
| `serviceListItem` | string | não | Item da lista de serviço, conforme http://www.planalto.gov.br/ccivil_03/leis/LCP/Lcp116.htm | — | — |
| `nbsCode` | string | não | Código NBS (Nomenclatura Brasileira de Serviços). Deve constar na NFS-e quando exigido pela prefeitura e/ou para serviços de importação ou exportação. Consulte a necessidade desta informação com a sua prefeitura ou a sua contabilidade. | — | 1.0101 |
| `rpsSerie` | string | não | Número de Série utilizado pela sua empresa para emissão de notas fiscais. Para NFSe no padrão nacional, a série deve seguir a forma de autenticação: Certificado digital (00001 a 49999) ou Usuário e senha (80000 a 89999). Para emissão municipal, na maioria das cidades o número de série utilizado é '1' ou 'E'. Exceção: em Belém/PA, Campinas/SP, Campo Grande/MS, João Pessoa/PB, Sorocaba/SP e Teresina/PI, a série deve estar entre 10001 e 49999 | — | 1 |
| `rpsNumber` | integer (int32) | não | Número do RPS utilizado na última nota fiscal emitida pela sua empresa. Se a sua última NF emitida tem RPS igual a '100', esse campo deve ser preenchido com '101'. Se você nunca emitiu notas fiscais pelo site da sua prefeitura, informe '1' nesse campo | — | 1 |
| `loteNumber` | integer (int32) | não | Número do Lote utilizado na última nota fiscal emitida pela sua empresa. Se o último lote utilizado na sua prefeitura for '25', esse campo deve ser preenchido com '26'. Informe esse campo apenas se sua prefeitura exigir a utilização de lotes | — | 1 |
| `username` | string | não | Usuário para acesso ao site da prefeitura da sua cidade | — | johndoe |
| `password` | string | não | Senha para acesso ao site da prefeitura | — | — |
| `accessToken` | string | não | Token de acesso ao site da prefeitura (Caso o acesso ao site da sua prefeitura seja através por Token) | — | — |
| `certificateFile` | string (binary) | não | Arquivo | — | — |
| `certificatePassword` | string | não | Senha do certificado digital enviado (Caso o acesso ao site da sua prefeitura através de certificado digital) | — | — |
| `nationalPortalTaxCalculationRegime` | string | não | Identificador do regime de apuração tributária pelo Simples Nacional. Deve ser preenchido somente por empresas enquadradas como ME ou EPP optantes do Simples Nacional. Consulte a necessidade desta informação com a sua prefeitura ou a sua contabilidade. | — | — |
| `serviceProvisionCityDefaultType` | string | não | Define qual cidade será utilizada como padrão na emissão de nota fiscal de serviço. MY_ACCOUNT_CITY utiliza a cidade da sua própria conta Asaas (prestador do serviço); CUSTOMER_CITY utiliza a cidade do seu cliente (tomador do serviço); CUSTOMER_CITY_WHEN_ISS_IS_RETAINED utiliza a cidade do seu cliente apenas quando há retenção de ISS, caso contrário utiliza a cidade da sua própria conta | ["MY_ACCOUNT_CITY","CUSTOMER_CITY","CUSTOMER_CITY_WHEN_ISS_IS_RETAINED"] | MY_ACCOUNT_CITY |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Configurar informações fiscais](../guias/configurar-informacoes-fiscais.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-e-atualizar-informacoes-fiscais)

## Recuperar informações fiscais

`asaasfy fiscal-info get` · `GET /v3/fiscalInfo/`

Tool MCP `asaas_fiscal_info` com `operation: "get"`.

Recupera as informações fiscais atualmente cadastradas na conta.

Use esta operação para consultar a configuração existente antes de alterá-la ou quando precisar verificar dados fiscais da conta, como o enquadramento no Simples Nacional.

O campo `serviceProvisionCityDefaultType` retorna `null` quando o município padrão da prestação nunca foi configurado.

> ### Configuração inexistente
>
> Se a conta ainda não possuir informações fiscais cadastradas, a API retorna `HTTP 404`.
>
> Nesse cenário, configure os dados exigidos pelo município antes de iniciar a emissão de NFS-e. Consulte [Configurar informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais).

Para cadastrar ou alterar a configuração, utilize [Criar e atualizar informações fiscais](https://docs.asaas.com/reference/criar-e-atualizar-informacoes-fiscais).

#### Conteúdos relacionados

##### Guides

* [Configurar informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais)
* [Configurações de retenção e situação tributária de PIS/COFINS](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-de-reten%C3%A7%C3%A3o-e-situa%C3%A7%C3%A3o-tribut%C3%A1ria-de-piscofins)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Configurar informações fiscais](../guias/configurar-informacoes-fiscais.md)
- [Configurações de retenção e situação tributária de PIS/COFINS](../guias/configurações-de-retenção-e-situação-tributária-de-piscofins.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-informacoes-fiscais)

## Listar serviços municipais

`asaasfy fiscal-info services-list` · `GET /v3/fiscalInfo/services`

Tool MCP `asaas_fiscal_info` com `operation: "services-list"`.

Lista, de forma paginada, os serviços municipais disponíveis para emissão de Nota Fiscal de Serviço (NFS-e).

Use esta operação para identificar o serviço municipal antes de agendar a nota. Quando a prefeitura disponibilizar a listagem, utilize o `id` retornado como `municipalServiceId` e não informe `municipalServiceCode`.

> ### Quando a listagem não estiver disponível
>
> Nem todas as prefeituras disponibilizam serviços municipais pela API. Nesse caso, informe o serviço manualmente por `municipalServiceCode`.
>
> Contas que emitem pelo Portal Nacional também não utilizam esta listagem e devem informar `municipalServiceCode`.

#### Conteúdos relacionados

##### Guides

* [Emitindo notas fiscais de serviço](https://docs.asaas.com/docs/emitindo-notas-fiscais-de-servico)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `description` | string | não | Nome do serviço | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoListMunicipalServicesResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Emitindo notas fiscais de serviço](../guias/emitindo-notas-fiscais-de-servico.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-servicos-municipais)

## Listar códigos NBS

`asaasfy fiscal-info nbs-codes-list` · `GET /v3/fiscalInfo/nbsCodes`

Tool MCP `asaas_fiscal_info` com `operation: "nbs-codes-list"`.

Listagem dos possíveis códigos NBS (Nomenclatura Brasileira de Serviços)

Lista, de forma paginada, os códigos NBS disponíveis.

Use esta operação para localizar códigos da Nomenclatura Brasileira de Serviços quando o NBS for exigido na configuração fiscal da conta ou nas informações de IBS/CBS da NFS-e.

Nos cenários da Reforma Tributária, utilize esta listagem para obter os valores disponíveis para `taxes.nbsCode`. A escolha do código deve considerar o serviço prestado e as regras fiscais aplicáveis à operação.

#### Conteúdos relacionados

##### Guides

* [Configurar informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais)
* [Adequando sua integração à Reforma Tributária](https://docs.asaas.com/docs/adequando-sua-integra%C3%A7%C3%A3o-%C3%A0-reforma-tribut%C3%A1ria)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `codeDescription` | string | não | Código NBS e descrição | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoListInvoiceNbsCodesResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Configurar informações fiscais](../guias/configurar-informacoes-fiscais.md)
- [Adequando sua integração à Reforma Tributária](../guias/adequando-sua-integração-à-reforma-tributária.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-codigos-nbs)

## Configurar portal emissor de notas fiscais

`asaasfy fiscal-info national-portal-update` · `POST /v3/fiscalInfo/nationalPortal`

Tool MCP `asaas_fiscal_info` com `operation: "national-portal-update"`.

Aqui é possível habilitar ou desabilitar o uso do portal nacional como emissor de notas fiscais.

Habilita ou desabilita o uso do Portal Nacional como emissor de Nota Fiscal de Serviço (NFS-e) da conta.

> ### Alteração das informações fiscais
>
> Ao alterar o portal emissor, algumas informações fiscais cadastradas são removidas e precisam ser configuradas novamente para o novo modelo de emissão.
>
> Isso inclui Login e Senha ou Certificado digital nos dados de acesso e o Código de serviço.

Quando o Portal Nacional estiver habilitado, a lista de serviços municipais não fica disponível pela API. Nesse cenário, informe o serviço manualmente por `municipalServiceCode` ao agendar a NFS-e e não utilize `municipalServiceId`.

Após alterar o portal emissor, consulte [Recuperar informações fiscais](https://docs.asaas.com/reference/recuperar-informacoes-fiscais) para verificar a configuração atual da conta e, quando necessário, utilize [Criar e atualizar informações fiscais](https://docs.asaas.com/reference/criar-e-atualizar-informacoes-fiscais).

#### Conteúdos relacionados

##### Guides

* [Configurar informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais)
* [Emitindo notas fiscais de serviço](https://docs.asaas.com/docs/emitindo-notas-fiscais-de-servico)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `enabled` | boolean | sim | Indica se a emissão de notas fiscais pelo portal nacional deve ser habilitada ou não. | — | true |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoUpdateUseNationalPortalResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Configurar informações fiscais](../guias/configurar-informacoes-fiscais.md)
- [Emitindo notas fiscais de serviço](../guias/emitindo-notas-fiscais-de-servico.md)

[Documentação oficial](https://docs.asaas.com/reference/configurar-portal-emissor-de-notas-fiscais)

## Listar códigos de serviços federais

`asaasfy fiscal-info federal-service-codes-list` · `GET /v3/fiscalInfo/federalServiceCodes`

Tool MCP `asaas_fiscal_info` com `operation: "federal-service-codes-list"`.

Lista, de forma paginada, os códigos de serviços federais disponíveis.

Utilize esta operação para consultar os valores válidos do Código de Tributação Nacional (`federalServiceTaxCode`), atributo configurado no serviço municipal utilizado na emissão da NFS-e — e não um campo enviado diretamente no payload da nota.

A escolha do código deve corresponder ao serviço prestado e às regras fiscais aplicáveis à operação.

> ### Códigos relacionados a bens imóveis
>
> Os campos `taxes.operationTypeCode`, `taxes.referencedInvoiceAccessKeyList` e `taxes.realEstateInfo` só se aplicam a notas cujo serviço utilize um dos Códigos de Tributação Nacional relacionados a bens imóveis. Consulte as regras completas em [Agendar nota fiscal](https://docs.asaas.com/reference/agendar-nota-fiscal) e [Atualizar nota fiscal](https://docs.asaas.com/reference/atualizar-nota-fiscal).

#### Conteúdos relacionados

##### Guides

* [Adequando sua integração à Reforma Tributária](https://docs.asaas.com/docs/adequando-sua-integra%C3%A7%C3%A3o-%C3%A0-reforma-tribut%C3%A1ria)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `code` | string | não | Código tributário | — | — |
| `description` | string | não | Descrição | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoFederalServiceCodeListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Adequando sua integração à Reforma Tributária](../guias/adequando-sua-integração-à-reforma-tributária.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-codigos-servicos-federais)

## Listar códigos de indicadores de operações

`asaasfy fiscal-info operation-indicator-codes-list` · `GET /v3/fiscalInfo/operationIndicatorCodes`

Tool MCP `asaas_fiscal_info` com `operation: "operation-indicator-codes-list"`.

Lista, de forma paginada, os códigos de indicadores de operação disponíveis.

Use esta operação para obter os valores disponíveis para `ibsCbs.operationIndicatorCode` quando os dados de IBS/CBS forem aplicáveis à emissão da NFS-e.

A escolha do indicador deve considerar a natureza do serviço e as regras fiscais aplicáveis à operação.

#### Conteúdos relacionados

##### Guides

* [Adequando sua integração à Reforma Tributária](https://docs.asaas.com/docs/adequando-sua-integra%C3%A7%C3%A3o-%C3%A0-reforma-tribut%C3%A1ria)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `code` | string | não | Código do indicador da operação | — | — |
| `description` | string | não | Descrição | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoOperationIndicatorCodeListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Adequando sua integração à Reforma Tributária](../guias/adequando-sua-integração-à-reforma-tributária.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-codigos-de-operadores-de-indicacoes)

## Listar códigos de classificações tributárias

`asaasfy fiscal-info tax-classification-codes-list` · `GET /v3/fiscalInfo/taxClassificationCodes`

Tool MCP `asaas_fiscal_info` com `operation: "tax-classification-codes-list"`.

Lista, de forma paginada, os códigos de classificações tributárias disponíveis.

Use esta operação para obter os valores disponíveis para `ibsCbs.taxClassification` quando os dados de IBS/CBS forem aplicáveis à emissão da NFS-e.

Quando a situação tributária já estiver definida, utilize `taxSituationCode` para restringir a consulta às classificações vinculadas a essa situação. A escolha da classificação deve considerar as regras fiscais aplicáveis à operação.

#### Conteúdos relacionados

##### Guides

* [Adequando sua integração à Reforma Tributária](https://docs.asaas.com/docs/adequando-sua-integra%C3%A7%C3%A3o-%C3%A0-reforma-tribut%C3%A1ria)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `code` | string | não | Código da classificação tributária | — | — |
| `description` | string | não | Descrição | — | — |
| `taxSituationCode` | string | não | Código da situação tributária | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoTaxClassificationCodeListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Adequando sua integração à Reforma Tributária](../guias/adequando-sua-integração-à-reforma-tributária.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-codigos-de-classificacoes-tributarias)

## Listar códigos de situações tributárias

`asaasfy fiscal-info tax-situation-codes-list` · `GET /v3/fiscalInfo/taxSituationCodes`

Tool MCP `asaas_fiscal_info` com `operation: "tax-situation-codes-list"`.

Lista, de forma paginada, os códigos de situações tributárias disponíveis.

Use esta operação para obter os valores disponíveis para `ibsCbs.taxSituation` quando os dados de IBS/CBS forem aplicáveis à emissão da NFS-e.

A situação tributária também determina quais classificações tributárias podem ser aplicáveis. Depois de defini-la, utilize [Listar códigos de classificações tributárias](https://docs.asaas.com/reference/listar-codigos-de-classificacoes-tributarias) para consultar as classificações relacionadas.

A escolha da situação tributária deve considerar as regras fiscais aplicáveis ao serviço e à operação.

#### Conteúdos relacionados

##### Guides

* [Adequando sua integração à Reforma Tributária](https://docs.asaas.com/docs/adequando-sua-integra%C3%A7%C3%A3o-%C3%A0-reforma-tribut%C3%A1ria)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `code` | string | não | Código da situação tributária | — | — |
| `description` | string | não | Descrição | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FiscalInfoTaxSituationCodeListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Adequando sua integração à Reforma Tributária](../guias/adequando-sua-integração-à-reforma-tributária.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-codigos-de-situacoes-tributarias)
