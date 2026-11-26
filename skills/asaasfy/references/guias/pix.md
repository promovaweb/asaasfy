# Introdução - Pix

# Receba pagamentos via Pix

A API do Asaas permite receber pagamentos via Pix por cobranças, chaves Pix ou QR Codes estáticos.

[Vídeo](https://www.youtube.com/watch?v=RYJd8GjyDxk)

> Ao concluir este guia, você saberá quais formas de recebimento via Pix estão disponíveis e como criar uma chave Pix pela API.

## Escolha como receber via Pix

Existem três formas de receber pagamentos via Pix:

* [Crie uma cobrança com a forma de pagamento Pix](https://docs.asaas.com/reference/criar-nova-cobranca-com-dados-resumidos-na-resposta) e obtenha o [QR Code dinâmico](https://docs.asaas.com/reference/obter-qr-code-para-pagamentos-via-pix) após a criação;
* [Cadastre uma chave Pix](https://docs.asaas.com/reference/criar-uma-chave) e compartilhe-a com o cliente;
* [Crie um QR Code estático](https://docs.asaas.com/reference/criar-qrcode-estatico).

> Ao receber um pagamento por chave Pix ou QR Code estático, um cliente e uma cobrança são criados automaticamente para registrar o pagamento na conta.

Para realizar envios de dinheiro via Pix, consulte a seção de transferências.

## Antes de começar

Cadastre uma chave Pix na conta antes de receber cobranças ou transferências por Pix.

> A criação de chaves Pix estará disponível somente após a conta estar 100% aprovada e a prova de vida ter sido realizada.

> ### **Cadastre uma chave Pix na conta**
>
> Sem uma chave Pix cadastrada, o Asaas precisa gerar uma chave temporária para processar o recebimento, o que pode aumentar o tempo de processamento.
>
> Para evitar essa demora, mantenha uma chave Pix cadastrada na conta.

## Crie uma chave Pix

Pela API, é possível criar somente chaves aleatórias (EVP).

Os limites são:

* 5 chaves para pessoa física;
* 20 chaves para pessoa jurídica.

```http
POST /v3/pix/addressKeys
```

```json
{
  "type": "EVP"
}
```

[Consulte o endpoint: Criar uma chave](https://docs.asaas.com/reference/criar-uma-chave).

> Por limitações do Banco Central, aguarde 1 minuto entre a criação de cada chave.
>
> Os limites de chaves por conta também são definidos pelo Banco Central.

## Próximos passos

* [Crie uma cobrança via Pix](https://docs.asaas.com/reference/criar-nova-cobranca-com-dados-resumidos-na-resposta)
* [Obtenha o QR Code dinâmico de uma cobrança](https://docs.asaas.com/reference/obter-qr-code-para-pagamentos-via-pix)
* [Crie um QR Code estático](https://docs.asaas.com/reference/criar-qrcode-estatico)

[Documentação oficial](https://docs.asaas.com/docs/pix)
