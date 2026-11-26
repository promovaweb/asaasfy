# O que pode ser testado?

# Veja o que pode ser testado no Sandbox

Nem todas as funcionalidades possuem a mesma cobertura no Sandbox.

Use esta página para verificar se um recurso pode ser homologado normalmente, se exige alguma condição específica ou se está disponível apenas em Produção.

## Como interpretar

| Status            | Significado                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------- |
| ✅ Disponível      | Pode ser testado normalmente no Sandbox                                                     |
| ⚠️ Com restrições | Exige configuração, procedimento complementar ou possui comportamento diferente de Produção |
| ❌ Indisponível    | Não possui suporte completo para testes no Sandbox                                          |

> ### **Atenção**
>
> Para funcionalidades marcadas com ⚠️ ou ❌, consulte a observação apresentada na tabela antes de concluir a homologação.

## Antes de testar

Antes de iniciar a homologação:

1. [Configure sua conta Sandbox.](https://docs.asaas.com/docs/como-configurar-sua-conta-no-sandbox)
2. [Gere uma chave de API desse ambiente.](https://docs.asaas.com/docs/chaves-de-api#crie-uma-chave-de-api)
3. [Adicione saldo quando a operação exigir.](https://docs.asaas.com/docs/como-adicionar-dinheiro-para-testes)
4. [Configure os Webhooks utilizados pela integração.](https://docs.asaas.com/docs/webhooks-2)
5. [Teste cenários de sucesso e erro.](https://docs.asaas.com/docs/como-testar-funcionalidades)
6. [Considere as diferenças em relação à Produção.](https://docs.asaas.com/docs/faq-sandbox#1---qual-%C3%A9-a-diferen%C3%A7a-entre-sandbox-e-produ%C3%A7%C3%A3o)

## Clientes

| Funcionalidade               | Disponibilidade |
| ---------------------------- | --------------- |
| Criar clientes               | ✅               |
| Listar clientes              | ✅               |
| Recuperar um cliente         | ✅               |
| Atualizar clientes           | ✅               |
| Excluir clientes             | ✅               |
| Restaurar clientes removidos | ✅               |

## Cobranças

| Funcionalidade                                     | Disponibilidade | Observação                                                                                                                                                      |
| -------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Criar cobranças                                    | ✅               |                                                                                                                                                                 |
| Criar cobrança com cartão de crédito               | ✅               |                                                                                                                                                                 |
| Criar cobrança parcelada                           | ✅               |                                                                                                                                                                 |
| Criar cobrança com split                           | ✅               |                                                                                                                                                                 |
| Recuperar uma cobrança                             | ✅               |                                                                                                                                                                 |
| Listar cobranças                                   | ✅               |                                                                                                                                                                 |
| Atualizar cobrança                                 | ✅               |                                                                                                                                                                 |
| Tokenizar cartão de crédito                        | ✅               |                                                                                                                                                                 |
| Remover cobrança                                   | ✅               |                                                                                                                                                                 |
| Restaurar cobrança removida                        | ✅               |                                                                                                                                                                 |
| Estornar cobrança                                  | ✅               |                                                                                                                                                                 |
| Obter linha digitável do boleto                    | ✅               |                                                                                                                                                                 |
| Exibir QR Code Pix no boleto                       | ⚠️              | QR Code existe no boleto, porém, não é um QR Code efetivo.                                                                                                      |
| Obter QR Code Pix                                  | ✅               |                                                                                                                                                                 |
| Confirmar recebimento em dinheiro                  | ✅               |                                                                                                                                                                 |
| Desfazer confirmação em dinheiro                   | ✅               |                                                                                                                                                                 |
| Enviar documento da cobrança                       | ✅               |                                                                                                                                                                 |
| Atualizar documento da cobrança                    | ✅               |                                                                                                                                                                 |
| Listar e recuperar documentos                      | ✅               |                                                                                                                                                                 |
| Excluir documento da cobrança                      | ✅               |                                                                                                                                                                 |
| Aplicar descontos, juros e multas em boleto ou Pix | ❌               |                                                                                                                                                                 |
| Chargeback                                         | ⚠️              | Envie o ID da cobrança para [<integracoes@asaas.com.br>](mailto:integracoes@asaas.com.br) para solicitar o teste do fluxo. |

## Parcelamentos

| Funcionalidade                   | Disponibilidade |
| -------------------------------- | --------------- |
| Listar e recuperar parcelamentos | ✅               |
| Remover parcelamento             | ✅               |
| Estornar parcelamento            | ✅               |

## Assinaturas

| Funcionalidade                                     | Disponibilidade |
| -------------------------------------------------- | --------------- |
| Criar assinatura                                   | ✅               |
| Listar e recuperar assinaturas                     | ✅               |
| Listar cobranças de uma assinatura                 | ✅               |
| Criar assinatura com cartão de crédito             | ✅               |
| Atualizar assinatura                               | ✅               |
| Remover assinatura                                 | ✅               |
| Listar notas fiscais das cobranças                 | ✅               |
| Criar configuração de emissão de notas fiscais     | ✅               |
| Atualizar configuração de emissão de notas fiscais | ✅               |
| Recuperar configuração de emissão de notas fiscais | ✅               |
| Remover configuração de emissão de notas fiscais   | ✅               |

## Links de pagamento

| Funcionalidade              | Disponibilidade |
| --------------------------- | --------------- |
| Criar link de pagamento     | ✅               |
| Atualizar link de pagamento | ✅               |
| Recuperar link de pagamento | ✅               |
| Listar links de pagamento   | ✅               |
| Remover link de pagamento   | ✅               |
| Restaurar link de pagamento | ✅               |
| Adicionar imagem            | ✅               |
| Recuperar imagem            | ✅               |
| Listar imagens              | ✅               |
| Remover imagem              | ✅               |
| Definir imagem principal    | ✅               |

## Notificações

| Funcionalidade                   | Disponibilidade | Observação                                                        |
| -------------------------------- | --------------- | ----------------------------------------------------------------- |
| Atualizar uma notificação        | ✅               |                                                                   |
| Atualizar notificações em lote   | ✅               |                                                                   |
| Enviar notificações por e-mail   | ✅               |                                                                   |
| Enviar notificações por SMS      | ✅               |                                                                   |
| Enviar notificações por WhatsApp | ❌               | O envio não é realizado no Sandbox devido ao custo da mensageria. |

## Transferências

| Funcionalidade                         | Disponibilidade | Observação                                                                                                                                                                                                  |
| -------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transferir para outra conta Asaas      | ✅               |                                                                                                                                                                                                             |
| Transferir para conta bancária via TED | ✅               | O resultado pode ser simulado no Sandbox.                                                                                                                                                                   |
| Transferir para conta bancária via Pix | ⚠️              | Utilize as [chaves Pix disponibilizadas para homologação](https://docs.asaas.com/docs/testando-transfer%C3%AAncias#op%C3%A7%C3%A3o-1-use-uma-chave-pix-fict%C3%ADcia). |
| Transferir para outra chave Pix        | ⚠️              | Utilize uma chave cadastrada em outra conta Sandbox.                                                                                                                                                        |
| Recuperar uma transferência            | ✅               |                                                                                                                                                                                                             |
| Listar transferências                  | ✅               |                                                                                                                                                                                                             |

## Antecipações

| Funcionalidade                  | Disponibilidade |
| ------------------------------- | --------------- |
| Solicitar antecipação           | ✅               |
| Simular antecipação             | ❌               |
| Recuperar e listar antecipações | ✅               |

## Negativações

| Funcionalidade        | Disponibilidade |
| --------------------- | --------------- |
| Criar negativação     | ✅               |
| Simular negativação   | ✅               |
| Recuperar negativação | ✅               |
| Listar negativações   | ✅               |
| Reenviar documentos   | ✅               |
| Cancelar negativação  | ✅               |

## Pagamentos de contas

| Funcionalidade                | Disponibilidade |
| ----------------------------- | --------------- |
| Criar pagamento de conta      | ✅               |
| Simular pagamento de conta    | ✅               |
| Listar e recuperar pagamentos | ✅               |
| Cancelar pagamento            | ✅               |

## Recargas de celular

| Funcionalidade    | Disponibilidade |
| ----------------- | --------------- |
| Solicitar recarga | ✅               |

## Consultas Serasa

| Funcionalidade     | Disponibilidade |
| ------------------ | --------------- |
| Realizar consulta  | ✅               |
| Recuperar consulta | ✅               |
| Listar consultas   | ✅               |

## Extrato

| Funcionalidade    | Disponibilidade |
| ----------------- | --------------- |
| Recuperar extrato | ✅               |

## Informações financeiras

| Funcionalidade                      | Disponibilidade |
| ----------------------------------- | --------------- |
| Recuperar saldo da conta            | ✅               |
| Consultar estatísticas de cobranças | ✅               |
| Recuperar valores de split          | ✅               |

## Informações e personalização da conta

| Funcionalidade                            | Disponibilidade |
| ----------------------------------------- | --------------- |
| Recuperar dados comerciais                | ✅               |
| Recuperar `walletId`                      | ✅               |
| Salvar personalização da fatura           | ✅               |
| Recuperar configurações de personalização | ✅               |
| Recuperar número da conta Asaas           | ✅               |

## Notas fiscais

| Funcionalidade                        | Disponibilidade |
| ------------------------------------- | --------------- |
| Agendar nota fiscal                   | ✅               |
| Atualizar nota fiscal                 | ✅               |
| Recuperar nota fiscal                 | ✅               |
| Listar notas fiscais                  | ✅               |
| Emitir nota fiscal                    | ✅               |
| Cancelar nota fiscal                  | ✅               |
| Listar serviços municipais            | ✅               |
| Listar configurações municipais       | ✅               |
| Criar e atualizar informações fiscais | ✅               |
| Recuperar informações fiscais         | ✅               |

> ### **Importante!**
>
> A emissão de notas fiscais também depende das regras, credenciais e integrações do município utilizado no teste.

## Pix

| Funcionalidade              | Disponibilidade | Observação                                                                                                                                                                                              |
| --------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Criar chave Pix             | ✅               |                                                                                                                                                                                                         |
| Recuperar uma transação     | ✅               |                                                                                                                                                                                                         |
| Listar transações           | ✅               |                                                                                                                                                                                                         |
| Cancelar transação agendada | ✅               |                                                                                                                                                                                                         |
| Criar QR Code Pix estático  | ✅               |                                                                                                                                                                                                         |
| Decodificar QR Code Pix     | ✅               |                                                                                                                                                                                                         |
| Pagar QR Code Pix           | ⚠️              | Utilize um QR Code compatível com os cenários suportados. Consulte [Testar pagamento de QR Code Pix](https://docs.asaas.com/docs/testar-pagamento-de-qrcodes-pix). |
| Listar chaves Pix           | ✅               |                                                                                                                                                                                                         |
| Recuperar uma chave Pix     | ✅               |                                                                                                                                                                                                         |
| Remover chave Pix           | ❌               |                                                                                                                                                                                                         |

## Webhooks

| Funcionalidade                             | Disponibilidade |
| ------------------------------------------ | --------------- |
| Criar ou atualizar configuração de Webhook | ✅               |
| Recuperar configurações de Webhook         | ✅               |

## Contas e subcontas

| Funcionalidade                                 | Disponibilidade | Observação                                                         |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------ |
| Criar conta                                    | ✅               |                                                                    |
| Listar contas                                  | ✅               |                                                                    |
| Enviar documentos pelo link de onboarding BaaS | ⚠️              | O link é apenas um fake para simular, não tem como enviar de fato. |

## Como tratar funcionalidades com restrições

Quando o recurso estiver marcado com ⚠️:

1. Consulte a observação da tabela.
2. Verifique se existe uma configuração específica no Sandbox.
3. Siga o guia de homologação da funcionalidade.
4. Confirme se será necessária alguma habilitação em Produção.
5. Documente as diferenças identificadas durante os testes.

Quando estiver marcado com ❌, não considere o fluxo integralmente homologado apenas com testes no Sandbox.

> ### **Importante**
>
> A indisponibilidade no Sandbox não significa que o recurso também esteja indisponível em Produção.
>
> Em alguns casos, a limitação existe porque o recurso depende de serviços externos ou de processamento financeiro real.

## Conteúdos relacionados

* [Configure sua conta Sandbox](https://docs.asaas.com/docs/como-configurar-sua-conta-no-sandbox)
* [Adicione saldo à conta Sandbox](https://docs.asaas.com/docs/como-adicionar-dinheiro-para-testes)
* [Teste funcionalidades no Sandbox](https://docs.asaas.com/docs/como-testar-funcionalidades)
* [Teste transferências](https://docs.asaas.com/docs/testando-transfer%C3%AAncias)
* [Teste pagamentos de QR Code Pix](https://docs.asaas.com/docs/testar-pagamento-de-qrcodes-pix)
* [Teste ações críticas](https://docs.asaas.com/docs/como-testar-a%C3%A7%C3%B5es-cr%C3%ADticas)

[Documentação oficial](https://docs.asaas.com/docs/o-que-pode-ser-testado)
