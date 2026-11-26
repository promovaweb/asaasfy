# Link de pagamentos

Os endpoints de Link de Pagamento permitem criar e gerenciar páginas de pagamento hospedadas pelo Asaas, nas quais o pagador informa seus dados para gerar uma cobrança avulsa, parcelada ou recorrente.

A criação do link não gera imediatamente um cliente ou uma cobrança. Esses recursos são criados quando o pagador utiliza o link e a cobrança é gerada.

### Operações disponíveis

* **Criação e configuração:** crie Links de Pagamento e altere suas configurações conforme o modelo de cobrança oferecido ao pagador.
* **Consulta e gerenciamento:** liste ou recupere links existentes, atualize suas configurações, remova links ou restaure links removidos.
* **Imagens:** adicione e gerencie imagens vinculadas ao Link de Pagamento, incluindo a definição da imagem principal.

> ### Acompanhamento de pagamentos
>
> As cobranças geradas pelo Link de Pagamento seguem o fluxo de eventos de cobrança. Utilize Webhooks para acompanhar pagamentos e mudanças de estado.
>
> [Consulte os eventos de Webhook para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

Para conhecer os modelos de cobrança e escolher quando utilizar esse recurso, consulte [Introdução - Link de pagamento](https://docs.asaas.com/docs/link-de-pagamentos).

## Criar um link de pagamentos

`asaasfy payment-links create` · `POST /v3/paymentLinks`

Tool MCP `asaas_payment_links` com `operation: "create"`.

Cria um Link de Pagamento para gerar cobranças a partir dos dados informados pelo pagador em uma página hospedada pelo Asaas.

A criação do link não cria imediatamente uma cobrança nem um cliente. Esses recursos são criados quando o pagador preenche o Link de Pagamento e a cobrança é gerada.

Se o link permitir pagamento por boleto, informe `dueDateLimitDays` para definir quantos dias úteis o boleto poderá ser pago após sua geração.

Quando `chargeType` for `INSTALLMENT`, `maxInstallmentCount` define a quantidade máxima de parcelas disponível ao pagador. Se não for informado, o valor padrão é `1`.

Quando `chargeType` for `RECURRENT`, informe `subscriptionCycle` para definir a periodicidade da assinatura criada pelo link.

#### Conteúdos relacionados

##### Guides

* [Introdução ao Link de Pagamento](https://docs.asaas.com/docs/link-de-pagamentos)
* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | sim | Nome do link de pagamentos | — | Venda de livros |
| `description` | string | não | Descrição do link de pagamentos | — | Qualquer livro por apenas R$: 50,00 |
| `endDate` | string | não | Data de encerramento | — | 2024-09-05 |
| `value` | number | não | Valor do link de pagamentos, caso não informado o pagador poderá informar o quanto deseja pagar | — | 50 |
| `billingType` | string | sim | Forma de pagamento permitida | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | UNDEFINED |
| `chargeType` | string | sim | Forma de cobrança | ["DETACHED","RECURRENT","INSTALLMENT"] | DETACHED |
| `dueDateLimitDays` | integer (int32) | não | Quantidade de dias úteis que o seu cliente poderá pagar após o boleto ser gerado (Para forma de pagamento como Boleto) | — | 10 |
| `subscriptionCycle` | string | não | Periodicidade da cobrança, caso o chargeType seja RECURRENT | ["WEEKLY","BIWEEKLY","MONTHLY","BIMONTHLY","QUARTERLY","SEMIANNUALLY","YEARLY"] | MONTHLY |
| `maxInstallmentCount` | integer (int32) | não | Quantidade máxima de parcelas que seu cliente poderá parcelar o valor do link de pagamentos caso a forma de cobrança selecionado seja Parcelamento. Caso não informado o valor padrão será de 1 parcela | — | 1 |
| `externalReference` | string | não | Campo livre para busca | — | 1287 |
| `notificationEnabled` | boolean | não | Define se os clientes cadastrados pelo link de pagamentos terão as notificações habilitadas. Caso não seja informado o valor padrão será true | — | false |
| `callback` | object | não | Informações de redirecionamento automático após pagamento do link de pagamento | — | — |
| `callback.successUrl` | string | sim | URL que o cliente será redirecionado após o pagamento com sucesso da fatura ou link de pagamento | — | — |
| `callback.autoRedirect` | boolean | não | Definir se o cliente será redirecionado automaticamente ou será apenas informado com um botão para retornar ao site. O padrão é true, caso queira desativar informar false | — | — |
| `isAddressRequired` | boolean | não | True para tornar obrigatório o preenchimento de dados de endereço no checkout. | — | true |
| `limit` | integer (int32) | não | Quantidade máxima de vendas do link de pagamentos. Ao atingir o limite, o link não aceita novas compras. Se não informado, não há limite. Na atualização, envie null para remover o limite | — | 100 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Introdução - Link de pagamento](../guias/link-de-pagamentos.md)
- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-um-link-de-pagamentos)

## Listar links de pagamentos

`asaasfy payment-links list` · `GET /v3/paymentLinks`

Tool MCP `asaas_payment_links` com `operation: "list"`.

Lista os Links de Pagamento cadastrados na conta conforme os filtros informados.

Use esta operação para localizar links existentes, incluindo links ativos, inativos ou removidos quando os filtros correspondentes forem utilizados.

A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao).

#### Conteúdos relacionados

##### Guides

* [Introdução ao Link de Pagamento](https://docs.asaas.com/docs/link-de-pagamentos)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `active` | boolean | não | Filtrar por links de pagamentos ativados ou desativados | — | — |
| `includeDeleted` | boolean | não | True para recuperar também os links de pagamentos removidos | — | — |
| `name` | string | não | Filtrar pelo nome do link de pagamentos | — | — |
| `externalReference` | string | não | Filtrar pelo Identificador do seu sistema | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Introdução - Link de pagamento](../guias/link-de-pagamentos.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-links-de-pagamentos)

## Atualizar um link de pagamentos

`asaasfy payment-links update` · `PUT /v3/paymentLinks/{id}`

Tool MCP `asaas_payment_links` com `operation: "update"`.

Atualiza as configurações de um Link de Pagamento existente.

Use esta operação quando a configuração do link precisar ser alterada sem criar um novo Link de Pagamento.

Se a atualização fizer com que o link permita pagamento por boleto, informe `dueDateLimitDays`.

Quando `chargeType` for `RECURRENT`, informe `subscriptionCycle` para definir a periodicidade da assinatura. Para `INSTALLMENT`, utilize `maxInstallmentCount` para definir a quantidade máxima de parcelas disponível ao pagador.

Para adicionar ou alterar o redirecionamento após o pagamento, utilize `callback`.

#### Conteúdos relacionados

##### Guides

* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)
* [Redirecionamento após o pagamento](https://docs.asaas.com/docs/redirecionamento-apos-o-pagamento)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | não | Nome do link de pagamentos | — | Venda de livros |
| `description` | string | não | Descrição do link de pagamentos | — | Qualquer livro por apenas R$: 50,00 |
| `endDate` | string | não | Data de encerramento | — | 2024-09-05 |
| `value` | number | não | Valor do link de pagamentos, caso não informado o pagador poderá informar o quanto deseja pagar | — | 50 |
| `active` | boolean | não | Determina se o link de pagamentos está ativo | — | true |
| `billingType` | string | não | Forma de pagamento permitida | ["UNDEFINED","BOLETO","CREDIT_CARD","PIX"] | UNDEFINED |
| `chargeType` | string | não | Forma de cobrança | ["DETACHED","RECURRENT","INSTALLMENT"] | DETACHED |
| `dueDateLimitDays` | integer (int32) | não | Quantidade de dias úteis que o seu cliente poderá pagar após o boleto ser gerado (Para forma de pagamento como Boleto) | — | 10 |
| `subscriptionCycle` | string | não | Periodicidade da cobrança, caso o chargeType seja RECURRENT | ["WEEKLY","BIWEEKLY","MONTHLY","BIMONTHLY","QUARTERLY","SEMIANNUALLY","YEARLY"] | MONTHLY |
| `maxInstallmentCount` | integer (int32) | não | Quantidade máxima de parcelas que seu cliente poderá parcelar o valor do link de pagamentos caso a forma de cobrança selecionado seja Parcelamento. Caso não informado o valor padrão será de 1 parcela | — | 1 |
| `externalReference` | string | não | Campo livre para busca | — | 2323 |
| `notificationEnabled` | boolean | não | Define se os clientes cadastrados pelo link de pagamentos terão as notificações habilitadas. Caso não seja informado o valor padrão será true | — | false |
| `callback` | object | não | Informações de redirecionamento automático após pagamento do link de pagamento | — | — |
| `callback.successUrl` | string | sim | URL que o cliente será redirecionado após o pagamento com sucesso da fatura ou link de pagamento | — | — |
| `callback.autoRedirect` | boolean | não | Definir se o cliente será redirecionado automaticamente ou será apenas informado com um botão para retornar ao site. O padrão é true, caso queira desativar informar false | — | — |
| `limit` | integer (int32) | não | Quantidade máxima de vendas do link de pagamentos. Ao atingir o limite, o link não aceita novas compras. Se não informado, não há limite. Na atualização, envie null para remover o limite | — | 100 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)
- [Redirecionamento após o pagamento](../guias/redirecionamento-apos-o-pagamento.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-um-link-de-pagamentos)

## Recuperar um único link de pagamentos

`asaasfy payment-links get` · `GET /v3/paymentLinks/{id}`

Tool MCP `asaas_payment_links` com `operation: "get"`.

Recupera os dados atuais de um Link de Pagamento pelo ID.

Use esta operação para consultar pontualmente a configuração de um link já identificado, como forma de cobrança, formas de pagamento, valor e situação atual.

A resposta representa a configuração atual do Link de Pagamento. Para acompanhar as cobranças geradas pelo link e seus pagamentos, utilize os Webhooks de cobranças.

#### Conteúdos relacionados

##### Guides

* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)
* [Introdução ao Link de Pagamento](https://docs.asaas.com/docs/link-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)
- [Introdução - Link de pagamento](../guias/link-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-link-de-pagamentos)

## Remover um link de pagamentos

`asaasfy payment-links delete` · `DELETE /v3/paymentLinks/{id}`

Tool MCP `asaas_payment_links` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove um Link de Pagamento existente e impede novos pagamentos por esse link.

Se a intenção for apenas interromper temporariamente novos pagamentos, [atualize o Link de Pagamento](https://docs.asaas.com/reference/atualizar-um-link-de-pagamentos) e defina `active` como `false`.

> ### Restauração
>
> Um Link de Pagamento removido pode ser restaurado posteriormente.
>
> [Consulte Restaurar um link de pagamentos](https://docs.asaas.com/reference/restaurar-um-link-de-pagamentos).

#### Conteúdos relacionados

##### Guides

* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-um-link-de-pagamentos)

## Restaurar um link de pagamentos

`asaasfy payment-links restore` · `POST /v3/paymentLinks/{id}/restore`

Tool MCP `asaas_payment_links` com `operation: "restore"`.

Restaura um Link de Pagamento removido pelo ID.

Use esta operação para recuperar um link que foi removido anteriormente, sem criar um novo Link de Pagamento.

Para localizar links removidos, utilize [Listar links de pagamentos](https://docs.asaas.com/reference/listar-links-de-pagamentos) com o filtro `includeDeleted`.

Se o link estiver apenas desativado, utilize [Atualizar um link de pagamentos](https://docs.asaas.com/reference/atualizar-um-link-de-pagamentos) para alterar sua configuração.

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/restaurar-um-link-de-pagamentos)

## Adicionar uma imagem a um link de pagamentos

`asaasfy payment-links images-create` · `POST /v3/paymentLinks/{id}/images`

Tool MCP `asaas_payment_links` com `operation: "images-create"`.

Adiciona uma imagem a um Link de Pagamento existente.

Cada Link de Pagamento pode possuir no máximo 5 imagens.

A operação exige a permissão `PAYMENT_LINK:WRITE`.

#### Conteúdos relacionados

##### Guides

* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`multipart/form-data`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `main` | boolean | não | true para definir como a imagem principal | — | true |
| `image` | string (binary) | não | Arquivo | — | — |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkFileGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/adicionar-uma-imagem-a-um-link-de-pagamentos)

## Listar imagens de um link de pagamentos

`asaasfy payment-links images-list` · `GET /v3/paymentLinks/{id}/images`

Tool MCP `asaas_payment_links` com `operation: "images-list"`.

Lista as imagens vinculadas a um Link de Pagamento.

Use esta operação para recuperar as imagens cadastradas e seus respectivos IDs, necessários para consultar, remover ou definir uma imagem como principal.

Cada Link de Pagamento pode possuir no máximo 5 imagens.

A operação exige a permissão `PAYMENT_LINK:READ`.

#### Conteúdos relacionados

##### Guides

* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkFileListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-imagens-de-um-link-de-pagamentos)

## Recuperar uma única imagem do link de pagamentos

`asaasfy payment-links images-get` · `GET /v3/paymentLinks/{paymentLinkId}/images/{imageId}`

Tool MCP `asaas_payment_links` com `operation: "images-get"`.

Recupera uma imagem específica vinculada a um Link de Pagamento.

Use esta operação para consultar uma imagem já identificada pelo ID. A resposta representa os dados atuais da imagem vinculada ao link.

Para localizar os IDs das imagens cadastradas, utilize [Listar imagens de um link de pagamentos](https://docs.asaas.com/reference/listar-imagens-de-um-link-de-pagamentos).

A operação exige a permissão `PAYMENT_LINK:READ`.

#### Conteúdos relacionados

##### Guides

* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `paymentLinkId` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |
| `imageId` | string | sim | Identificador único da imagem do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkFileGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-uma-unica-imagem-do-link-de-pagamentos)

## Remover uma imagem do link de pagamentos

`asaasfy payment-links images-delete` · `DELETE /v3/paymentLinks/{paymentLinkId}/images/{imageId}`

Tool MCP `asaas_payment_links` com `operation: "images-delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove uma imagem vinculada a um Link de Pagamento.

Use esta operação quando uma imagem cadastrada não deve mais permanecer associada ao link.

Para definir outra imagem como principal, utilize [Definir imagem principal do link de pagamentos](https://docs.asaas.com/reference/definir-imagem-principal-do-link-de-pagamentos).

#### Conteúdos relacionados

##### Guides

* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `paymentLinkId` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |
| `imageId` | string | sim | Identificador único da imagem do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkFileDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/remover-uma-imagem-do-link-de-pagamentos)

## Definir imagem principal do link de pagamentos

`asaasfy payment-links images-set-main` · `PUT /v3/paymentLinks/{paymentLinkId}/images/{imageId}/setAsMain`

Tool MCP `asaas_payment_links` com `operation: "images-set-main"`.

Define uma imagem já vinculada a um Link de Pagamento como imagem principal.

Use esta operação quando uma imagem cadastrada anteriormente precisar passar a ser a imagem principal do link.

Para definir uma nova imagem como principal durante o próprio upload, utilize [Adicionar uma imagem a um link de pagamentos](https://docs.asaas.com/reference/adicionar-uma-imagem-a-um-link-de-pagamentos) com `main: true`.

#### Conteúdos relacionados

##### Guides

* [Criando um Link de Pagamento](https://docs.asaas.com/docs/criando-um-link-de-pagamentos)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `paymentLinkId` | string | sim | Identificador único do seu link de pagamentos no Asaas | — | — |
| `imageId` | string | sim | Identificador único da imagem do seu link de pagamentos no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentLinkFileGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Criando um link de pagamentos](../guias/criando-um-link-de-pagamentos.md)

[Documentação oficial](https://docs.asaas.com/reference/definir-imagem-principal-do-link-de-pagamentos)
