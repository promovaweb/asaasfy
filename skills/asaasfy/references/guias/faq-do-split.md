# FAQ do Split

Consulte respostas rápidas sobre cálculo, recebedores, liquidação, estornos e comportamentos do Split de Pagamentos.

Para configurar o recurso, siga o guia correspondente ao tipo de cobrança.

## O que preciso para utilizar Split?

Cada recebedor deve possuir uma conta Asaas.

Obtenha o `walletId` das contas que receberão os valores e defina o repasse como valor fixo ou percentual.

[Consulte as regras gerais do Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos).

## Preciso informar o `walletId` da conta que cria a cobrança?

Não.

Informe somente os `walletId` das contas que receberão parte do valor. O saldo líquido que não for destinado aos recebedores permanece na conta que criou a cobrança.

Não utilize o `walletId` da própria conta emissora como destino do Split.

[Consulte como recuperar o walletId](https://docs.asaas.com/reference/recuperar-walletid).

## O Split é calculado sobre o valor bruto da cobrança?

Não.

O `percentualValue` é calculado sobre o `netValue`, ou seja, o valor da cobrança após o desconto das taxas aplicáveis.

Por exemplo, se o `netValue` for R$ 98,00 e `percentualValue` for 50, o repasse será de R$ 49,00.

## Posso combinar valor fixo e percentual?

Sim.

Você pode utilizar `fixedValue` e `percentualValue` na mesma cobrança. O total calculado para os Splits não pode ultrapassar o valor líquido disponível.

Não existe prioridade entre os dois tipos de repasse.

## Existe limite de recebedores em um Split?

Não há limite de quantidade de `walletId` informado para os recebedores.

A limitação está no valor distribuído:

* valores fixos não podem ultrapassar o valor líquido disponível;
* Splits exclusivamente percentuais não podem ultrapassar 100%.

## Posso definir uma data futura para o repasse do Split?

Não.

O Split é processado automaticamente conforme o recebimento da cobrança. Não é possível definir uma data específica para executar o repasse.

Se sua operação precisa controlar quando o saldo será movimentado, avalie um fluxo de transferência em vez de Split.

## O que acontece quando uma cobrança com Split é estornada?

Os repasses relacionados à cobrança também são estornados.

As contas que receberam valores pelo Split terão as respectivas transferências revertidas.

## O que acontece se o Split ultrapassar o valor líquido disponível?

Se a divergência for identificada no recebimento ou na antecipação, o valor e os Splits podem ser bloqueados para ajuste.

A aplicação recebe:

```text id="p9mwt0"
PAYMENT_SPLIT_DIVERGENCE_BLOCK
```

O prazo para correção é de **2 dias úteis**.

Se a configuração não for corrigida dentro do prazo, o bloqueio é encerrado, os Splits são cancelados e o Asaas envia:

```text id="e42dya"
PAYMENT_SPLIT_DIVERGENCE_BLOCK_FINISHED
```

[Consulte as regras do Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos).

## Como confirmo que um Split foi liquidado?

Acompanhe:

```text id="7mh5nf"
PAYMENT_SPLIT_DONE
```

O evento é disparado individualmente para cada Split liquidado.

Quando uma cobrança possui mais de um Split, cada liquidação pode gerar um evento. Utilize `additionalInfo.splitId` para identificar o Split correspondente.

[Consulte os Eventos para cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

## Como funciona o Split em parcelamentos?

Você pode definir:

| Necessidade                                      | Campo             |
| ------------------------------------------------ | ----------------- |
| Valor aplicado em cada parcela                   | `fixedValue`      |
| Valor total distribuído entre as parcelas        | `totalFixedValue` |
| Percentual sobre o valor líquido de cada parcela | `percentualValue` |

[Consulte Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos).

## Como funciona o Split em assinaturas?

A configuração da assinatura funciona como um template para as novas cobranças geradas pela recorrência.

Alterar o Split da assinatura não modifica automaticamente cobranças que já foram geradas.

[Consulte Split em assinaturas](https://docs.asaas.com/docs/split-em-assinaturas).

## Como a antecipação afeta o Split?

A antecipação reduz o valor líquido disponível porque também considera as taxas da antecipação.

Nesse cenário:

* valores fixos precisam ser compatíveis com o líquido final disponível;
* percentuais são calculados sobre o valor líquido após a antecipação.

[Consulte Split em cobranças antecipadas](https://docs.asaas.com/docs/split-em-cobrancas-antecipadas).

## Posso utilizar Split em uma cobrança usada como garantia?

Não.

Cobranças utilizadas como garantia em operações de crédito não podem executar Split, mesmo quando a operação de crédito ocorre em outra instituição financeira.

## O que acontece se eu excluir e restaurar uma cobrança com Split?

Ao excluir uma cobrança, a configuração de Split é removida.

Se a cobrança for restaurada e ainda precisar utilizar Split, configure novamente os recebedores antes do pagamento.

[Consulte Split em cobranças avulsas](https://docs.asaas.com/docs/split-em-cobrancas-avulsas).

## Posso consultar Splits pela interface do Asaas?

Sim.

Quando disponível para a conta, a opção **Split de pagamentos** permite acompanhar Splits pagos e recebidos, aplicar filtros e exportar os dados em CSV.

Para automações, prefira API e Webhooks.

[Consulte Splits pela interface](https://docs.asaas.com/docs/consulta-de-splits-via-interface).

## Posso utilizar Split sem desenvolver uma integração própria?

Sim.

O Split é processado pela API do Asaas, mas pode ser configurado por integrações como WooCommerce, Pluga e Make.

[Consulte as opções para usar Split sem API](https://docs.asaas.com/docs/usando-o-split-sem-api).

## Próximos passos

* [Conheça o Split de Pagamentos](https://docs.asaas.com/docs/split-de-pagamentos)
* [Configure Split em cobranças avulsas](https://docs.asaas.com/docs/split-em-cobrancas-avulsas)
* [Configure Split em parcelamentos](https://docs.asaas.com/docs/split-em-parcelamentos)
* [Configure Split em assinaturas](https://docs.asaas.com/docs/split-em-assinaturas)
* [Consulte as regras para cobranças antecipadas](https://docs.asaas.com/docs/split-em-cobrancas-antecipadas)
* [Consulte Splits pela interface](https://docs.asaas.com/docs/consulta-de-splits-via-interface)

[Documentação oficial](https://docs.asaas.com/docs/faq-do-split)
