# Conta Escrow

Use a Conta Escrow quando sua plataforma precisar controlar quando valores recebidos por subcontas serão disponibilizados no saldo.

Os valores podem permanecer temporariamente sob garantia e ser liberados automaticamente após o período configurado ou manualmente pela plataforma.

## Como funciona

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["Configurar a Conta Escrow"] --> B["Receber cobrança ou parcelamento"]
    B --> C["Manter o valor sob garantia"]
    C --> D["Encerrar a garantia"]
    D --> E["Disponibilizar o valor no saldo"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D validacao
    class E sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

A configuração é feita por subconta. O período de retenção, o responsável pela mensalidade e a forma de liberação dos valores dependem da estratégia da sua plataforma.

## Próximos passos

| Se você precisa...                                                   | Consulte                                                                                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Entender quando utilizar a Conta Escrow e suas principais regras     | [Introdução - Conta Escrow](https://docs.asaas.com/docs/introducao-conta-escrow)                                          |
| Habilitar e configurar a Conta Escrow para as subcontas              | [Configurando a Conta Escrow para as subcontas](https://docs.asaas.com/docs/habilitando-a-conta-escrow-para-as-subcontas) |
| Entender quem paga a mensalidade e como funciona o ciclo de cobrança | [Cobrança da taxa por subconta configurada](https://docs.asaas.com/docs/cobran%C3%A7a-da-taxa-por-subconta-configurada)   |
| Entender como os recebimentos ficam retidos e consultar uma garantia | [Valores sob garantia da Conta Escrow](https://docs.asaas.com/docs/bloqueio-dos-valores)                                  |
| Liberar valores automaticamente ou encerrar uma garantia manualmente | [Liberação dos valores em garantia](https://docs.asaas.com/docs/desbloqueio-dos-valores)                                  |
| Interromper a retenção de novos recebimentos de uma subconta         | [Desabilitando a Conta Escrow](https://docs.asaas.com/docs/desabilitando-a-conta-escrow)                                  |

[Documentação oficial](https://docs.asaas.com/docs/conta-escrow-1)
