# Extrato

Os endpoints de Extrato permitem consultar o histórico consolidado das movimentações financeiras que impactaram o saldo da conta Asaas.

Utilize o extrato para consultas históricas, conciliação e auditoria. Cada registro representa um lançamento financeiro, e uma mesma operação pode gerar mais de uma movimentação relacionada. Para obter os dados completos da operação que originou um lançamento, utilize o endpoint específico do respectivo recurso.

> ### Acompanhamento de novas movimentações
>
> Para acompanhar eventos em tempo real, utilize os Webhooks do recurso de origem quando disponíveis, em vez de consultar continuamente o extrato.
>
> [Consulte os eventos de Webhooks](https://docs.asaas.com/docs/eventos-de-webhooks).

## Recuperar extrato

`asaasfy financial-transactions list` · `GET /v3/financialTransactions`

Tool MCP `asaas_financial_transactions` com `operation: "list"`.

Lista, de forma paginada, as movimentações financeiras registradas no extrato da conta Asaas.

Use esta operação para consultas históricas, conciliação e auditoria das movimentações que impactaram o saldo. Cada item representa um lançamento financeiro, e uma mesma operação pode gerar mais de um lançamento relacionado, como o recebimento de uma cobrança e a respectiva tarifa.

O extrato apresenta a movimentação financeira, mas não substitui os dados completos do recurso que a originou. Quando disponíveis, identificadores como `paymentId`, `transferId`, `anticipationId`, `billId` e outros permitem relacionar o lançamento ao recurso correspondente.

##### Interpretação de `type`

O campo `type` identifica a natureza da movimentação retornada no extrato.

Alguns tipos utilizados internamente são normalizados antes da resposta da API:

* débitos de transferências Pix são retornados como `TRANSFER`;
* tarifas desses débitos Pix são retornadas como `TRANSFER_FEE`;
* liquidações de parceiro de antecipação são retornadas como `RECEIVABLE_ANTICIPATION_DEBIT`.

Por isso, `PIX_TRANSACTION_DEBIT`, `PIX_TRANSACTION_DEBIT_FEE` e `RECEIVABLE_ANTICIPATION_PARTNER_SETTLEMENT` não são retornados como valor de `type` por este endpoint.

> ### Compatibilidade com novos tipos
>
> Novos valores de `type` podem ser adicionados conforme novos produtos e movimentações financeiras forem disponibilizados.
>
> Evite implementar validações que interrompam o processamento quando um tipo ainda não conhecido pela integração for recebido.

#### Tipos disponíveis

* `ASAAS_CARD_RECHARGE` - Recarga de cartão Asaas
* `ASAAS_CARD_RECHARGE_REVERSAL` - Estorno da recarga de cartão
* `ASAAS_CARD_TRANSACTION` - Transação efetuada com o cartão Asaas
* `ASAAS_CARD_CASHBACK` - Cashback recebido com o cartão Asaas
* `ASAAS_CARD_TRANSACTION_FEE` - Taxa para transação efetuada com o cartão Asaas
* `ASAAS_CARD_TRANSACTION_FEE_REFUND` - Estorno de taxa para transação efetuada com o cartão Asaas
* `ASAAS_CARD_TRANSACTION_PARTIAL_REFUND` - Estorno parcial de transação efetuada com o cartão Asaas
* `ASAAS_CARD_TRANSACTION_PARTIAL_REFUND_CANCELLATION` - Cancelamento do estorno parcial de transação efetuada com o cartão Asaas
* `ASAAS_CARD_TRANSACTION_REFUND` - Estorno de transação efetuada com o cartão Asaas
* `ASAAS_CARD_TRANSACTION_REFUND_CANCELLATION` - Cancelamento do estorno de transação efetuada com o cartão Asaas
* `ASAAS_MONEY_PAYMENT_ANTICIPATION_FEE_REFUND` - Estorno da taxa de parcelamento Asaas Money
* `ASAAS_MONEY_PAYMENT_COMPROMISED_BALANCE_REFUND` - Cancelamento do bloqueio de saldo comprometido com pagamento Asaas Money
* `ASAAS_MONEY_PAYMENT_FINANCING_FEE_REFUND` - Estorno da taxa de financiamento Asaas Money
* `ASAAS_MONEY_TRANSACTION_CASHBACK_REFUND` - Estorno de cashback Asaas Money
* `ASAAS_MONEY_TRANSACTION_CHARGEBACK` - Chargeback de transação Asaas Money
* `ASAAS_MONEY_TRANSACTION_CHARGEBACK_REVERSAL` - Estorno de chargeback de transação Asaas Money
* `BILL_PAYMENT` - Pagamento de conta
* `BILL_PAYMENT_CANCELLED` - Cancelamento de pagamento de conta
* `BILL_PAYMENT_REFUNDED` - Estorno de pagamento de conta
* `BILL_PAYMENT_FEE` - Taxa de pagamento de conta
* `BILL_PAYMENT_FEE_CANCELLED` - Cancelamento da taxa de pagamento de conta
* `CHARGEBACK` - Bloqueio de saldo devido ao chargeback de cobrança
* `CHARGEBACK_REVERSAL` - Cancelamento do bloqueio de saldo devido ao chargeback
* `CHARGED_FEE_REFUND` - Estorno da taxa para negativação da cobrança ou Pix
* `CONTRACTUAL_EFFECT_SETTLEMENT` - Valor em recebíveis reservado
* `CONTRACTUAL_EFFECT_SETTLEMENT_REVERSAL` - Estorno do valor em recebíveis reservado
* `CREDIT` - Crédito
* `CREDIT_BUREAU_REPORT` - Taxa de consulta Serasa
* `CUSTOMER_COMMISSION_SETTLEMENT_CREDIT` - Crédito de liquidação de comissão de parceiros
* `CUSTOMER_COMMISSION_SETTLEMENT_DEBIT` - Débito de liquidação de comissão de parceiros
* `DEBIT` - Débito
* `DEBIT_REVERSAL` - Estorno de débito
* `DEBT_RECOVERY_NEGOTIATION_FINANCIAL_CHARGES` - Encargos sobre renegociação
* `FREE_PAYMENT_USE` - Estorno por campanha promocional na tarifa
* `INTERNAL_TRANSFER_CREDIT` - Transferência da conta Asaas
* `INTERNAL_TRANSFER_DEBIT` - Transferência para a conta Asaas
* `INTERNAL_TRANSFER_REVERSAL` - Estorno de transferência para a conta Asaas
* `INVOICE_FEE` - Taxa de emissão da nota fiscal de serviço
* `PAYMENT_DUNNING_CANCELLATION_FEE` - Taxa para cancelamento de negativação de cobrança
* `PAYMENT_DUNNING_RECEIVED_FEE` - Taxa para negativação de cobrança
* `PAYMENT_DUNNING_RECEIVED_IN_CASH_FEE` - Taxa para negativação em dinheiro de cobrança
* `PAYMENT_DUNNING_REQUEST_FEE` - Taxa para negativação de cobrança
* `PAYMENT_FEE` - Taxa de boleto, cartão ou Pix
* `PAYMENT_FEE_REVERSAL` - Estorno da taxa de boleto, cartão ou Pix
* `PAYMENT_MESSAGING_NOTIFICATION_FEE` - Taxa de mensageria de fatura
* `PAYMENT_RECEIVED` - Cobrança recebida
* `PAYMENT_CUSTODY_BLOCK` - Bloqueio de saldo por custódia
* `PAYMENT_CUSTODY_BLOCK_REVERSAL` - Desbloqueio de saldo por custódia
* `PAYMENT_REFUND_CANCELLED` - Cancelamento do estorno de fatura
* `PAYMENT_REVERSAL` - Estorno de fatura
* `PAYMENT_SMS_NOTIFICATION_FEE` - Taxa de notificação por SMS de cobrança
* `PHONE_CALL_NOTIFICATION_FEE` - Taxa de notificação por voz
* `PIX_TRANSACTION_CREDIT` - Transferência via Pix recebida
* `PIX_TRANSACTION_CREDIT_FEE` - Taxa de transferência Pix recebida
* `PIX_TRANSACTION_CREDIT_REFUND` - Estorno de recebimento via Pix
* `PIX_TRANSACTION_CREDIT_REFUND_CANCELLATION` - Cancelamento de estorno de recebimento via Pix
* `PIX_TRANSACTION_DEBIT_REFUND` - Estorno de transação via Pix
* `POSTAL_SERVICE_FEE` - Taxa de envio de boletos via Correios
* `PRODUCT_INVOICE_FEE` - Taxa de emissão da nota fiscal de produto emitida via Base ERP
* `CONSUMER_INVOICE_FEE` - Taxa de emissão da nota fiscal de consumidor emitida via Base ERP
* `PROMOTIONAL_CODE_CREDIT` - Desconto na taxa
* `PROMOTIONAL_CODE_DEBIT` - Estorno do desconto na taxa
* `RECEIVABLE_ANTICIPATION_GROSS_CREDIT` - Antecipação de parcelamento ou cobrança
* `RECEIVABLE_ANTICIPATION_DEBIT` - Baixa da parcela ou antecipação
* `RECEIVABLE_ANTICIPATION_FEE` - Taxa de antecipação de parcelamento ou cobrança
* `REFUND_REQUEST_CANCELLED` - Cancelamento do estorno de fatura
* `REFUND_REQUEST_FEE` - Taxa de realização de estorno de fatura
* `REFUND_REQUEST_FEE_REVERSAL` - Cancelamento da taxa de realização de estorno de fatura
* `REVERSAL` - Estorno
* `TRANSFER` - Transferência para conta bancária, incluindo débitos Pix normalizados na resposta
* `TRANSFER_FEE` - Taxa de transferência, incluindo tarifas de débito Pix normalizadas na resposta
* `MOBILE_PHONE_RECHARGE` - Recarga de celular
* `REFUND_MOBILE_PHONE_RECHARGE` - Estorno de recarga de celular
* `CANCEL_MOBILE_PHONE_RECHARGE` - Cancelamento de recarga de celular
* `INSTANT_TEXT_MESSAGE_FEE` - Taxa de notificação por WhatsApp
* `ASAAS_CARD_BALANCE_REFUND` - Estorno de cartão Asaas
* `BACEN_JUDICIAL_LOCK` - Bloqueio judicial
* `BACEN_JUDICIAL_UNLOCK` - Desbloqueio judicial
* `BACEN_JUDICIAL_TRANSFER` - Transferência judicial
* `ASAAS_DEBIT_CARD_REQUEST_FEE` - Taxa de adesão do cartão Elo débito
* `ASAAS_PREPAID_CARD_REQUEST_FEE` - Taxa de adesão do cartão Elo pré-pago
* `EXTERNAL_SETTLEMENT_CONTRACTUAL_EFFECT_BATCH_CREDIT` - Crédito de valores para liquidação de efeitos de contrato
* `EXTERNAL_SETTLEMENT_CONTRACTUAL_EFFECT_BATCH_REVERSAL` - Estorno de valores referentes à liquidação de efeitos de contrato
* `ASAAS_CARD_BILL_PAYMENT` - Pagamento de fatura do cartão Asaas
* `CHILD_ACCOUNT_KNOWN_YOUR_CUSTOMER_BATCH_FEE` - Taxa de criação de contas filhas
* `CONTRACTED_CUSTOMER_PLAN_FEE` - Taxa da mensalidade do plano Asaas
* `ACCOUNT_INACTIVITY_FEE` - Taxa de conta inativa

##### Tipos legados

Os tipos abaixo não são mais gerados para novas movimentações, mas podem aparecer na consulta de registros históricos:

* `ASAAS_MONEY_PAYMENT_ANTICIPATION_FEE`
* `ASAAS_MONEY_PAYMENT_COMPROMISED_BALANCE`
* `ASAAS_MONEY_PAYMENT_FINANCING_FEE`
* `ASAAS_MONEY_TRANSACTION_CASHBACK`
* `PARTIAL_PAYMENT`

#### Conteúdos relacionados

##### Guides

* [Como o Asaas trata receitas na conta?](https://docs.asaas.com/docs/como-o-asaas-trata-receitas-na-conta)

##### Biblioteca de Erros

* [Listagem incompleta por ausência de paginação](https://docs.asaas.com/docs/listagem-incompleta-por-aus%C3%AAncia-de-pagina%C3%A7%C3%A3o)

### Parâmetros de path

Nenhum.

### Parâmetros de query

| Nome | Tipo | Obrigatório | Descrição | Enum | Padrão |
| --- | --- | --- | --- | --- | --- |
| `offset` | integer | não | Elemento inicial da lista | — | — |
| `limit` | integer | não | Número de elementos da lista (max: 100) | — | — |
| `startDate` | string | não | Data inicial da lista | — | — |
| `finishDate` | string | não | Data final da lista | — | — |
| `order` | string | não | Ordenação do resultado | — | — |

### Corpo

Nenhum.

### Respostas

| Status | Descrição | Schema |
| --- | --- | --- |
| 200 | Ok | FinancialTransactionListResponseDTO |
| 400 | Bad Request | ErrorResponseDTO |
| 401 | Unauthorized | ErrorResponseDTO |
| 403 | Forbidden. Ocorre quando o body da requisição está preenchido, chamadas de método GET precisam ter um body vazio. | — |

### Guias relacionados

- [Como o Asaas trata receitas na conta?](../guias/como-o-asaas-trata-receitas-na-conta.md)
- [Listagem incompleta por ausência de paginação](../guias/listagem-incompleta-por-ausência-de-paginação.md)

[Documentação oficial](https://docs.asaas.com/reference/recuperar-extrato)
