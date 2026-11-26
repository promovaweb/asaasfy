# Checkout com dados do cliente preenchidos

# Preencha os dados do cliente automaticamente no Checkout

Envie `customerData` ao criar o Checkout quando sua aplicação já possuir os dados do pagador e quiser apresentá-los preenchidos na página de pagamento.

## Envie `customerData`

Inclua o objeto no corpo da requisição de criação do Checkout:

```json
"customerData": {
  "name": "Ana Paula",
  "cpfCnpj": "12345678900",
  "email": "ana@email.com",
  "phone": "47988887777",
  "address": "Rua das Flores",
  "addressNumber": "123",
  "complement": "Casa",
  "postalCode": "89000000",
  "province": "Centro",
  "city": 4205407
}
```

Ao abrir o Checkout, os dados enviados serão utilizados para preencher os campos correspondentes de identificação e endereço.

`customerData` é opcional. Se sua aplicação não enviar os dados do cliente, o pagador poderá preenchê-los durante a jornada.

Para conhecer as demais formas de identificar o pagador, consulte [Como informar os dados do cliente](https://docs.asaas.com/docs/como-informar-os-dados-do-cliente).

[Consulte os campos disponíveis em `customerData`](https://docs.asaas.com/reference/criar-novo-checkout).

## Próximos passos

* [Conheça as formas de informar os dados do cliente](https://docs.asaas.com/docs/como-informar-os-dados-do-cliente)
* [Implemente o Asaas Checkout](https://docs.asaas.com/docs/introdu%C3%A7%C3%A3o-1)
* [Configure o link e o redirecionamento](https://docs.asaas.com/docs/link-do-checkout-e-redirecionamento-do-cliente)
* [Consulte o FAQ do Asaas Checkout](https://docs.asaas.com/docs/faq-do-asaas-checkout)

[Documentação oficial](https://docs.asaas.com/docs/checkout-com-dados-do-cliente-preenchidos)
