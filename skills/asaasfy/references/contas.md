# Contas nomeadas

Cada conta do Asaas administrada pelo Asaasfy é uma entrada `account.<nome>`
no cofre cifrado (AES-256-GCM) `~/.asaasfy/credentials.json`. A chave mestra
vem de `ASAASFY_MASTER_KEY` ou de `~/.asaasfy/master.key`.

## Nome da conta

O nome é o apelido que pessoas e agentes usam para escolher a conta. Ele é
local, não vem do Asaas e pode ser qualquer coisa que siga
`[a-z0-9][a-z0-9_-]{0,47}`: letras minúsculas, dígitos, hífen e sublinhado,
começando por letra ou dígito.

Bons nomes dizem de quem é a conta e, quando há as duas, o ambiente:
`promovaweb`, `promovaweb-sandbox`, `cliente-acme`, `subconta-loja-1`.

## Ambiente

| Prefixo da chave | Ambiente | Base da API |
| --- | --- | --- |
| `$aact_prod_` | `production` | `https://api.asaas.com` |
| `$aact_hmlg_` | `sandbox` | `https://api-sandbox.asaas.com` |

Chave sem prefixo conhecido exige `--environment production|sandbox`. Uma
chave de sandbox não funciona em produção, e o contrário também não; o guia
`guias/api-key-de-sandbox-usada-em-produção.md` descreve o sintoma.

## Commands

| Command | O que faz |
| --- | --- |
| `asaasfy accounts add <nome>` | pede a chave sem eco (ou lê de stdin com `--stdin`), infere o ambiente, confere na API e salva; `--label`, `--environment`, `--default`, `--no-verify`, `--force` |
| `asaasfy accounts list` | nome, ambiente, rótulo, chave mascarada e qual é a padrão |
| `asaasfy accounts show <nome>` | uma conta; `--reveal` mostra a chave inteira |
| `asaasfy accounts use <nome>` | define a conta padrão |
| `asaasfy accounts rename <de> <para>` | troca o apelido local |
| `asaasfy accounts test [nome]` | confere a chave sem alterar nada |
| `asaasfy accounts remove <nome> --yes` | apaga a conta do cofre |
| `asaasfy account info` | dados comerciais, saldo, status de aprovação, wallet id e taxas da conta resolvida |

A primeira conta cadastrada vira a padrão. Remover a conta padrão limpa a
escolha; com mais de uma conta restante, passe a nomear a conta ou defina
outra padrão.

`accounts add` confere a chave com `GET /v3/myAccount/commercialInfo`. Chave
recusada sai com o exit code de autenticação e nada é gravado.

### Cadastro em scripts e CI

```bash
printf '%s' "$ASAAS_API_KEY" | asaasfy accounts add loja --stdin --label "Loja virtual"
```

Nunca passe a chave como argumento: ela ficaria no histórico do shell e na
lista de processos.

## Resolução da conta

1. `--account <nome>` ou `-a <nome>`;
2. `ASAASFY_ACCOUNT`;
3. setting `accounts.default`;
4. a única conta cadastrada.

Sem nenhuma delas e com mais de uma conta, o command sai com exit code de uso
e lista as contas. No MCP, o argumento `account` de cada tool tem o papel do
`--account`.

## Chave mascarada

A listagem mostra o prefixo e os quatro últimos caracteres:
`$aact_prod_…a1b2`. Só `--reveal` no CLI e a tecla `v` na tela de contas da
TUI mostram a chave inteira.

## Subcontas BaaS

A criação de subconta devolve a chave de API da subconta uma única vez. Use
`--save-as` para o Asaasfy gravar essa chave direto no cofre, com o nome
escolhido e o ambiente da conta que criou:

```bash
asaasfy -a matriz subaccounts create --body @subconta.json --save-as subconta-loja-1 --yes
```

As chaves de acesso de subcontas também são geridas por
`subaccounts access-tokens-*`; veja `api/subaccounts.md`.

## TUI

A tela **Contas** lista as contas e cadastra (`a`), define a padrão (`u`),
testa (`t`), renomeia (`r`), revela (`v`) e remove (`d`). A tecla `c` troca a
conta ativa em qualquer tela, e o cabeçalho mostra o nome e o ambiente,
com sandbox destacado.
