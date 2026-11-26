# Consultar Chave Pix

# Consulte a titularidade de uma chave Pix

Consulte os dados do titular de uma chave Pix para identificar o destinatário antes de realizar uma transferência.

As consultas são controladas por dois mecanismos independentes: **Rate Limit** e **Token Bucket** (balde de fichas). Ambos precisam estar disponíveis para que a consulta seja processada.

> Ao concluir este guia, você saberá consultar uma chave Pix e acompanhar o saldo disponível no Token Bucket.

## Limites de consulta

### Rate Limit

São permitidas até **5 requisições por minuto por conta Asaas**. Ao ultrapassar esse limite, novas consultas são temporariamente bloqueadas.

### Token Bucket

O Token Bucket utiliza fichas para controlar o volume de consultas realizadas.

| Regra                                      |        Pessoa Física |      Pessoa Jurídica |
| ------------------------------------------ | -------------------: | -------------------: |
| Limite máximo                              |            60 fichas |           300 fichas |
| Consulta válida                            |             -1 ficha |             -1 ficha |
| Consulta inválida                          |           -10 fichas |           -15 fichas |
| Recebimento da ordem de pagamento pelo SPI |             +1 ficha |             +1 ficha |
| Incremento temporal                        | +2 fichas por minuto | +2 fichas por minuto |

Os limites se aplicam às consultas por telefone, e-mail, CPF, CNPJ ou chave aleatória.

Quando as fichas se esgotam, novas consultas ficam bloqueadas até o reabastecimento do Token Bucket.

## 1. Consulte o saldo de fichas

Antes de realizar consultas em volume, verifique a quantidade de fichas disponível:

```http
GET /pix/tokenBucket/addressKey
```

[Consulte o endpoint: Consulta de fichas disponíveis no balde](https://docs.asaas.com/reference/consulta-de-fichas-disponiveis-no-balde).

Se houver poucas fichas disponíveis, aguarde o incremento de 2 fichas por minuto antes de continuar.

## 2. Consulte a chave Pix

Informe o tipo e a chave que deseja consultar:

```http
GET /pix/addressKeys/external?type=&key=
```

Valores aceitos em `type`:

| Valor   | Tipo de chave   |
| ------- | --------------- |
| `CPF`   | CPF             |
| `CNPJ`  | CNPJ            |
| `EMAIL` | E-mail          |
| `PHONE` | Telefone        |
| `EVP`   | Chave aleatória |

[Consulte o endpoint: Consultar chave Pix](https://docs.asaas.com/reference/consultar-chave-pix).

> ### Limitações no Sandbox
>
> No Sandbox, é possível consultar apenas a chave Pix `47996515839`.
>
> O campo `cpfCnpj` é retornado de forma mascarada, por exemplo: `***.202.745-**`.

## Próximos passos

* [Consulte o saldo do Token Bucket](https://docs.asaas.com/reference/consulta-de-fichas-disponiveis-no-balde)
* [Consulte uma chave Pix](https://docs.asaas.com/reference/consultar-chave-pix)

[Documentação oficial](https://docs.asaas.com/docs/consultar-chave-pix)
