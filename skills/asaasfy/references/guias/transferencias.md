# Introdução - Transferências

# Conheça as Transferências

Transfira o saldo disponível na conta Asaas para outra conta Asaas vinculada ou para uma conta de outra instituição.

[Vídeo](https://www.youtube.com/watch?v=vXKIU4oOAa0)

## Escolha o fluxo

| Destino                    | Quando utilizar                                                                          | Próximo passo                                                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Conta Asaas vinculada      | Movimentar saldo entre conta principal e subcontas ou entre subcontas da mesma estrutura | [Transferência para conta Asaas](https://docs.asaas.com/docs/transferencia-para-conta-asaas)                                         |
| Conta de outra instituição | Transferir o saldo Asaas por Pix ou TED                                                  | [Transferência para contas de outra instituição](https://docs.asaas.com/docs/transferencia-para-contas-de-outra-instituicao-pix-ted) |
| Chave Pix                  | Transferir diretamente para uma chave Pix                                                | [Transferência para contas de outra instituição](https://docs.asaas.com/docs/transferencia-para-contas-de-outra-instituicao-pix-ted) |

## Antes de transferir

Não é possível transferir um valor superior ao saldo disponível na conta Asaas de origem.

> O saldo disponível para transferência pode ser consultado através do endpoint de [Recuperar saldo da conta](https://docs.asaas.com/reference/recuperar-saldo-da-conta).

## Acompanhe o processamento

Os status possíveis de uma transferência são:

| Status            | Significado                                              |
| ----------------- | -------------------------------------------------------- |
| `PENDING`         | Transferência pendente                                   |
| `SCHEDULED`       | Transferência agendada                                   |
| `BANK_PROCESSING` | Transferência em processamento bancário                  |
| `BLOCKED`         | Transferência bloqueada                                  |
| `DONE`            | Transferência realizada                                  |
| `CANCELLED`       | Transferência cancelada                                  |
| `FAILED`          | Transferência com falha. Gera o evento `TRANSFER_FAILED` |

Para acompanhar mudanças de estado na integração, prefira Webhooks em vez de consultar repetidamente a transferência pela API.

Eventos como:

* `TRANSFER_DONE`;
* `TRANSFER_FAILED`;
* `TRANSFER_CANCELLED`;

permitem atualizar sua operação após o processamento da transferência.

O Asaas também possui eventos para etapas intermediárias, como transferência pendente, em processamento bancário ou bloqueada.

[Consulte os Eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias).

## Próximos passos

* [Transfira para uma conta Asaas](https://docs.asaas.com/docs/transferencia-para-conta-asaas)
* [Transfira para outra instituição ou chave Pix](https://docs.asaas.com/docs/transferencia-para-contas-de-outra-instituicao-pix-ted)
* [Consulte o saldo disponível](https://docs.asaas.com/reference/recuperar-saldo-da-conta)
* [Configure os Eventos para transferências](https://docs.asaas.com/docs/webhook-para-transferencias)

[Documentação oficial](https://docs.asaas.com/docs/transferencias)
