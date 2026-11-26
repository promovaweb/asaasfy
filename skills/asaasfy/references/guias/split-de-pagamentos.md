# Introdução - Split de pagamento

Como dividir parte dos valores recebidos.

# Conheça o Split de Pagamentos

O Split de Pagamentos distribui automaticamente parte do valor recebido em uma cobrança entre outras contas Asaas.

A cobrança permanece na conta responsável pela venda ou serviço, enquanto os valores configurados são repassados às carteiras indicadas no Split.

[Vídeo](https://www.youtube.com/watch?v=DXjDsxhfVbk)

## Escolha o fluxo

A configuração do Split varia conforme o tipo de cobrança:

| Necessidade                                           | Conteúdo                                                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Dividir uma cobrança avulsa                           | [Split em cobranças avulsas](https://docs.asaas.com/docs/split-em-cobrancas-avulsas)             |
| Dividir os valores de um parcelamento                 | [Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos)                     |
| Aplicar Split às cobranças de uma assinatura          | [Split em assinaturas](https://docs.asaas.com/docs/split-em-assinaturas)                         |
| Antecipar uma cobrança que possui Split               | [Split em cobranças antecipadas](https://docs.asaas.com/docs/split-em-cobrancas-antecipadas)     |
| Consultar Splits pela interface                       | [Consulta de Splits via interface](https://docs.asaas.com/docs/consulta-de-splits-via-interface) |
| Utilizar Split sem desenvolver uma integração própria | [Usando o Split sem API](https://docs.asaas.com/docs/usando-o-split-sem-api)                     |
| Configurar pelo WooCommerce                           | [Split no WooCommerce](https://docs.asaas.com/docs/split-no-woocommerce)                         |
| Configurar pela Pluga                                 | [Split na Pluga](https://docs.asaas.com/docs/split-no-pluga)                                     |

Também é possível criar automações com Split utilizando o [Make](https://docs.asaas.com/docs/make).

## Antes de começar

Para configurar um Split:

* cada recebedor deve possuir uma conta Asaas;
* obtenha o `walletId` das contas que receberão os valores;
* defina se cada repasse será fixo ou percentual;
* não informe o `walletId` da própria conta que cria a cobrança.

> ### Habilite o Split antes de criar cobranças com divisão
>
> A criação de Split fica bloqueada por padrão nas contas novas e nas contas que nunca criaram Split, considerando a conta principal e as subcontas. Contas que já utilizaram Split não são impactadas.
>
> Para habilitar, a conta principal deve acessar **Integrações > Segurança**, clicar em **Habilitar Split** no painel **Habilitar Split de pagamento** e confirmar com o código enviado por SMS ou pelo Token App. A habilitação feita pela conta principal vale para todas as subcontas.
>
> Sem a habilitação, a criação do Split retorna o erro `invalid_action` com a orientação para habilitar o recurso.

O `walletId` é retornado na [criação de uma subconta](https://docs.asaas.com/reference/criar-subconta) e também pode ser [recuperado via API](https://docs.asaas.com/reference/recuperar-walletid) quando você possui acesso à conta de destino.

> ### Atenção
>
> Não informe o `walletId` da conta que cria a cobrança. O valor líquido que não for direcionado aos recebedores permanece automaticamente nessa conta.
>
> Cobranças utilizadas como garantia em operações de crédito não podem executar Split.

## Como funciona

Considere uma venda realizada pela conta de João em que Marcelo deve receber 20%:

1. João cria a cobrança em sua própria conta;
2. o Split informa o `walletId` de Marcelo e o percentual de 20%;
3. após o recebimento, o Asaas calcula o Split sobre o valor líquido da cobrança;
4. o valor correspondente é repassado para Marcelo;
5. o saldo líquido não distribuído permanece com João.

![Fluxo de funcionamento de um split](https://files.readme.io/fdf8d1b-fluxo_de_split.png)

> ### Importante
>
> O Split é calculado sobre o `netValue`, ou seja, o valor da cobrança após o desconto das taxas aplicáveis.

## Defina o valor do Split

O repasse pode ser configurado de duas formas:

| Campo             | Como funciona                           | Limite de casas decimais |
| ----------------- | --------------------------------------- | ------------------------ |
| `fixedValue`      | Define um valor fixo para o recebedor   | 2                        |
| `percentualValue` | Define um percentual sobre o `netValue` | 4                        |

É possível combinar valores fixos e percentuais na mesma cobrança.

Não existe prioridade entre os tipos de Split. Todos são validados considerando o valor líquido disponível.

Por exemplo, para uma cobrança com `netValue` de R$ 98,00:

```text
fixedValue = R$ 50,00
percentualValue = 50%

50% de R$ 98,00 = R$ 49,00

R$ 50,00 + R$ 49,00 = R$ 99,00
```

Nesse cenário, a configuração ultrapassa o `netValue` e não pode ser processada.

Para Splits exclusivamente percentuais, a soma não pode ultrapassar 100%.

Regras específicas de parcelamentos, como `totalFixedValue`, estão detalhadas em [Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos).

## Acompanhe o Split

Utilize Webhooks para acompanhar a liquidação sem realizar consultas recorrentes à API.

O evento:

```text
PAYMENT_SPLIT_DONE
```

é enviado individualmente quando um Split é liquidado.

Quando uma cobrança possui mais de um Split, cada liquidação pode gerar um evento diferente.

Identifique o Split correspondente por:

```json
{
  "additionalInfo": {
    "splitId": "064a4957-1eee-4d06-9c96-deaf8a17534d"
  }
}
```

[Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

## Bloqueio por divergência

Se, no recebimento ou na antecipação, o valor configurado para os Splits ultrapassar o valor líquido disponível, o valor e o Split são bloqueados para ajuste.

A integração recebe:

```text
PAYMENT_SPLIT_DIVERGENCE_BLOCK
```

O prazo para correção é de **2 dias úteis**.

Se a configuração for corrigida dentro do prazo e passar a respeitar o valor disponível, o Split é processado.

Se não houver correção, o bloqueio expira, os Splits são cancelados e a aplicação recebe:

```text
PAYMENT_SPLIT_DIVERGENCE_BLOCK_FINISHED
```

## Estornos

Quando uma cobrança com Split é estornada, os repasses relacionados também são estornados.

Considere esse comportamento na conciliação das contas que receberam valores da cobrança.

## Status do Split

Os status disponíveis são:

| Status            | Interpretação      |
| ----------------- | ------------------ |
| `PENDING`         | Split pendente     |
| `AWAITING_CREDIT` | Aguardando crédito |
| `DONE`            | Split concluído    |
| `CANCELLED`       | Split cancelado    |
| `REFUSED`         | Split recusado     |
| `REFUNDED`        | Split estornado    |

Quando o status for `REFUSED`, o campo `refusalReason` pode indicar o motivo da recusa.

O motivo `RECEIVABLE_UNIT_AFFECTED_BY_EXTERNAL_CONTRACTUAL_EFFECT` indica que o Split não foi executado devido à existência de efeitos de contrato.

> ### Motivo de cancelamento ou desativação
>
> Quando o status de um split de cobrança for `CANCELLED`, consulte o campo `cancellationReason` para identificar o motivo do cancelamento. Em splits de assinatura desativados, consulte o campo `disabledReason`.
>
> O motivo `WALLET_REMOVED_FROM_OUTSIDE_ARRANGEMENT_ALLOW_LIST` indica que a carteira de destino foi removida da lista de carteiras autorizadas a receber split fora do arranjo. Nesse cenário, splits de cobrança pendentes destinados a essa carteira são cancelados e splits de assinatura são desativados.
>
> Quando a liquidação do Split é recusada pelo [Mecanismo para validação de saque via webhooks](https://docs.asaas.com/docs/mecanismo-para-validacao-de-saque-via-webhooks), o Split é cancelado e o motivo é exibido de forma diferente para cada conta:
>
> - `EXTERNAL_AUTHORIZATION_REFUSED`: exibido para a conta de origem do Split (quem criou o Split) e indica que a liquidação foi recusada pela validação de saque configurada na conta;
> - `PAYMENT_SPLIT_VALIDATION_FAILED`: exibido para a conta de destino do Split (conta favorecida) e indica, de forma genérica, que o Split não passou por uma validação, sem detalhar a causa.

## Próximos passos

* [Configure Split em cobranças avulsas](https://docs.asaas.com/docs/split-em-cobrancas-avulsas)
* [Configure Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos)
* [Configure Split em assinaturas](https://docs.asaas.com/docs/split-em-assinaturas)
* [Consulte as regras para cobranças antecipadas](https://docs.asaas.com/docs/split-em-cobrancas-antecipadas)
* [Acompanhe Splits pela interface](https://docs.asaas.com/docs/consulta-de-splits-via-interface)
* [Consulte o FAQ do Split](https://docs.asaas.com/docs/faq-do-split)

[Documentação oficial](https://docs.asaas.com/docs/split-de-pagamentos)
