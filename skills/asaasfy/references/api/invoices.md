# Notas fiscais

Os endpoints de Notas fiscais permitem configurar a emissão de Nota Fiscal de Serviço (NFS-e), criar e gerenciar notas e consultar os códigos fiscais necessários para preencher as operações.

### Operações disponíveis

* **Emissão e gerenciamento:** agende, consulte, atualize, emita antecipadamente ou cancele notas fiscais.
* **Configuração fiscal:** consulte as exigências do município, configure as informações fiscais da conta e defina o portal utilizado para emissão.
* **Serviços e códigos fiscais:** consulte serviços municipais, códigos NBS e os códigos fiscais utilizados nos cenários aplicáveis à emissão e à Reforma Tributária.

Para criar uma nova NFS-e, utilize o agendamento. A operação de emissão serve para antecipar o processamento de uma nota já agendada para uma data futura.

> ### Acompanhamento de mudanças
>
> Para acompanhar autorização, cancelamento e falhas das notas fiscais, utilize Webhooks em vez de consultar repetidamente os endpoints de listagem ou recuperação.
>
> [Consulte os eventos de Webhook para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais).

Para implementar o fluxo completo, consulte [Introdução - Notas Fiscais](https://docs.asaas.com/docs/notas-fiscais).

## Agendar nota fiscal

`asaasfy invoices create` · `POST /v3/invoices`

Tool MCP `asaas_invoices` com `operation: "create"`.

Cria uma Nota Fiscal de Serviço (NFS-e) e agenda sua emissão para a data informada em `effectiveDate`.

A nota pode ser vinculada a uma cobrança, a um parcelamento ou emitida de forma avulsa para um cliente. Informe pelo menos um entre `payment`, `installment` ou `customer` para definir sua origem.

O serviço deve ser informado por `municipalServiceId` ou `municipalServiceCode`, conforme a disponibilidade da prefeitura. Para contas que emitem pelo Portal Nacional, utilize `municipalServiceCode`, pois a lista de serviços municipais não fica disponível nesse cenário.

> ### Processamento da emissão
>
> O agendamento cria a nota e inicia o fluxo de emissão conforme `effectiveDate`, mas não confirma sua autorização pela prefeitura.
>
> Considere a NFS-e emitida quando ocorrer `INVOICE_AUTHORIZED`. Em caso de falha no processamento, trate `INVOICE_ERROR`.
>
> [Consulte os eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais).

Se uma nota já agendada com `effectiveDate` futura precisar ser emitida antecipadamente, utilize [Emitir uma nota fiscal](https://docs.asaas.com/reference/emitir-uma-nota-fiscal).

##### Operações com bens imóveis e a Reforma Tributária

Para serviços de locação, cessão, arrendamento, administração ou intermediação de bens imóveis, a Reforma Tributária exige o preenchimento de campos adicionais dentro de `taxes`: `operationTypeCode`, `referencedInvoiceAccessKeyList` e `realEstateInfo`. Esses campos só se aplicam a serviços com um Código de Tributação Nacional (`federalServiceTaxCode`) relacionado a imóveis; para os demais serviços, não os informe.

> ### Tomador da NFS-e como ente governamental
>
> As regras descritas nesta seção não contemplam o cenário em que o tomador da NFS-e é um ente governamental.

**Tipo de operação (**`taxes.operationTypeCode`**)**

Só pode ser informado quando o serviço utilizado na nota estiver configurado com um `federalServiceTaxCode` que inicie com `25.05`, `15.09`, `17.12` ou `10.05`. Para qualquer outro código, o campo não é aceito.

| Código | Significado                                            | Exige `referencedInvoiceAccessKeyList`? |
| ------ | ------------------------------------------------------ | --------------------------------------- |
| 1      | Fornecimento com pagamento posterior                   | Não                                     |
| 2      | Recebimento do pagamento com fornecimento já realizado | Sim                                     |
| 3      | Fornecimento com pagamento já realizado                | Sim                                     |
| 4      | Recebimento do pagamento com fornecimento posterior    | Não                                     |
| 5      | Fornecimento e recebimento do pagamento concomitantes  | Não                                     |

Se o serviço exigir o campo e ele não for informado, a API retorna *"Código do tipo de operação deve ser informado para este código de tributação nacional."*. Se for informado para um serviço que não permite, a API retorna *"Código do tipo de operação não pode ser informado para este código de tributação nacional."*. Fora do intervalo de 1 a 5, a API retorna *"Código do tipo de operação inválido. Deve ser um valor entre 1 e 5."*. Na resposta, o campo só aparece quando houver valor informado para a nota.

**Chave da NFS-e referenciada (**`taxes.referencedInvoiceAccessKeyList`**)**

Obrigatória quando `operationTypeCode` é `2` ou `3`, para que a prefeitura ou o Portal Nacional consigam vincular a nota às NFS-e já emitidas relacionadas à mesma operação. Cada chave deve conter exatamente 50 caracteres numéricos, com no mínimo 1 e no máximo 99 chaves por nota.

Se obrigatória e ausente, a API retorna *"A chave da NFS-e referenciada deve ser informada para o tipo de operação selecionado."*. Formato inválido em qualquer item retorna *"Chave da NFS-e referenciada inválida. Deve conter 50 caracteres numéricos."*. Acima de 99 chaves, a API retorna *"Quantidade de chaves de NFS-e referenciadas excede o limite permitido."*.

**Dados do imóvel (**`taxes.realEstateInfo`**)**

Depende de dois outros campos do serviço utilizado na nota: o Código de Tributação Nacional (`federalServiceTaxCode`) e o indicador de operação (`taxes.operationIndicatorCode`).

| `federalServiceTaxCode`                                                                                                                           | `operationIndicatorCode`       | `realEstateInfo` |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------- |
| um dos códigos `07.02.01`, `07.02.02`, `07.04.01`, `07.05.01`, `07.05.02`, `07.06.01`, `07.06.02`, `07.07.01`, `07.08.01`, `07.17.01`, `07.19.01` | qualquer                       | não permitido    |
| qualquer outro                                                                                                                                    | `020101`, `020201` ou `020301` | obrigatório      |
| qualquer outro                                                                                                                                    | qualquer outro valor           | não permitido    |

Se obrigatório e ausente, a API retorna *"As informações do imóvel devem ser informadas para o indicador de operação informado."*. Se não permitido e informado, a API retorna *"As informações do imóvel não podem ser informadas para este serviço ou indicador de operação."*. Na resposta, o objeto só aparece quando houver dados de imóvel associados à nota.

> ### Alterações via PUT
>
> Ao atualizar uma nota com [Atualizar nota fiscal](https://docs.asaas.com/reference/atualizar-nota-fiscal), se `operationTypeCode` for alterado para um valor que não exige mais `referencedInvoiceAccessKeyList`, ou se `operationIndicatorCode` for alterado para um valor fora do conjunto de imóvel, os respectivos campos (`referencedInvoiceAccessKeyList` ou `realEstateInfo`) são removidos automaticamente da nota.

#### Conteúdos relacionados

##### Guides

* [Emitindo notas fiscais de serviço](https://docs.asaas.com/docs/emitindo-notas-fiscais-de-servico)
* [Configurações de retenção e situação tributária de PIS/COFINS](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-de-reten%C3%A7%C3%A3o-e-situa%C3%A7%C3%A3o-tribut%C3%A1ria-de-piscofins)
* [Adequando sua integração à Reforma Tributária](https://docs.asaas.com/docs/adequando-sua-integra%C3%A7%C3%A3o-%C3%A0-reforma-tribut%C3%A1ria)

##### Webhooks

* [Eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `payment` | string | não | Identificador único da cobrança no Asaas | — | pay_637959110194 |
| `installment` | string | não | Identificador único do parcelamento no Asaas | — | — |
| `customer` | string | não | Identificador único do cliente no Asaas | — | cus_000000002750 |
| `serviceDescription` | string | sim | Descrição dos serviços da nota fiscal | — | — |
| `observations` | string | sim | Observações adicionais | — | Mensal referente aos trabalhos de Junho. |
| `externalReference` | string | não | Identificador da nota fiscal no seu sistema | — | — |
| `value` | number | sim | Valor total | — | 300 |
| `deductions` | number | sim | Deduções. As deduções não alteram o valor total da nota fiscal, mas alteram a base de cálculo do ISS | — | 10 |
| `effectiveDate` | string (date) | sim | Data de emissão da nota fiscal | — | 2024-08-20 |
| `municipalServiceId` | string | não | Identificador único do serviço municipal | — | — |
| `municipalServiceCode` | string | não | Código de serviço municipal | — | 1.01 |
| `municipalServiceName` | string | sim | Nome do serviço municipal. Se não for informado, será utilizado o atributo municipalServiceCode como nome para identificação. | — | Análise e desenvolvimento de sistemas |
| `updatePayment` | boolean | não | Atualizar o valor da cobrança com os impostos da nota já descontados. | — | — |
| `taxes` | object | sim | Impostos da nota fiscal | — | — |
| `taxes.nbsCode` | string | não | Código NBS (Nomenclatura Brasileira de Serviços) | — | 01.01 |
| `taxes.taxSituationCode` | string | não | Código de situação tributária | — | 011 |
| `taxes.taxClassificationCode` | string | não | Código de classificação tributária | — | 011001 |
| `taxes.operationIndicatorCode` | string | não | Código do indicador de operação | — | 020101 |
| `taxes.federalServiceTaxCode` | string | não | Código de Tributação Nacional do serviço. Quando não informado no cadastro, é utilizado o código do serviço; na edição, é mantido o código atual da nota. Informe null ou texto em branco para remover | — | 040801 |
| `taxes.retainIss` | boolean | sim | Tomador da nota fiscal deve reter ISS ou não | — | true |
| `taxes.iss` | number | sim | Alíquota ISS | — | 2 |
| `taxes.pisCofinsRetentionType` | string | não | Tipo de retenção de PIS/COFINS. Não envie este campo na requisição; ele é calculado automaticamente pelo Asaas com base nas alíquotas de PIS, COFINS e CSLL. Utilize o valor retornado na resposta para fins de conciliação | — | NOT_WITHHELD |
| `taxes.pisCofinsTaxStatus` | string | não | Situação tributária do PIS/COFINS. Obrigatória para clientes fora do Simples Nacional (regime normal) | — | STANDARD_TAXABLE_OPERATION |
| `taxes.operationPis` | number | não | Alíquota de PIS de operação (apuração própria do contribuinte). Não permitida para emitentes optantes pelo Simples Nacional | — | 0.65 |
| `taxes.operationCofins` | number | não | Alíquota de COFINS de operação (apuração própria do contribuinte). Não permitida para emitentes optantes pelo Simples Nacional | — | 3 |
| `taxes.pis` | number | sim | Alíquota PIS. Não permitida para emitentes optantes pelo Simples Nacional | — | 0.65 |
| `taxes.cofins` | number | sim | Alíquota COFINS. Não permitida para emitentes optantes pelo Simples Nacional | — | 3 |
| `taxes.csll` | number | sim | Alíquota CSLL. Não permitida para emitentes optantes pelo Simples Nacional | — | 9 |
| `taxes.inss` | number | sim | Alíquota INSS | — | 11 |
| `taxes.ir` | number | sim | Alíquota IR | — | 1.5 |
| `taxes.operationTypeCode` | integer (int32) | não | Código do tipo de operação da reforma tributária. Obrigatório para notas de serviços de locação, cessão ou usufruto de bens imóveis | — | 2 |
| `taxes.referencedInvoiceAccessKeyList` | array | não | Lista de chaves de acesso das NFS-e referenciadas por esta nota, exigida para determinados tipos de operação | — | — |
| `taxes.realEstateInfo` | object | não | Informações do imóvel, exigidas quando o indicador de operação corresponde a uma operação de locação, cessão ou usufruto de bem imóvel | — | — |
| `taxes.realEstateInfo.fiscalPropertyRegistration` | string | não | Inscrição fiscal do imóvel na prefeitura | — | 333 |
| `taxes.realEstateInfo.cibCode` | string | não | Código de Identificação do imóvel na Receita Federal (CIB). Informe o CIB ou o endereço completo do imóvel (address, addressNumber, province e postalCode), nunca os dois. Com o CIB, não envie nenhum campo de endereço, nem city ou complement | — | 34567890 |
| `taxes.realEstateInfo.city` | integer (int64) | não | Identificador da cidade do imóvel no Asaas. Quando não informado, a cidade é resolvida a partir do postalCode | — | 13660 |
| `taxes.realEstateInfo.address` | string | não | Logradouro do imóvel. Obrigatório, junto com addressNumber, province e postalCode, quando o CIB não for informado | — | Rua das Acácias |
| `taxes.realEstateInfo.addressNumber` | string | não | Número do imóvel | — | 100 |
| `taxes.realEstateInfo.complement` | string | não | Complemento do endereço do imóvel | — | Bloco A |
| `taxes.realEstateInfo.province` | string | não | Bairro do imóvel | — | Centro |
| `taxes.realEstateInfo.postalCode` | string | não | CEP do imóvel | — | 89201002 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InvoiceGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Eventos para notas fiscais](../guias/webhook-para-notas-fiscais.md)
- [Emitindo notas fiscais de serviço](../guias/emitindo-notas-fiscais-de-servico.md)
- [Configurações de retenção e situação tributária de PIS/COFINS](../guias/configurações-de-retenção-e-situação-tributária-de-piscofins.md)
- [Adequando sua integração à Reforma Tributária](../guias/adequando-sua-integração-à-reforma-tributária.md)

[Documentação oficial](https://docs.asaas.com/reference/agendar-nota-fiscal)

## Listar notas fiscais

`asaasfy invoices list` · `GET /v3/invoices`

Tool MCP `asaas_invoices` com `operation: "list"`.

Lista as notas fiscais cadastradas na conta conforme os filtros informados.

Use esta operação para consultas pontuais, conciliação ou localização de notas por período, cliente, cobrança, parcelamento, referência externa ou status. Os filtros podem ser combinados e, quando nenhum registro corresponder aos critérios informados, a listagem será retornada sem itens.

Para consultar uma nota específica pelo ID, utilize [Recuperar uma única nota fiscal](https://docs.asaas.com/reference/recuperar-uma-nota-fiscal).

> ### Acompanhamento de mudanças
>
> Para acompanhar criação, atualização, envio à prefeitura, autorização, cancelamento e falhas das notas fiscais, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para consultas pontuais, recuperação histórica ou conciliação.
>
> [Consulte os eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais).

#### Conteúdos relacionados

##### Guides

* [Notas fiscais](https://docs.asaas.com/docs/notas-fiscais-2)

##### Webhooks

* [Eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `effectiveDate[Ge]` | string | não | Filtrar a partir de uma data de emissão | — | — |
| `effectiveDate[Le]` | string | não | Filtrar até uma data de emissão | — | — |
| `payment` | string | não | Filtrar pelo identificador único da cobrança | — | — |
| `installment` | string | não | Filtrar pelo identificador único do parcelamento | — | — |
| `externalReference` | string | não | Filtrar pelo identificador da nota fiscal no seu sistema | — | — |
| `status` | string | não | Filtrar por situação | — | — |
| `customer` | string | não | Filtrar pelo identificador único do cliente | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InvoiceListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Eventos para notas fiscais](../guias/webhook-para-notas-fiscais.md)
- [Notas fiscais](../guias/notas-fiscais-2.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-notas-fiscais)

## Atualizar nota fiscal

`asaasfy invoices update` · `PUT /v3/invoices/{id}`

Tool MCP `asaas_invoices` com `operation: "update"`.

Atualiza os dados de uma Nota Fiscal de Serviço (NFS-e) ainda não emitida.

Use esta operação para alterar uma nota com status `SCHEDULED` ou `ERROR`. Após a emissão, os dados da nota não podem mais ser modificados por este endpoint.

> ### Restrição de atualização
>
> Apenas notas com status `SCHEDULED` ou `ERROR` podem ser atualizadas.

A atualização dos dados não representa a emissão da NFS-e. Para acompanhar as etapas posteriores do processamento, utilize os [Webhooks de notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais).

##### Operações com bens imóveis e a Reforma Tributária

Para serviços de locação, cessão, arrendamento, administração ou intermediação de bens imóveis, a Reforma Tributária exige o preenchimento de campos adicionais dentro de `taxes`: `operationTypeCode`, `referencedInvoiceAccessKeyList` e `realEstateInfo`. Esses campos só se aplicam a serviços com um Código de Tributação Nacional (`federalServiceTaxCode`) relacionado a imóveis; para os demais serviços, não os informe.

**Tipo de operação (**`taxes.operationTypeCode`**)**

Só pode ser informado quando o serviço utilizado na nota estiver configurado com um `federalServiceTaxCode` que inicie com `25.05`, `15.09`, `17.12` ou `10.05`. Para qualquer outro código, o campo não é aceito.

| Código | Significado                                            | Exige `referencedInvoiceAccessKeyList`? |
| ------ | ------------------------------------------------------ | --------------------------------------- |
| 1      | Fornecimento com pagamento posterior                   | Não                                     |
| 2      | Recebimento do pagamento com fornecimento já realizado | Sim                                     |
| 3      | Fornecimento com pagamento já realizado                | Sim                                     |
| 4      | Recebimento do pagamento com fornecimento posterior    | Não                                     |
| 5      | Fornecimento e recebimento do pagamento concomitantes  | Não                                     |

Se o serviço exigir o campo e ele não for informado, a API retorna *"Código do tipo de operação deve ser informado para este código de tributação nacional."*. Se for informado para um serviço que não permite, a API retorna *"Código do tipo de operação não pode ser informado para este código de tributação nacional."*. Fora do intervalo de 1 a 5, a API retorna *"Código do tipo de operação inválido. Deve ser um valor entre 1 e 5."*.

**Chave da NFS-e referenciada (**`taxes.referencedInvoiceAccessKeyList`**)**

Obrigatória quando `operationTypeCode` é `2` ou `3`, para que a prefeitura ou o Portal Nacional consigam vincular a nota às NFS-e já emitidas relacionadas à mesma operação. Cada chave deve conter exatamente 50 caracteres numéricos, com no mínimo 1 e no máximo 99 chaves por nota.

Se obrigatória e ausente, a API retorna *"A chave da NFS-e referenciada deve ser informada para o tipo de operação selecionado."*. Formato inválido em qualquer item retorna *"Chave da NFS-e referenciada inválida. Deve conter 50 caracteres numéricos."*. Acima de 99 chaves, a API retorna *"Quantidade de chaves de NFS-e referenciadas excede o limite permitido."*.

**Dados do imóvel (**`taxes.realEstateInfo`**)**

Depende de dois outros campos do serviço utilizado na nota: o Código de Tributação Nacional (`federalServiceTaxCode`) e o indicador de operação (`taxes.operationIndicatorCode`).

| `federalServiceTaxCode`                                                                                                                           | `operationIndicatorCode`       | `realEstateInfo` |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------- |
| um dos códigos `07.02.01`, `07.02.02`, `07.04.01`, `07.05.01`, `07.05.02`, `07.06.01`, `07.06.02`, `07.07.01`, `07.08.01`, `07.17.01`, `07.19.01` | qualquer                       | não permitido    |
| qualquer outro                                                                                                                                    | `020101`, `020201` ou `020301` | obrigatório      |
| qualquer outro                                                                                                                                    | qualquer outro valor           | não permitido    |

Se obrigatório e ausente, a API retorna *"As informações do imóvel devem ser informadas para o indicador de operação informado."*. Se não permitido e informado, a API retorna *"As informações do imóvel não podem ser informadas para este serviço ou indicador de operação."*.

> ### Campos não enviados na atualização
>
> Ao atualizar uma nota fiscal, se `operationTypeCode`, `referencedInvoiceAccessKeyList` ou `realEstateInfo` não forem enviados no payload, os valores já registrados na nota são mantidos.
>
> Enviar um desses campos, mesmo com valor vazio ou `null`, altera ou remove o valor atualmente registrado. Por isso, envie apenas os campos que deseja modificar.

> ### Remoção automática ao atualizar
>
> Se `operationTypeCode` for alterado para um valor que não exige mais `referencedInvoiceAccessKeyList`, a lista de chaves é removida automaticamente da nota. Se `operationIndicatorCode` for alterado para um valor fora do conjunto de imóvel, `realEstateInfo` é removido automaticamente da nota.

#### Conteúdos relacionados

##### Guides

* [Configurações de retenção e situação tributária de PIS/COFINS](https://docs.asaas.com/docs/configura%C3%A7%C3%B5es-de-reten%C3%A7%C3%A3o-e-situa%C3%A7%C3%A3o-tribut%C3%A1ria-de-piscofins)
* [Notas fiscais](https://docs.asaas.com/docs/notas-fiscais-2)
* [Adequando sua integração à Reforma Tributária](https://docs.asaas.com/docs/adequando-sua-integra%C3%A7%C3%A3o-%C3%A0-reforma-tribut%C3%A1ria)

##### Webhooks

* [Eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da nota fiscal no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `serviceDescription` | string | não | Descrição dos serviços da nota fiscal | — | — |
| `observations` | string | não | Observações adicionais | — | Mensal referente aos trabalhos de Junho. |
| `externalReference` | string | não | Identificador da nota fiscal no seu sistema | — | — |
| `value` | number | não | Valor total | — | 300 |
| `deductions` | number | não | Deduções. As deduções não alteram o valor total da nota fiscal, mas alteram a base de cálculo do ISS | — | 10 |
| `effectiveDate` | string (date) | não | Data de emissão da nota fiscal | — | 2024-08-20 |
| `updatePayment` | boolean | não | Atualizar o valor da cobrança com os impostos da nota já descontados. | — | — |
| `taxes` | object | não | Impostos da nota fiscal | — | — |
| `taxes.nbsCode` | string | não | Código NBS (Nomenclatura Brasileira de Serviços) | — | 01.01 |
| `taxes.taxSituationCode` | string | não | Código de situação tributária | — | 011 |
| `taxes.taxClassificationCode` | string | não | Código de classificação tributária | — | 011001 |
| `taxes.operationIndicatorCode` | string | não | Código do indicador de operação | — | 020101 |
| `taxes.federalServiceTaxCode` | string | não | Código de Tributação Nacional do serviço. Quando não informado no cadastro, é utilizado o código do serviço; na edição, é mantido o código atual da nota. Informe null ou texto em branco para remover | — | 040801 |
| `taxes.retainIss` | boolean | sim | Tomador da nota fiscal deve reter ISS ou não | — | true |
| `taxes.iss` | number | sim | Alíquota ISS | — | 2 |
| `taxes.pisCofinsRetentionType` | string | não | Tipo de retenção de PIS/COFINS. Não envie este campo na requisição; ele é calculado automaticamente pelo Asaas com base nas alíquotas de PIS, COFINS e CSLL. Utilize o valor retornado na resposta para fins de conciliação | — | NOT_WITHHELD |
| `taxes.pisCofinsTaxStatus` | string | não | Situação tributária do PIS/COFINS. Obrigatória para clientes fora do Simples Nacional (regime normal) | — | STANDARD_TAXABLE_OPERATION |
| `taxes.operationPis` | number | não | Alíquota de PIS de operação (apuração própria do contribuinte). Não permitida para emitentes optantes pelo Simples Nacional | — | 0.65 |
| `taxes.operationCofins` | number | não | Alíquota de COFINS de operação (apuração própria do contribuinte). Não permitida para emitentes optantes pelo Simples Nacional | — | 3 |
| `taxes.pis` | number | sim | Alíquota PIS. Não permitida para emitentes optantes pelo Simples Nacional | — | 0.65 |
| `taxes.cofins` | number | sim | Alíquota COFINS. Não permitida para emitentes optantes pelo Simples Nacional | — | 3 |
| `taxes.csll` | number | sim | Alíquota CSLL. Não permitida para emitentes optantes pelo Simples Nacional | — | 9 |
| `taxes.inss` | number | sim | Alíquota INSS | — | 11 |
| `taxes.ir` | number | sim | Alíquota IR | — | 1.5 |
| `taxes.operationTypeCode` | integer (int32) | não | Código do tipo de operação da reforma tributária. Obrigatório para notas de serviços de locação, cessão ou usufruto de bens imóveis | — | 2 |
| `taxes.referencedInvoiceAccessKeyList` | array | não | Lista de chaves de acesso das NFS-e referenciadas por esta nota, exigida para determinados tipos de operação | — | — |
| `taxes.realEstateInfo` | object | não | Informações do imóvel, exigidas quando o indicador de operação corresponde a uma operação de locação, cessão ou usufruto de bem imóvel | — | — |
| `taxes.realEstateInfo.fiscalPropertyRegistration` | string | não | Inscrição fiscal do imóvel na prefeitura | — | 333 |
| `taxes.realEstateInfo.cibCode` | string | não | Código de Identificação do imóvel na Receita Federal (CIB). Informe o CIB ou o endereço completo do imóvel (address, addressNumber, province e postalCode), nunca os dois. Com o CIB, não envie nenhum campo de endereço, nem city ou complement | — | 34567890 |
| `taxes.realEstateInfo.city` | integer (int64) | não | Identificador da cidade do imóvel no Asaas. Quando não informado, a cidade é resolvida a partir do postalCode | — | 13660 |
| `taxes.realEstateInfo.address` | string | não | Logradouro do imóvel. Obrigatório, junto com addressNumber, province e postalCode, quando o CIB não for informado | — | Rua das Acácias |
| `taxes.realEstateInfo.addressNumber` | string | não | Número do imóvel | — | 100 |
| `taxes.realEstateInfo.complement` | string | não | Complemento do endereço do imóvel | — | Bloco A |
| `taxes.realEstateInfo.province` | string | não | Bairro do imóvel | — | Centro |
| `taxes.realEstateInfo.postalCode` | string | não | CEP do imóvel | — | 89201002 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InvoiceGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para notas fiscais](../guias/webhook-para-notas-fiscais.md)
- [Configurações de retenção e situação tributária de PIS/COFINS](../guias/configurações-de-retenção-e-situação-tributária-de-piscofins.md)
- [Notas fiscais](../guias/notas-fiscais-2.md)
- [Adequando sua integração à Reforma Tributária](../guias/adequando-sua-integração-à-reforma-tributária.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-nota-fiscal)

## Recuperar uma única nota fiscal

`asaasfy invoices get` · `GET /v3/invoices/{id}`

Tool MCP `asaas_invoices` com `operation: "get"`.

Recupera os dados de uma Nota Fiscal de Serviço (NFS-e) pelo ID.

Use esta operação para consultar pontualmente o estado atual e os dados de uma nota específica. Para localizar notas quando o ID não for conhecido, utilize [Listar notas fiscais](https://docs.asaas.com/reference/listar-notas-fiscais).

> ### Acompanhamento de mudanças
>
> Para acompanhar emissão, atualização, cancelamento e falhas, utilize Webhooks em vez de consultar este endpoint repetidamente.
>
> Use este `GET` para recuperação pontual, confirmação do estado atual ou conciliação.
>
> [Consulte os eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais).

#### Conteúdos relacionados

##### Guides

* [Notas fiscais](https://docs.asaas.com/docs/notas-fiscais-2)

##### Webhooks

* [Eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da nota fiscal no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InvoiceGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para notas fiscais](../guias/webhook-para-notas-fiscais.md)
- [Notas fiscais](../guias/notas-fiscais-2.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-nota-fiscal)

## Emitir uma nota fiscal

`asaasfy invoices authorize` · `POST /v3/invoices/{id}/authorize`

Tool MCP `asaas_invoices` com `operation: "authorize"`.

Antecipa o processamento de emissão de uma Nota Fiscal de Serviço (NFS-e) já agendada.

Use esta operação quando a nota já existir com `effectiveDate` futura e precisar ser emitida antes da data prevista. A chamada não cria uma nova nota fiscal.

> ### Processamento da emissão
>
> A resposta desta operação não confirma que a NFS-e foi autorizada pela prefeitura.
>
> Acompanhe o processamento por Webhooks. `INVOICE_AUTHORIZED` confirma a emissão da nota e `INVOICE_ERROR` informa uma falha no processamento.
>
> [Consulte os eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais).

Para consultar pontualmente o estado atual da nota, utilize [Recuperar uma única nota fiscal](https://docs.asaas.com/reference/recuperar-uma-nota-fiscal).

#### Conteúdos relacionados

##### Guides

* [Emitindo notas fiscais de serviço](https://docs.asaas.com/docs/emitindo-notas-fiscais-de-servico)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da nota fiscal no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InvoiceGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para notas fiscais](../guias/webhook-para-notas-fiscais.md)
- [Emitindo notas fiscais de serviço](../guias/emitindo-notas-fiscais-de-servico.md)

[Documentação oficial](https://docs.asaas.com/reference/emitir-uma-nota-fiscal)

## Cancelar uma nota fiscal

`asaasfy invoices cancel` · `POST /v3/invoices/{id}/cancel`

Tool MCP `asaas_invoices` com `operation: "cancel"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Solicita o cancelamento de uma Nota Fiscal de Serviço (NFS-e).

O cancelamento junto à prefeitura depende das regras do município e do estado atual da nota. Antes da operação, consulte `supportsCancellation` em [Listar configurações municipais](https://docs.asaas.com/reference/listar-configuracoes-municipais) para verificar se a prefeitura permite cancelamento automático via integração.

Quando `cancelOnlyOnAsaas` for utilizado, o cancelamento fica restrito ao Asaas.

> ### Processamento do cancelamento
>
> Quando o cancelamento depender da prefeitura, a solicitação pode permanecer em processamento antes de ser concluída ou recusada.
>
> Acompanhe o resultado pelos eventos `INVOICE_PROCESSING_CANCELLATION`, `INVOICE_CANCELED` e `INVOICE_CANCELLATION_DENIED`.
>
> [Consulte os eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais).

#### Conteúdos relacionados

##### Guides

* [Configurar informações fiscais](https://docs.asaas.com/docs/configurar-informacoes-fiscais)

##### Webhooks

* [Eventos para notas fiscais](https://docs.asaas.com/docs/webhook-para-notas-fiscais)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da nota fiscal no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `cancelOnlyOnAsaas` | boolean | não | Cancelar nota fiscal somente no Asaas | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | InvoiceGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Eventos para notas fiscais](../guias/webhook-para-notas-fiscais.md)
- [Configurar informações fiscais](../guias/configurar-informacoes-fiscais.md)

[Documentação oficial](https://docs.asaas.com/reference/cancelar-uma-nota-fiscal)
