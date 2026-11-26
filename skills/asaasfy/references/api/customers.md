# Clientes

Os endpoints de Clientes permitem cadastrar, consultar e manter os dados dos clientes vinculados à conta Asaas. O cliente representa o pagador utilizado em cobranças, assinaturas e outras operações que dependem de um cadastro prévio.

### Operações disponíveis

* **Cadastro:** crie novos clientes para utilizar nas operações vinculadas a pagadores.
* **Consulta:** liste os clientes da conta ou recupere um cadastro específico.
* **Gerenciamento:** atualize dados cadastrais, remova clientes ou restaure cadastros removidos.
* **Notificações:** consulte as configurações de notificações de cobrança associadas a um cliente.

Para implementar o cadastro e utilizar o cliente nas próximas etapas da integração, consulte [Cadastro de clientes](https://docs.asaas.com/docs/criando-um-cliente). Para configurar as comunicações enviadas aos clientes, consulte [Introdução - Notificações](https://docs.asaas.com/docs/notificacoes).

## Criar novo cliente

`asaasfy customers create` · `POST /v3/customers`

Tool MCP `asaas_customers` com `operation: "create"`.

Cria um novo cliente na conta Asaas. Use esta operação para registrar um pagador que será referenciado em cobranças, assinaturas e outras operações vinculadas a clientes.

A resposta representa o cliente criado e inclui seu ID no Asaas. Armazene esse identificador para reutilizá-lo nas operações posteriores.

A API permite a criação de clientes duplicados. Se sua integração exigir unicidade cadastral, consulte os clientes existentes antes da criação. Em caso de timeout ou resposta inconclusiva, verifique se o cadastro foi criado antes de repetir a requisição.

Quando `postalCode` é informado, o Asaas pode preencher automaticamente dados do endereço com base no CEP. Informe `addressNumber` separadamente quando aplicável.

> ### **Clientes estrangeiros**
>
> Para cadastrar um pagador estrangeiro, informe `foreignCustomer: true`.
>
> Em Produção, o recurso depende de liberação para a conta. No Sandbox, habilite **Pagadores estrangeiros** nas [configurações da conta](https://docs.asaas.com/docs/como-configurar-sua-conta-no-sandbox).

#### Conteúdos relacionados

##### Guides

* [Cadastro de clientes](https://docs.asaas.com/docs/criando-um-cliente)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | sim | Nome do cliente | — | John Doe |
| `cpfCnpj` | string | sim | CPF ou CNPJ do cliente | — | 24971563792 |
| `email` | string | não | Email do cliente | — | john.doe@asaas.com.br |
| `phone` | string | não | Fone fixo | — | 4738010919 |
| `mobilePhone` | string | não | Fone celular | — | 4799376637 |
| `address` | string | não | Logradouro | — | Av. Paulista |
| `addressNumber` | string | não | Número do endereço | — | 150 |
| `complement` | string | não | Complemento do endereço (máx. 255 caracteres) | — | Sala 201 |
| `province` | string | não | Bairro | — | Centro |
| `postalCode` | string | não | CEP do endereço | — | 01310-000 |
| `externalReference` | string | não | Identificador do cliente no seu sistema | — | 12987382 |
| `notificationDisabled` | boolean | não | true para desabilitar o envio de notificações de cobrança | — | false |
| `additionalEmails` | string | não | Emails adicionais para envio de notificações de cobrança separados por "," | — | john.doe@asaas.com,john.doe.silva@asaas.com.br |
| `municipalInscription` | string | não | Inscrição municipal do cliente | — | 46683695908 |
| `stateInscription` | string | não | Inscrição estadual do cliente | — | 646681195275 |
| `observations` | string | não | Observações adicionais | — | ótimo pagador, nenhum problema até o momento |
| `groupName` | string | não | Nome do grupo ao qual o cliente pertence. Para associar o cliente a mais de um grupo, utilize o atributo "groupNames" | — | — |
| `groupNames` | array | não | Lista de nomes dos grupos aos quais o cliente pertence (máximo de 20 por chamada). Pode ser utilizado em conjunto com "groupName" | — | ["Grupo A","Grupo B"] |
| `company` | string | não | Empresa | — | — |
| `foreignCustomer` | boolean | não | informe true caso seja pagador estrangeiro | — | false |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Como configurar sua conta no Sandbox](../guias/como-configurar-sua-conta-no-sandbox.md)
- [Cadastro de clientes](../guias/criando-um-cliente.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-novo-cliente)

## Listar clientes

`asaasfy customers list` · `GET /v3/customers`

Tool MCP `asaas_customers` com `operation: "list"`.

Lista os clientes cadastrados na conta conforme os filtros informados.

Use esta operação para localizar cadastros existentes, realizar consultas ou conciliações de clientes e verificar se um pagador já está cadastrado antes de criar um novo registro.

A resposta segue o [padrão de listagem e paginação da API](https://docs.asaas.com/reference/listagem-e-paginacao).

#### Conteúdos relacionados

##### Guides

* [Cadastro de clientes](https://docs.asaas.com/docs/criando-um-cliente)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `name` | string | não | Filtrar por nome | — | — |
| `email` | string | não | Filtrar por email | — | — |
| `cpfCnpj` | string | não | Filtrar por CPF ou CNPJ | — | — |
| `groupName` | string | não | Filtrar por grupo | — | — |
| `externalReference` | string | não | Filtrar pelo Identificador do seu sistema | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Cadastro de clientes](../guias/criando-um-cliente.md)

[Documentação oficial](https://docs.asaas.com/reference/listar-clientes)

## Recuperar um único cliente

`asaasfy customers get` · `GET /v3/customers/{id}`

Tool MCP `asaas_customers` com `operation: "get"`.

Recupera os dados de um cliente pelo ID.

Use esta operação para consultar um cliente já identificado pelo ID do Asaas, como em consultas pontuais ou antes de atualizar seu cadastro.

A resposta representa os dados atuais do cliente.

#### Conteúdos relacionados

##### Guides

* [Cadastro de clientes](https://docs.asaas.com/docs/criando-um-cliente)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do cliente no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Cadastro de clientes](../guias/criando-um-cliente.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-um-unico-cliente)

## Atualizar cliente existente

`asaasfy customers update` · `PUT /v3/customers/{id}`

Tool MCP `asaas_customers` com `operation: "update"`.

Atualiza os dados cadastrais de um cliente existente pelo ID.

Use esta operação para manter o cadastro do cliente atualizado sem criar um novo registro. A resposta representa o cliente após a atualização e mantém o mesmo ID.

A atualização altera o cadastro do cliente, mas não modifica automaticamente cobranças, assinaturas ou outros recursos já existentes. As novas informações podem ser utilizadas nas operações realizadas após a alteração cadastral.

> ### Campos enviados
>
> Envie apenas os campos que precisam ser alterados. Para preservar a informação atual de um campo, não o envie na requisição.
>
> Evite enviar campos vazios, nulos ou valores padrão quando a intenção for manter o valor existente.

A alteração de `notificationDisabled` modifica a configuração de envio de notificações de cobrança do cliente. Para configurar eventos ou canais específicos, utilize os endpoints de notificações.

#### Conteúdos relacionados

##### Guides

* [Cadastro de clientes](https://docs.asaas.com/docs/criando-um-cliente)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do cliente a ser atualizado | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `name` | string | não | Nome do cliente | — | John Doe |
| `cpfCnpj` | string | não | CPF ou CNPJ do cliente | — | 24971563792 |
| `email` | string | não | Email do cliente | — | john.doe@asaas.com.br |
| `phone` | string | não | Fone fixo | — | 4738010919 |
| `mobilePhone` | string | não | Fone celular | — | 4799376637 |
| `address` | string | não | Logradouro | — | Av. Paulista |
| `addressNumber` | string | não | Número do endereço | — | 150 |
| `complement` | string | não | Complemento do endereço | — | Sala 201 |
| `province` | string | não | Bairro | — | Centro |
| `postalCode` | string | não | CEP do endereço | — | 01310-000 |
| `externalReference` | string | não | Identificador do cliente no seu sistema | — | 12987382 |
| `notificationDisabled` | boolean | não | true para desabilitar o envio de notificações de cobrança | — | false |
| `additionalEmails` | string | não | Emails adicionais para envio de notificações de cobrança separados por "," | — | john.doe@asaas.com,john.doe.silva@asaas.com.br |
| `municipalInscription` | string | não | Inscrição municipal do cliente | — | 46683695908 |
| `stateInscription` | string | não | Inscrição estadual do cliente | — | 646681195275 |
| `observations` | string | não | Observações adicionais | — | ótimo pagador, nenhum problema até o momento |
| `groupName` | string | não | Nome do grupo ao qual o cliente pertence. Para associar o cliente a mais de um grupo, utilize o atributo "groupNames" | — | — |
| `groupNames` | array | não | Lista de nomes dos grupos aos quais o cliente pertence (máximo de 20 por chamada). Pode ser utilizado em conjunto com "groupName" | — | ["Grupo A","Grupo B"] |
| `company` | string | não | Empresa | — | — |
| `foreignCustomer` | boolean | não | informe true caso seja pagador estrangeiro | — | false |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Cadastro de clientes](../guias/criando-um-cliente.md)

[Documentação oficial](https://docs.asaas.com/reference/atualizar-cliente-existente)

## Remover cliente

`asaasfy customers delete` · `DELETE /v3/customers/{id}`

Tool MCP `asaas_customers` com `operation: "delete"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Remove um cliente cadastrado na conta Asaas.

Use esta operação quando o cadastro não deve mais permanecer ativo. A resposta confirma a remoção do cliente identificado pelo ID informado.

> ### Impacto da remoção
>
> A remoção do cliente também remove as assinaturas vinculadas e as cobranças aguardando pagamento ou vencidas.
>
> Esta operação não representa estorno, reembolso ou devolução de valores de cobranças pagas.

Se a remoção ocorrer indevidamente, o cliente pode ser [restaurado](https://docs.asaas.com/reference/restaurar-cliente-removido) mantendo o mesmo ID. A restauração do cliente não restaura cobranças, assinaturas ou outros recursos removidos.

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do cliente a ser removido. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerDeleteResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/remover-cliente)

## Restaurar cliente removido

`asaasfy customers restore` · `POST /v3/customers/{id}/restore`

Tool MCP `asaas_customers` com `operation: "restore"`.

Restaura um cliente previamente removido da conta Asaas.

Use esta operação para reativar um cadastro removido sem criar um novo cliente. A restauração mantém o ID original, e a resposta representa o cliente restaurado.

Somente clientes previamente removidos podem ser restaurados. Uma nova tentativa de restauração para um cliente que já está ativo pode retornar erro.

> ### Recursos vinculados
>
> A restauração do cliente não restaura cobranças, assinaturas ou outros recursos removidos anteriormente.
>
> Se esses recursos ainda forem necessários, trate a recuperação de cada um conforme o fluxo correspondente.

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do cliente a ser restaurado. | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CustomerGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

[Documentação oficial](https://docs.asaas.com/reference/restaurar-cliente-removido)

## Recuperar notificações de um cliente

`asaasfy customers notifications-list` · `GET /v3/customers/{id}/notifications`

Tool MCP `asaas_customers` com `operation: "notifications-list"`.

Recupera as configurações de notificações de cobrança associadas a um cliente.

Use esta operação para consultar a configuração atual das notificações ou obter o ID de cada notificação antes de atualizá-la individualmente ou em lote.

A resposta representa as configurações existentes para o cliente, e não um histórico de mensagens enviadas. Um mesmo cliente pode possuir mais de uma notificação para o mesmo `event`, cada uma com seu próprio `id`.

#### Conteúdos relacionados

##### Guides

* [Introdução - Notificações](https://docs.asaas.com/docs/notificacoes)
* [Notificações padrões](https://docs.asaas.com/docs/notificacoes-padroes)
* [Alterando notificações de um cliente](https://docs.asaas.com/docs/alterando-notificacoes-de-um-cliente)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único do cliente no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | NotificationListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Introdução - Notificações](../guias/notificacoes.md)
- [Notificações padrões](../guias/notificacoes-padroes.md)
- [Alterando notificações de um cliente](../guias/alterando-notificacoes-de-um-cliente.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-notificacoes-de-um-cliente)
