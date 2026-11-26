# Cobrança da taxa por subconta configurada

# Entenda a cobrança da Conta Escrow

A mensalidade da Conta Escrow é cobrada por subconta enquanto a funcionalidade estiver habilitada.

O responsável pelo pagamento é definido por `isFeePayer` na configuração da Conta Escrow.

## Quem paga a mensalidade

| `isFeePayer`             | Responsável pela cobrança |
| ------------------------ | ------------------------- |
| `true`                   | A própria subconta        |
| `false` ou não informado | A conta principal         |

Subcontas sem a Conta Escrow habilitada não geram essa mensalidade.

Para consultar os valores atuais da funcionalidade, acesse a [página de taxas](https://asaas.com/config/index?tab=fees) com um usuário autorizado a visualizar as tarifas da conta.

## Ciclo de cobrança

A primeira mensalidade é cobrada **no dia seguinte à habilitação** da Conta Escrow para a subconta.

Depois disso, a cobrança ocorre mensalmente enquanto a funcionalidade permanecer habilitada.

Exemplo:

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 18,"rankSpacing": 24,"diagramPadding": 4,"padding": 7}}}%%
flowchart TD
    A["10/07<br/>Habilitar a Conta Escrow"] --> B["11/07<br/>Cobrar primeira mensalidade"]
    B --> C["11/08<br/>Cobrar próxima mensalidade"]
    C --> D["11/09<br/>Cobrar mensalidade seguinte"]
    D --> E["Continuar o ciclo mensal"]

    classDef inicio fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px
    classDef validacao fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2px
    classDef sucesso fill:#DCFCE7,stroke:#16A34A,color:#14532D,stroke-width:3px

    class A inicio
    class B,C,D validacao
    class E sucesso

    linkStyle default stroke:#94A3B8,stroke-width:2px
```

> ### Atenção
>
> - Se o produto for desabilitado após a cobrança da taxa da Conta Escrow, ao reativá-lo, a próxima cobrança ocorrerá no próximo ciclo, um mês após a última taxa cobrada.
>
> - Caso já tenha se passado mais de um mês desde a última cobrança, a nova mensalidade será cobrada no dia seguinte à reativação.

## Como tratar a cobrança na integração

Registre o valor de `isFeePayer` definido para cada subconta para conciliar a mensalidade na conta correta.

Ao alterar essa configuração ou reativar a Conta Escrow, considere o ciclo da última cobrança para determinar quando uma nova mensalidade poderá ocorrer.

A configuração de `isFeePayer` é feita junto das demais propriedades da Conta Escrow.

[Consulte como configurar a Conta Escrow para as subcontas](https://docs.asaas.com/docs/habilitando-a-conta-escrow-para-as-subcontas).

## Próximos passos

* [Configure a Conta Escrow para as subcontas](https://docs.asaas.com/docs/habilitando-a-conta-escrow-para-as-subcontas)
* [Entenda como os valores ficam sob garantia](https://docs.asaas.com/docs/bloqueio-dos-valores)
* [Entenda como liberar valores em garantia](https://docs.asaas.com/docs/desbloqueio-dos-valores)
* [Desabilite a Conta Escrow](https://docs.asaas.com/docs/desabilitando-a-conta-escrow)

[Documentação oficial](https://docs.asaas.com/docs/cobrança-da-taxa-por-subconta-configurada)
