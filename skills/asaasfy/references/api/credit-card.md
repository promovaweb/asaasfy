# Cartão de crédito

Os endpoints de Cartão de crédito concentram recursos auxiliares para reutilização de cartões e configuração de pré-autorizações. O processamento de cobranças com cartão é realizado pelos endpoints dos respectivos recursos, como Cobranças e Parcelamentos.

### Operações disponíveis

* **Tokenização:** gere um token para reutilizar o cartão em transações futuras do mesmo cliente, sem realizar uma cobrança no momento da tokenização.
* **Pré-autorização:** defina, atualize ou consulte o prazo de expiração aplicado às novas pré-autorizações de cartão de crédito da conta.

Para implementar cobranças e pré-autorizações com cartão, consulte [Cobranças via cartão de crédito](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito).

## Tokenização de cartão de crédito

`asaasfy credit-card tokenize` · `POST /v3/creditCard/tokenizeCreditCard`

Tool MCP `asaas_credit_card` com `operation: "tokenize"`.

Cria um token para reutilizar um cartão de crédito em transações futuras do mesmo cliente, sem realizar uma cobrança.

O token gerado fica vinculado ao cliente informado em `customer` e não pode ser utilizado em transações de outros clientes.

A resposta de sucesso disponibiliza o `creditCardToken`, que pode substituir o envio de `creditCard` e `creditCardHolderInfo` nas operações que suportam tokenização.

> ### Disponibilidade
>
> A tokenização está disponível para homologação no Sandbox.
>
> Em Produção, a funcionalidade depende de habilitação e está sujeita à análise da operação.

#### Conteúdos relacionados

##### Guides

* [Cobranças via cartão de crédito](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito)
* [Como configurar sua conta no Sandbox](https://docs.asaas.com/docs/como-configurar-sua-conta-no-sandbox)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `customer` | string | sim | Identificador único do cliente no Asaas | — | cus_G7Dvo4iphUNk |
| `creditCard` | object | sim | Informações do cartão de crédito | — | — |
| `creditCard.holderName` | string | sim | Nome impresso no cartão | — | John Doe |
| `creditCard.number` | string | sim | Número do cartão | — | 1234567890123456 |
| `creditCard.expiryMonth` | string | sim | Mês de expiração com 2 dígitos | — | 11 |
| `creditCard.expiryYear` | string | sim | Ano de expiração com 4 dígitos | — | 2026 |
| `creditCard.ccv` | string | sim | Código de segurança | — | 123 |
| `creditCardHolderInfo` | object | sim | Informações do titular do cartão de crédito | — | — |
| `creditCardHolderInfo.name` | string | sim | Nome do titular do cartão | — | John Doe |
| `creditCardHolderInfo.email` | string | sim | Email do titular do cartão | — | john.doe@asaas.com |
| `creditCardHolderInfo.cpfCnpj` | string | sim | CPF ou CNPJ do titular do cartão | — | 12345678901 |
| `creditCardHolderInfo.postalCode` | string | sim | CEP do titular do cartão | — | 12345678 |
| `creditCardHolderInfo.addressNumber` | string | sim | Número do endereço do titular do cartão | — | 123 |
| `creditCardHolderInfo.addressComplement` | string | não | Complemento do endereço do titular do cartão | — | — |
| `creditCardHolderInfo.phone` | string | sim | Telefone com DDD do titular do cartão | — | — |
| `creditCardHolderInfo.mobilePhone` | string | não | Celular do titular do cartão | — | — |
| `remoteIp` | string | sim | IP de onde o cliente está fazendo a compra. Não deve ser informado o IP do seu servidor. | — | 116.213.42.532 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CreditCardTokenizeResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Cobranças via cartão de crédito](../guias/cobrancas-via-cartao-de-credito.md)
- [Como configurar sua conta no Sandbox](../guias/como-configurar-sua-conta-no-sandbox.md)

[Documentação oficial](https://docs.asaas.com/reference/tokenizacao-de-cartao-de-credito)

## Salvar ou atualizar configuração da pré-autorização

`asaasfy credit-card pre-authorization-config-update` · `POST /v3/creditCard/preAuthorization/config`

Tool MCP `asaas_credit_card` com `operation: "pre-authorization-config-update"`.

Salva ou atualiza a quantidade de dias de validade das novas pré-autorizações de cartão de crédito da conta.

A configuração é aplicada somente às pré-autorizações criadas após a alteração. Pré-autorizações já existentes mantêm o prazo definido no momento da criação.

> ### Prazo estendido
>
> Prazos superiores a 3 dias e de até 25 dias estão disponíveis somente para contas enquadradas em segmentos elegíveis com um dos seguintes MCCs:
>
> - `4121`: Limusines e táxis
> - `7011`: Hotéis, motéis e resorts
> - `4411`: Linhas de cruzeiros
> - `7512`: Agências de aluguel de automóveis

Para consultar o prazo configurado atualmente, utilize [Recuperar configuração da pré-autorização](https://docs.asaas.com/reference/recuperar-configuracao-de-pre-autorizacao).

#### Conteúdos relacionados

##### Guides

* [Cobranças via cartão de crédito](https://docs.asaas.com/docs/cobrancas-via-cartao-de-credito)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `daysToExpire` | integer (int32) | sim | Quantidade de dias corridos para expiração da pré-autorização. De 3 a 7 dias; para contas com MCC 4121, 4411, 7011 ou 7512, de 3 a 25 dias. O prazo vale apenas para pré-autorizações criadas depois da alteração | — | 5 |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CreditCardPreAuthorizationConfigResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Cobranças via cartão de crédito](../guias/cobrancas-via-cartao-de-credito.md)

[Documentação oficial](https://docs.asaas.com/reference/salvar-ou-atualizar-configuracao-de-pre-autorizacao)

## Recuperar configuração da pré-autorização

`asaasfy credit-card pre-authorization-config-get` · `GET /v3/creditCard/preAuthorization/config`

Tool MCP `asaas_credit_card` com `operation: "pre-authorization-config-get"`.

Recupera a configuração vigente do prazo de expiração das pré-autorizações de cartão de crédito da conta.

Use esta operação para consultar o prazo aplicado às novas pré-autorizações.

Alterações na configuração não afetam pré-autorizações já existentes, que mantêm o prazo definido no momento da criação.

Para alterar o prazo, utilize [Salvar ou atualizar configuração da pré-autorização](https://docs.asaas.com/reference/salvar-ou-atualizar-configuracao-de-pre-autorizacao).

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | CreditCardPreAuthorizationConfigResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

[Documentação oficial](https://docs.asaas.com/reference/recuperar-configuracao-de-pre-autorizacao)
