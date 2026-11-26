# Conta Escrow

Os endpoints de Conta Escrow permitem configurar a retenção temporária de valores recebidos por subcontas e consultar ou encerrar as garantias associadas às cobranças.

### Operações disponíveis

* **Configuração padrão:** defina uma configuração única para as subcontas existentes e para novas subcontas criadas posteriormente.
* **Configuração por subconta:** salve, atualize ou consulte uma configuração específica para uma subconta.
* **Garantias:** consulte a garantia vinculada a uma cobrança e encerre-a manualmente quando o valor puder ser liberado antes da expiração configurada.

Para entender quando utilizar a retenção, como os valores ficam sob garantia e as formas de liberação, consulte [Introdução - Conta Escrow](https://docs.asaas.com/docs/introducao-conta-escrow).

## Criar configuração padrão da Conta Escrow para todas as subcontas

`asaasfy escrow default-create` · `POST /v3/accounts/escrow`

Tool MCP `asaas_escrow` com `operation: "default-create"`.

[Habilitar Conta Escrow para uma subconta](https://docs.asaas.com/recipes/habilitar-conta-escrow-para-uma-subconta)

  

Cria ou atualiza a configuração padrão da Conta Escrow para as subcontas vinculadas à conta principal.

Use esta operação quando as subcontas devem utilizar a mesma configuração. A configuração é aplicada às subcontas existentes e herdada automaticamente pelas novas subcontas.

A Conta Escrow pode ser configurada diretamente pela conta principal, sem necessidade de solicitar liberação prévia ao Asaas.

> ### Aplicação da configuração
>
> A aplicação da nova configuração às subcontas existentes pode levar alguns instantes, conforme a quantidade de subcontas vinculadas à conta principal.
>
> Não assuma que todas as subcontas já foram atualizadas imediatamente após a resposta da operação.

> ### Desabilitação
>
> Ao definir `enabled` como `false`, novas cobranças e parcelamentos das subcontas existentes deixam de entrar no fluxo da Conta Escrow e as garantias existentes entram em processo de encerramento, com liberação dos valores retidos.
>
> Uma habilitação posterior não restaura garantias já encerradas.
>
> [Consulte o fluxo de desabilitação da Conta Escrow](https://docs.asaas.com/docs/desabilitando-a-conta-escrow).

Para consultar a configuração padrão registrada, utilize [Recuperar configuração padrão da Conta Escrow](https://docs.asaas.com/reference/recuperar-configuracao-padrao-da-conta-escrow).

#### Conteúdos relacionados

##### Guides

* [Configurando a Conta Escrow para as subcontas](https://docs.asaas.com/docs/habilitando-a-conta-escrow-para-as-subcontas)
* [Desabilitando a Conta Escrow](https://docs.asaas.com/docs/desabilitando-a-conta-escrow)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `daysToExpire` | integer (int32) | sim | Quantidade de dias para expiração do bloqueio dos valores em garantia na Conta Escrow | — | 30 |
| `enabled` | boolean | não | Indica se a Conta Escrow está habilitada | — | true |
| `isFeePayer` | boolean | não | Indica se a subconta é responsável pelo pagamento da taxa da Conta Escrow. Caso não informado, a taxa será paga pela conta principal | — | false |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountPaymentEscrowConfigDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [Desabilitando a Conta Escrow](../guias/desabilitando-a-conta-escrow.md)
- [Configurando a Conta Escrow para as subcontas](../guias/habilitando-a-conta-escrow-para-as-subcontas.md)

[Documentação oficial](https://docs.asaas.com/reference/criar-configuracao-padrao-da-conta-escrow-para-todas-as-subcontas)

## Encerrar garantia da cobrança na Conta Escrow

`asaasfy escrow finish` · `POST /v3/escrow/{id}/finish`

Tool MCP `asaas_escrow` com `operation: "finish"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Encerra manualmente uma garantia ativa da Conta Escrow pelo ID e libera o valor retido para o saldo disponível da subconta.

Use esta operação quando o valor precisar ser liberado antes de `expirationDate`, após a plataforma validar as condições necessárias para o encerramento da garantia.

**Permissão necessária:** `ESCROW:WRITE`.

> ### Atenção
>
> O parâmetro `id` corresponde ao identificador da garantia da Conta Escrow, e não ao ID da cobrança.
>
> A garantia deve estar ativa. O encerramento é imediato, independentemente de `expirationDate`, e definitivo: após a conclusão, a garantia não pode ser reativada.

Se precisar recuperar o ID da garantia a partir da cobrança, utilize [Recuperar garantia da cobrança na Conta Escrow](https://docs.asaas.com/reference/recuperar-garantia-da-cobranca-na-conta-escrow).

#### Conteúdos relacionados

##### Guides

* [Liberação dos Valores em garantia](https://docs.asaas.com/docs/desbloqueio-dos-valores)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da garantia da cobrança na Conta Escrow do Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Liberação dos Valores em garantia](../guias/desbloqueio-dos-valores.md)

[Documentação oficial](https://docs.asaas.com/reference/encerrar-garantia-da-cobranca-na-conta-escrow)

## Salvar ou atualizar configuração da Conta Escrow para a subconta

`asaasfy escrow subaccount-update` · `POST /v3/accounts/{id}/escrow`

Tool MCP `asaas_escrow` com `operation: "subaccount-update"`.

Salva ou atualiza a configuração da Conta Escrow para uma subconta específica.

Use esta operação quando a subconta precisar de uma configuração individual. Para aplicar uma mesma configuração a toda a estrutura de subcontas, utilize [Criar configuração padrão da Conta Escrow para todas as subcontas](https://docs.asaas.com/reference/criar-configuracao-padrao-da-conta-escrow-para-todas-as-subcontas).

Quando a Conta Escrow está habilitada, somente cobranças e parcelamentos recebidos após a configuração utilizam as novas regras. Recebimentos anteriores permanecem inalterados, e alterações em `daysToExpire` são aplicadas somente aos novos recebimentos processados após a atualização.

> ### Desabilitação da Conta Escrow
>
> Definir `enabled` como `false` impede que novos recebimentos entrem no fluxo da Conta Escrow e inicia o encerramento de todas as garantias existentes da subconta, com liberação dos valores retidos.
>
> As garantias encerradas não são restauradas caso a funcionalidade seja habilitada novamente. A Conta Escrow somente poderá ser habilitada novamente para a subconta após o encerramento das garantias existentes.

Ao habilitar a Conta Escrow, a subconta passa a integrar o ciclo de cobrança da mensalidade da funcionalidade.

Para consultar a configuração registrada após a alteração, utilize [Recuperar configuração da Conta Escrow para a subconta](https://docs.asaas.com/reference/recuperar-configuracao-da-conta-escrow-para-a-subconta).

#### Conteúdos relacionados

##### Guides

1. [Configurando a Conta Escrow para as subcontas](https://docs.asaas.com/docs/habilitando-a-conta-escrow-para-as-subcontas)
2. [Desabilitando a Conta Escrow](https://docs.asaas.com/docs/desabilitando-a-conta-escrow)
3. [Cobrança da taxa por subconta configurada](https://docs.asaas.com/docs/cobran%C3%A7a-da-taxa-por-subconta-configurada)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

`application/json`

| Campo | Tipo | Obrigatório | Descrição | Enum | Exemplo |
| --- | --- | --- | --- | --- | --- |
| `isFeePayer` | boolean | não | Indica se a subconta é responsável pelo pagamento da taxa da Conta Escrow. Caso não informado, a taxa será paga pela conta principal | — | false |
| `daysToExpire` | integer (int32) | sim | Quantidade de dias para expiração do bloqueio dos valores em garantia na Conta Escrow | — | 30 |
| `enabled` | boolean | não | Indica se a Conta Escrow está habilitada | — | true |

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountPaymentEscrowConfigDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 404 | Not found | — |

### Guias relacionados

- [Configurando a Conta Escrow para as subcontas](../guias/habilitando-a-conta-escrow-para-as-subcontas.md)
- [Desabilitando a Conta Escrow](../guias/desabilitando-a-conta-escrow.md)
- [Cobrança da taxa por subconta configurada](../guias/cobrança-da-taxa-por-subconta-configurada.md)

[Documentação oficial](https://docs.asaas.com/reference/salvar-ou-atualizar-configuracao-da-conta-escrow-para-a-subconta)

## Recuperar configuração da Conta Escrow para a subconta

`asaasfy escrow subaccount-get` · `GET /v3/accounts/{id}/escrow`

Tool MCP `asaas_escrow` com `operation: "subaccount-get"`.

Recupera a configuração atual da Conta Escrow de uma subconta pelo ID.

Use esta operação para consultar a configuração aplicada à subconta ou validar o resultado após uma criação, atualização ou desabilitação.

Para salvar ou alterar a configuração, utilize [Salvar ou atualizar configuração da Conta Escrow para a subconta](https://docs.asaas.com/reference/salvar-ou-atualizar-configuracao-da-conta-escrow-para-a-subconta).

Para consultar a configuração padrão da estrutura de subcontas, utilize [Recuperar configuração padrão da Conta Escrow](https://docs.asaas.com/reference/recuperar-configuracao-padrao-da-conta-escrow).

#### Conteúdos relacionados

##### Guides

* [Configurando a Conta Escrow para as subcontas](https://docs.asaas.com/docs/habilitando-a-conta-escrow-para-as-subcontas)
* [Desabilitando a Conta Escrow](https://docs.asaas.com/docs/desabilitando-a-conta-escrow)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da subconta no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountPaymentEscrowConfigDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Configurando a Conta Escrow para as subcontas](../guias/habilitando-a-conta-escrow-para-as-subcontas.md)
- [Desabilitando a Conta Escrow](../guias/desabilitando-a-conta-escrow.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-configuracao-da-conta-escrow-para-a-subconta)

## Recuperar configuração padrão da Conta Escrow

`asaasfy escrow default-get` · `GET /v3/accounts/escrow`

Tool MCP `asaas_escrow` com `operation: "default-get"`.

Recupera a configuração padrão atual da Conta Escrow para a estrutura de subcontas.

A resposta representa a configuração utilizada como padrão para as subcontas e herdada pelas novas subcontas. Para consultar a configuração de uma subconta específica, utilize [Recuperar configuração da Conta Escrow para a subconta](https://docs.asaas.com/reference/recuperar-configuracao-da-conta-escrow-para-a-subconta).

Para criar ou alterar a configuração padrão, utilize [Criar configuração padrão da Conta Escrow para todas as subcontas](https://docs.asaas.com/reference/criar-configuracao-padrao-da-conta-escrow-para-todas-as-subcontas).

#### Conteúdos relacionados

##### Guides

* [Configurando a Conta Escrow para as subcontas](https://docs.asaas.com/docs/habilitando-a-conta-escrow-para-as-subcontas)

### Parâmetros de path

Nenhum.

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | AccountPaymentEscrowConfigDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Configurando a Conta Escrow para as subcontas](../guias/habilitando-a-conta-escrow-para-as-subcontas.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-configuracao-padrao-da-conta-escrow)

## Recuperar garantia da cobrança na Conta Escrow

`asaasfy escrow payment-get` · `GET /v3/payments/{id}/escrow`

Tool MCP `asaas_escrow` com `operation: "payment-get"`.

Recupera a garantia da Conta Escrow associada a uma cobrança pelo ID.

Use esta operação para consultar o estado atual da garantia, a data prevista para encerramento e o identificador necessário para uma eventual liberação manual.

A requisição deve ser autenticada com a API Key da própria subconta associada à cobrança.

> ### Identificadores
>
> O parâmetro `id` corresponde ao ID da cobrança.
>
> O ID da garantia é retornado na resposta e deve ser utilizado em [Encerrar garantia da cobrança na Conta Escrow](https://docs.asaas.com/reference/encerrar-garantia-da-cobranca-na-conta-escrow) caso seja necessário realizar a liberação manual.

#### Conteúdos relacionados

##### Guides

* [Valores sob garantia da Conta Escrow](https://docs.asaas.com/docs/bloqueio-dos-valores)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

### Parâmetros de query

Nenhum.

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | PaymentEscrowGetResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |
| 404 | Not found | — |

### Guias relacionados

- [Valores sob garantia da Conta Escrow](../guias/bloqueio-dos-valores.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-garantia-da-cobranca-na-conta-escrow)
