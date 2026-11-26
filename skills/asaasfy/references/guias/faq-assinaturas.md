# FAQ - Assinaturas

# FAQ de Assinaturas

Consulte os principais comportamentos das Assinaturas, desde a geração das cobranças até alterações, Webhooks, cartão de crédito, Split e encerramento da recorrência.

## Qual a diferença entre assinatura e parcelamento?

Uma assinatura gera novas cobranças ao longo do tempo conforme a periodicidade configurada.

No parcelamento, as parcelas pertencem a uma única operação e são criadas como parte daquele parcelamento.

Utilize Assinaturas para cobranças contínuas. Utilize parcelamento quando precisar dividir uma única cobrança em parcelas.

## Quais formas de pagamento são suportadas?

As Assinaturas podem utilizar:

* boleto;
* Pix;
* cartão de crédito.

O comportamento do pagamento depende da forma escolhida.

## Quando as cobranças são geradas?

Por padrão, cada cobrança da assinatura é criada **40 dias antes do vencimento**.

Esse prazo pode ser configurado na conta para:

* 14 dias antes;
* 7 dias antes.

As cobranças futuras não são criadas todas no momento da criação da assinatura. Elas são geradas gradualmente conforme a recorrência.

[Consulte Assinaturas (recorrência)](https://docs.asaas.com/docs/assinaturas-recorr%C3%AAncia).

## O pagamento acontece automaticamente?

Depende da forma de pagamento.

| Forma de pagamento | Comportamento                                                            |
| ------------------ | ------------------------------------------------------------------------ |
| Boleto             | O Asaas gera a cobrança e o pagador realiza o pagamento                  |
| Pix                | O Asaas gera a cobrança e o pagador realiza o pagamento                  |
| Cartão de crédito  | O Asaas gera a cobrança e realiza a tentativa de pagamento no vencimento |

A criação da assinatura não representa a confirmação de um pagamento.

## O cartão é cobrado ao criar a assinatura?

Normalmente, não.

Na criação de uma assinatura com cartão de crédito, o cartão é validado e utilizado nas cobranças futuras.

A primeira cobrança ocorre em `nextDueDate`. Se `nextDueDate` corresponder à data atual, a cobrança poderá ser processada imediatamente.

[Consulte Criando assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito).

## Posso alterar uma assinatura?

Sim.

É possível atualizar configurações como valor, periodicidade, vencimento, forma de pagamento e status:

```http
PUT /v3/subscriptions/{id}
```

Por padrão, as alterações são aplicadas às cobranças futuras.

Para aplicar alterações suportadas também às cobranças pendentes já geradas, envie:

```json
{
  "updatePendingPayments": true
}
```

[Consulte o endpoint Atualizar assinatura existente](https://docs.asaas.com/reference/atualizar-assinatura-existente).

## Posso alterar o cartão de crédito?

Sim.

Utilize o endpoint específico:

```http
PUT /v3/subscriptions/{id}/creditCard
```

A operação não realiza uma cobrança imediata.

O novo cartão passa a ser utilizado pela assinatura e também pelas cobranças pendentes vinculadas a ela.

[Consulte o endpoint Atualizar cartão de crédito da assinatura](https://docs.asaas.com/reference/atualizar-cartao-de-credito-assinatura).

## Como acompanhar a assinatura e suas cobranças?

Utilize dois grupos de Webhooks:

* **Eventos de assinaturas:** acompanham criação, atualização, inativação, remoção e comportamentos relacionados ao Split;
* **Eventos de cobranças:** acompanham cada cobrança gerada e seu ciclo financeiro.

Quando uma cobrança da assinatura é criada, o evento `PAYMENT_CREATED` contém o campo `subscription`, que permite identificar a recorrência de origem.

[Consulte os Eventos para assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas).

[Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

> ### Recomendado
>
> Utilize Webhooks como mecanismo principal de sincronização.
>
> Evite polling frequente para verificar se uma assinatura ou cobrança mudou de status. Consultas `GET` consomem a cota da API e também estão sujeitas aos limites de requisições concorrentes.
>
> Utilize os endpoints de consulta para recuperação pontual, validação ou conciliação. Consulte [Limites da API](https://docs.asaas.com/reference/rate-e-quota-limit).

## Posso consultar as cobranças de uma assinatura?

Sim.

Utilize:

```http
GET /v3/subscriptions/{id}/payments
```

O endpoint retorna apenas cobranças que já foram geradas. Cobranças futuras ainda não aparecem na listagem.

[Consulte o endpoint Listar cobranças de uma assinatura](https://docs.asaas.com/reference/listar-cobrancas-de-uma-assinatura).

## Posso emitir notas fiscais automaticamente?

Sim.

É possível configurar a emissão automática de NFS-e para as cobranças da assinatura e definir quando cada nota deve ser emitida.

[Consulte Emitir notas fiscais automaticamente para assinaturas](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas).

## Posso utilizar Split de Pagamentos?

Sim.

O Split configurado na assinatura funciona como um template para as novas cobranças da recorrência.

Se o valor destinado ao Split ultrapassar o valor líquido disponível, a assinatura pode ser bloqueada e deixar de gerar novas cobranças até a regularização ou o encerramento do bloqueio.

[Consulte o Fluxo de bloqueio por divergência de Split](https://docs.asaas.com/docs/fluxo-de-bloqueio-de-assinatura-por-diverg%C3%AAncia-de-split).

## Posso interromper uma assinatura temporariamente?

Sim.

Atualize o status para:

```text
INACTIVE
```

Enquanto estiver inativa, a assinatura não gera novas cobranças. As cobranças já existentes permanecem inalteradas.

Para reativar, altere o status para `ACTIVE` e informe um novo `nextDueDate`.

[Consulte o endpoint Atualizar assinatura existente](https://docs.asaas.com/reference/atualizar-assinatura-existente).

## O que acontece ao remover uma assinatura?

A remoção encerra definitivamente a recorrência:

```http
DELETE /v3/subscriptions/{id}
```

Novas cobranças deixam de ser geradas.

Além disso, o Asaas remove as cobranças **pendentes ou vencidas** que ainda pertencem à assinatura.

Se a intenção for interromper a recorrência apenas temporariamente, utilize `status = INACTIVE` em vez de remover a assinatura.

[Consulte o endpoint Remover assinatura](https://docs.asaas.com/reference/remover-assinatura).

## Próximos passos

* [Crie uma assinatura](https://docs.asaas.com/docs/criando-uma-assinatura)
* [Crie uma assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito)
* [Acompanhe os eventos de assinaturas](https://docs.asaas.com/docs/eventos-para-assinaturas)
* [Acompanhe os eventos de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas)
* [Configure a emissão automática de notas fiscais](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas)
* [Entenda o bloqueio por divergência de Split](https://docs.asaas.com/docs/fluxo-de-bloqueio-de-assinatura-por-diverg%C3%AAncia-de-split)

[Documentação oficial](https://docs.asaas.com/docs/faq-assinaturas)
