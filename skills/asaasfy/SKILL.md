---
name: asaasfy
description: Opera a API do Asaas pelo Asaasfy (CLI, TUI e servidor MCP) em uma ou várias contas nomeadas, sem expor a chave de API. Use quando a pessoa pedir para criar, consultar, atualizar, cancelar, estornar ou remover cobranças, boletos, cobranças Pix ou cartão, parcelamentos, assinaturas, links de pagamento, checkouts, clientes, notas fiscais, splits, antecipações, negativações, consultas Serasa, chargebacks, transferências, Pix (chaves, QR Code, Pix Automático, Pix Recorrente), pagamento de contas, recargas, extrato, saldo, webhooks, subcontas BaaS, documentos da conta ou ações de sandbox; para cadastrar, nomear, listar, testar, trocar ou remover contas e chaves do Asaas; para ver dados, saldo, taxas e status da conta; para descobrir qual endpoint, parâmetro ou regra da API usar; ou quando citar Asaas ou Asaasfy.
---

# Asaasfy

O Asaasfy cobre 100% da API do Asaas em três modos do mesmo binário:

- **CLI**: um command por operação (`asaasfy <grupo> <command>`), com saída
  em texto ou `--json`.
- **MCP**: uma tool por grupo (`asaas_<grupo>`), com o campo `operation`.
- **TUI**: `asaasfy` sem argumentos. Mostra a conta ativa e gerencia as
  credenciais.

O catálogo de operações vem da documentação oficial
(<https://docs.asaas.com>) pelo script de sincronização. Commands, tools e
as referências desta skill saem dele, e por isso os três dizem a mesma coisa.

## Binário

Antes da primeira operação da sessão, confira o binário com
`asaasfy --version`. Se o comando não existir, ofereça a instalação pelo npm
(`npm install -g @promovaweb/asaasfy`) e rode só com o aceite da pessoa; sem
instalação global, use `npx -y @promovaweb/asaasfy` no lugar de `asaasfy`.
Quando algo falhar antes de chegar ao Asaas, rode `asaasfy doctor`. Passo a
passo em `references/instalacao.md`.

## Contas nomeadas

O Asaasfy é multiconta. Cada chave de API fica cifrada no cofre
`~/.asaasfy/credentials.json` com um nome curto escolhido pela pessoa
(`promovaweb`, `cliente-x`, `sandbox`). O ambiente (produção ou sandbox)
sai do prefixo da chave.

Toda operação roda em uma conta. A conta é resolvida nesta ordem:

1. `--account <nome>` (ou `-a <nome>`) no CLI, `account` na tool MCP;
2. a variável `ASAASFY_ACCOUNT`;
3. a conta padrão (`asaasfy accounts use <nome>`);
4. a única conta cadastrada.

Quando a pessoa administra mais de uma conta, nomeie a conta em toda
chamada. Antes de alterar dados, confirme o nome e o ambiente com
`asaasfy accounts list` ou com a tool `accounts_list`. Detalhes em
`references/contas.md`.

## Leitura prévia

Abra a referência que corresponde à tarefa antes de agir. Citar uma
referência não substitui abri-la.

| Tarefa | Referência |
| --- | --- |
| conferir, instalar ou atualizar o binário (npm ou release), `doctor`, ligar o MCP no cliente, instalar esta skill | `references/instalacao.md` |
| cadastrar, nomear, listar, testar, trocar e remover contas; chave mascarada; produção e sandbox | `references/contas.md` |
| forma dos commands, argumentos, options, corpo, paginação, `--dry-run`, `--yes`, `--json`, família `api` | `references/cli.md` |
| tools MCP, argumentos, `confirm`, resources e forma das respostas | `references/mcp.md` |
| exit codes, erros do Asaas, chave recusada, limite de requisições | `references/erros.md` |
| fluxos prontos: cobrança, parcelamento, assinatura, Pix, split, webhook, subconta, conciliação | `references/receitas.md` |
| endpoints, parâmetros, corpo, respostas, regras e dicas de um grupo | `references/api/<grupo>.md` |
| conceitos, jornadas e boas práticas da documentação oficial | `references/guias/README.md` |

## Mapa dos grupos

Cada linha aponta para `references/api/<grupo>.md`, que lista todas as
operações do grupo com command, tool, método, path, texto oficial,
parâmetros, campos do corpo, respostas e guias relacionados.

| Grupo | Assunto | Operações |
| --- | --- | --- |
| `customers` | clientes (pagadores) | 7 |
| `payments` | cobranças: boleto, Pix, cartão, status, linha digitável, QR Code | 19 |
| `lean-payments` | cobranças com resposta resumida | 10 |
| `payment-documents` | documentos anexados a cobranças | 5 |
| `installments` | parcelamentos | 9 |
| `subscriptions` | assinaturas e suas notas fiscais | 14 |
| `payment-links` | links de pagamento e imagens | 11 |
| `checkouts` | checkout | 2 |
| `credit-card` | tokenização e pré-autorização de cartão | 3 |
| `anticipations` | antecipações | 8 |
| `refunds` | estornos | 5 |
| `chargebacks` | chargebacks e disputas | 3 |
| `splits` | splits pagos e recebidos | 4 |
| `escrow` | conta escrow (garantia) | 6 |
| `notifications` | notificações dos clientes | 2 |
| `credit-bureau-report` | consulta Serasa | 3 |
| `payment-dunnings` | negativações | 9 |
| `invoices` | notas fiscais de serviço | 6 |
| `fiscal-info` | informações fiscais e municípios | 10 |
| `pix` | chaves Pix e QR Code estático | 8 |
| `pix-transactions` | pagamento de QR Code e transações Pix | 5 |
| `pix-automatic` | Pix Automático: autorizações e instruções | 7 |
| `pix-recurring` | Pix Recorrente | 5 |
| `transfers` | transferências para banco, Pix por chave e conta Asaas | 5 |
| `bill` | pagamento de contas (boletos de terceiros) | 5 |
| `mobile-phone-recharges` | recargas de celular | 5 |
| `financial-transactions` | extrato | 1 |
| `finance` | saldo, estatísticas e valores de split | 3 |
| `my-account` | dados comerciais, taxas, status, wallet, personalização | 11 |
| `webhooks` | webhooks | 6 |
| `subaccounts` | subcontas BaaS e chaves de acesso | 9 |
| `account-documents` | envio de documentos de contas BaaS | 5 |
| `sandbox` | ações que simulam eventos no sandbox | 5 |
| `receivables` | registro de recebíveis | 1 |

Para achar uma operação sem saber o grupo, use `asaasfy api operations
--search "<texto>"` ou a tool `asaas_operations_search`. Para o contrato de
uma operação, `asaasfy api describe <id>` ou `asaas_operation_describe`.

## Regras de operação

0. **Plano antes de executar.** Toda operação que cria, altera, cancela ou
   remove algo, mesmo sem movimentar dinheiro (cliente, cobrança,
   parcelamento, nota fiscal, checkout, link de pagamento, webhook, subconta),
   vai primeiro como plano para aprovação: conta, ambiente, operação e cada
   campo já resolvido (valor, data, cliente, serviço). Só execute depois do
   aceite explícito da pessoa. Se ela mudar de rumo no meio do caminho,
   desfaça o que já foi feito e apresente um plano novo. Consultas e leituras
   rodam direto, sem plano.
1. **Sandbox antes de produção.** Teste fluxos novos numa conta sandbox. Os
   commands do grupo `sandbox` simulam pagamento, estorno e saldo e só
   funcionam lá.
2. **Dinheiro pede confirmação.** 59 operações movem dinheiro, revertem
   valores ou apagam dados: todo `DELETE`, transferências, pagamento de QR
   Code, pagamento de contas, recargas, antecipações, estornos, cobranças
   com cartão, negativações, consulta Serasa, ajustes de split, cancelamentos
   e criação de subconta, que cobra taxa. Sem `--yes`
   (CLI) ou `confirm: true` (MCP), o Asaasfy devolve o plano da requisição e
   não envia nada. Mostre o plano à pessoa, com conta, ambiente e valores,
   e só repita com a confirmação depois que ela aprovar.
3. **Nunca peça nem mostre a chave.** A pessoa cadastra a chave pela TUI ou
   por `asaasfy accounts add`. Nenhum command imprime a chave sem
   `--reveal`, e o MCP nunca a devolve.
4. **Prefira webhooks a consultas repetidas.** Para acompanhar status de
   cobranças e transferências, configure webhooks (`references/api/webhooks.md`)
   em vez de consultar em laço.
5. **Duplicidade é permitida pela API.** O Asaas aceita clientes e
   cobranças repetidos. Consulte antes de criar quando a unicidade
   importar e, depois de timeout, confira se o registro foi criado antes de
   repetir.
6. **Valores e datas no formato da API.** Valores em reais com ponto
   decimal (`129.90`), datas `AAAA-MM-DD`. Confira enums (`billingType`,
   `status`, `cycle`) na referência do grupo.
7. **`--dry-run` para conferir.** Qualquer operação aceita `--dry-run`, que
   mostra método, URL, query e corpo sem enviar e sem a chave.

## Atualizar o catálogo

Quando a documentação do Asaas mudar, ou quando uma operação citada pela
pessoa não aparecer no catálogo, use a skill `asaasfy-sync`. Enquanto isso,
`asaasfy api request <METHOD> <path>` chama um endpoint fora do catálogo,
com a mesma conta, os mesmos erros e a mesma regra de confirmação.
