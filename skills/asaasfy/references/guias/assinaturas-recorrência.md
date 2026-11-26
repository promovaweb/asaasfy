# Assinaturas (recorrência)

# Conheça as Assinaturas

As Assinaturas automatizam a geração de cobranças recorrentes para um mesmo cliente.

Após criar a assinatura, o Asaas gera novas cobranças conforme a periodicidade configurada. Cada cobrança possui seu próprio ID, status e ciclo financeiro.

> Ao concluir esta página, você entenderá como as Assinaturas funcionam e poderá seguir para o fluxo de implementação adequado.

## Quando utilizar

Utilize Assinaturas quando sua integração precisar:

* gerar cobranças em intervalos recorrentes;
* utilizar boleto, Pix ou cartão de crédito;
* automatizar mensalidades, planos ou serviços recorrentes;
* evitar a criação manual de uma nova cobrança a cada ciclo.

## Como funciona

A assinatura funciona como uma programação para geração de cobranças.

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 28,"rankSpacing": 32,"diagramPadding": 8,"padding": 10}}}%%
flowchart TD
    A["Cadastrar o cliente"] --> B["Criar a assinatura"]
    B --> C["Asaas gera as cobranças"]
    C --> D["Processar o pagamento"]
    D --> E["Receber os Webhooks"]
    E --> F["Atualizar a aplicação"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px,font-size:17px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px,font-size:17px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px,font-size:17px

    class A inicio
    class B,C,D,E validacao
    class F sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

As cobranças são geradas gradualmente conforme a recorrência. A criação da assinatura não gera todas as cobranças futuras de uma vez.

Por padrão, cada nova cobrança é criada **40 dias antes do vencimento**. Esse prazo pode ser configurado para 14 ou 7 dias antes do vencimento.

[Consulte como criar uma assinatura](https://docs.asaas.com/docs/criando-uma-assinatura).

## Escolha a forma de pagamento

| Forma de pagamento | Comportamento                                                            |
| ------------------ | ------------------------------------------------------------------------ |
| Boleto             | O Asaas gera a cobrança e o pagador realiza o pagamento                  |
| Pix                | O Asaas gera a cobrança e o pagador realiza o pagamento                  |
| Cartão de crédito  | O Asaas gera a cobrança e realiza a tentativa de pagamento no vencimento |

Para cartão de crédito, os dados do cartão podem ser enviados na criação da assinatura para validação e utilização nas cobranças futuras.

[Consulte Assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito).

> ### Atenção
>
> Criar uma assinatura não confirma o pagamento.
>
> Acompanhe o resultado de cada cobrança gerada conforme a forma de pagamento utilizada.

## Acompanhe as cobranças geradas

Cada cobrança pertence à assinatura, mas possui seu próprio ciclo de vida.

Por isso, sua integração deve acompanhar novas cobranças e alterações de status por Webhooks, principalmente quando realizar:

* conciliação financeira;
* sincronização de cobranças;
* liberação de produtos ou serviços;
* emissão de notas fiscais.

[Consulte os eventos de cobranças](https://docs.asaas.com/docs/webhook-para-cobrancas).

## Recursos relacionados

Depois de implementar a recorrência, outros recursos podem complementar o fluxo:

| Necessidade                                             | Conteúdo                                                                                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Cobrar automaticamente no cartão                        | [Assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito)                       |
| Emitir notas fiscais para as cobranças da assinatura    | [Emissão automática de notas fiscais](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas)       |
| Utilizar Split nas cobranças recorrentes                | [Bloqueio por divergência de Split](https://docs.asaas.com/docs/fluxo-de-bloqueio-de-assinatura-por-diverg%C3%AAncia-de-split) |
| Escolher entre recorrência tradicional e débito via Pix | [Pix Automático e Assinaturas](https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-autom%C3%A1tico-e-assinaturas-1)           |
| Consultar comportamentos específicos                    | [FAQ de Assinaturas](https://docs.asaas.com/docs/faq-assinaturas)                                                              |

## Próximos passos

* [Crie uma assinatura](https://docs.asaas.com/docs/criando-uma-assinatura)
* [Crie uma assinatura com cartão de crédito](https://docs.asaas.com/docs/criando-assinatura-com-cartao-de-credito)
* [Configure a emissão automática de notas fiscais](https://docs.asaas.com/docs/emitir-notas-fiscais-automaticamente-para-assinaturas)
* [Entenda o fluxo de bloqueio por divergência de Split](https://docs.asaas.com/docs/fluxo-de-bloqueio-de-assinatura-por-diverg%C3%AAncia-de-split)
* [Compare Pix Automático e Assinaturas](https://docs.asaas.com/docs/diferen%C3%A7a-entre-pix-autom%C3%A1tico-e-assinaturas-1)
* [Consulte o FAQ de Assinaturas](https://docs.asaas.com/docs/faq-assinaturas)

[Documentação oficial](https://docs.asaas.com/docs/assinaturas-recorrência)
