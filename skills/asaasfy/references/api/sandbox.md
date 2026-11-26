# Ações em sandbox

Os endpoints de Ações em Sandbox permitem simular comportamentos necessários à homologação da integração, como aprovação da conta e mudanças de estado de cobranças, sem executar operações reais em Produção.

### Operações disponíveis

* **Aprovação da conta:** aprove a conta autenticada no ambiente Sandbox quando o cenário de teste exigir essa ação.
* **Simulação de cobranças:** confirme o pagamento ou force o vencimento de uma cobrança para validar fluxos que dependem dessas mudanças de estado.

> ### Apenas Sandbox
>
> Estas operações são exclusivas do ambiente Sandbox e não estão disponíveis em Produção.

Para conhecer os fluxos e recursos disponíveis para homologação, consulte [Como testar funcionalidades em Sandbox](https://docs.asaas.com/docs/como-testar-funcionalidades).

## (Apenas Sandbox) Aprovar conta

`asaasfy sandbox approve-account` · `POST /v3/sandbox/myAccount/approve`

Tool MCP `asaas_sandbox` com `operation: "approve-account"`.

Este endpoint aprova a sua conta no ambiente sandbox.

Aprova a conta autenticada no ambiente Sandbox.

Use esta operação somente para homologação de cenários que dependam da aprovação da conta.

> ### Apenas Sandbox
>
> Esta operação não está disponível em Produção. A aprovação realizada no Sandbox é uma simulação e não representa aprovação cadastral ou regulatória em Produção.

#### Conteúdos relacionados

##### Guides

* [Aprovação de contas](https://docs.asaas.com/docs/aprova%C3%A7%C3%A3o-de-contas)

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
| 200 | Ok | MyAccountGetStatusResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |

### Guias relacionados

- [aprovação-de-contas](https://docs.asaas.com/docs/aprova%C3%A7%C3%A3o-de-contas)

[Documentação oficial](https://docs.asaas.com/reference/aprovar-conta)

## (Apenas sandbox) Confirmar o pagamento

`asaasfy sandbox confirm-payment` · `POST /v3/sandbox/payment/{id}/confirm`

Tool MCP `asaas_sandbox` com `operation: "confirm-payment"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Esse endpoint confirma o pagamento de uma cobrança no ambiente sandbox.

Confirma, no Sandbox, o pagamento de uma cobrança pelo ID.

Use esta operação para simular a confirmação de uma cobrança e homologar fluxos que dependam do pagamento, como alterações de status, Webhooks e operações que exigem saldo de teste.

> ### Apenas Sandbox
>
> A confirmação é uma simulação. Nenhum valor real é movimentado e nenhuma instituição financeira é acionada.
>
> Esta operação não está disponível em Produção.

A resposta retorna os dados da cobrança após a execução da simulação.

#### Conteúdos relacionados

##### Guides

* [Adicionando saldo em uma conta Sandbox](https://docs.asaas.com/docs/como-adicionar-dinheiro-para-testes)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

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

- [Adicionando saldo em uma conta Sandbox](../guias/como-adicionar-dinheiro-para-testes.md)
- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/confirmar-pagamento)

## (Apenas sandbox) Forçar o vencimento de uma cobrança

`asaasfy sandbox force-overdue` · `POST /v3/sandbox/payment/{id}/overdue`

Tool MCP `asaas_sandbox` com `operation: "force-overdue"`.

Esse endpoint força o vencimento de uma cobrança no ambiente sandbox.

Simula o vencimento de uma cobrança pelo ID no ambiente Sandbox.

Use esta operação para homologar comportamentos que dependem de uma cobrança vencida sem precisar aguardar a data de vencimento.

> ### Apenas Sandbox
>
> Esta operação é exclusiva do ambiente Sandbox e não está disponível em Produção.

#### Conteúdos relacionados

##### Guides

* [Sandbox](https://docs.asaas.com/docs/sandbox)

##### Webhooks

* [Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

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

- [Sandbox](../guias/sandbox.md)
- [Eventos para cobranças](../guias/webhook-para-cobrancas.md)

[Documentação oficial](https://docs.asaas.com/reference/forcar-vencimento)

## (Apenas sandbox) Confirmar o estorno de uma cobrança

`asaasfy sandbox confirm-payment-refund` · `POST /v3/sandbox/payment/{id}/refund/confirm`

Tool MCP `asaas_sandbox` com `operation: "confirm-payment-refund"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

Esse endpoint confirma o estorno pendente de uma cobrança de boleto ou Pix no ambiente sandbox.

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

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

[Documentação oficial](https://docs.asaas.com/reference/confirmar-estorno)

## (Apenas sandbox) Falhar o estorno de uma cobrança

`asaasfy sandbox fail-payment-refund` · `POST /v3/sandbox/payment/{id}/refund/fail`

Tool MCP `asaas_sandbox` com `operation: "fail-payment-refund"`.

Esse endpoint simula a falha do estorno pendente de uma cobrança de boleto ou Pix no ambiente sandbox. No boleto, simula o erro de transferência do banco e o estorno continua pendente. No Pix, a transação é recusada e o estorno é cancelado.

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Identificador único da cobrança no Asaas | — | — |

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

[Documentação oficial](https://docs.asaas.com/reference/falhar-estorno)

## (Sandbox only) Confirm charge refund

`asaasfy sandbox confirm-refund` · `POST /v3/sandbox/payment/{id}/refund/confirm`

Tool MCP `asaas_sandbox` com `operation: "confirm-refund"`.

**Exige confirmação.** Use `--yes` no CLI ou `confirm: true` no MCP.

This endpoint confirms the pending refund of a bank slip or Pix charge in the sandbox environment.

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Unique payment identifier in Asaas | — | — |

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

[Documentação oficial](https://docs.asaas.com/reference/confirm-refund)

## (Sandbox only) Fail charge refund

`asaasfy sandbox fail-refund` · `POST /v3/sandbox/payment/{id}/refund/fail`

Tool MCP `asaas_sandbox` com `operation: "fail-refund"`.

This endpoint simulates the failure of the pending refund of a bank slip or Pix charge in the sandbox environment. For bank slips, it simulates the bank transfer error and the refund remains pending. For Pix, the transaction is refused and the refund is cancelled.

### Parâmetros de path

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `id` | string | sim | Unique payment identifier in Asaas | — | — |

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

[Documentação oficial](https://docs.asaas.com/reference/fail-refund)
