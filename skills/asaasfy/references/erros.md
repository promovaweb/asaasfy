# Erros

## Exit codes

| Código | Nome | Quando | O que fazer |
| --- | --- | --- | --- |
| 0 | `SUCCESS` | operação concluída | |
| 1 | `GENERIC_ERROR` | falha sem classificação | rodar de novo com `--json` e ler `error.details` |
| 2 | `USAGE` | argumento ou option inválida; conta não resolvida | ler a mensagem; com várias contas, passar `--account` |
| 3 | `CONFIG` | `settings.json` inválido | `asaasfy config list` |
| 4 | `CREDENTIALS` | cofre ilegível, chave mestra ausente ou inválida, conta inexistente | conferir `ASAASFY_MASTER_KEY` (64 hex) ou `~/.asaasfy/master.key`; `asaasfy accounts list` |
| 5 | `NETWORK_OR_API` | rede fora ou resposta inesperada | repetir; conferir conexão |
| 6 | `NOT_FOUND` | recurso não existe (404) | conferir o id e a conta: o recurso pode estar em outra conta ou ambiente |
| 7 | `PERMISSION` | sem permissão para ler ou gravar `~/.asaasfy/` | conferir dono e modo da pasta |
| 8 | `NO_TTY` | `asaasfy tui` fora de um terminal interativo | usar o CLI ou o MCP; `asaasfy` sem argumentos fora de TTY sai com 2 |
| 9 | `MCP` | o servidor MCP não subiu ou perdeu o stdio | conferir a configuração do cliente (`instalacao.md`) |
| 10 | `CONFIRMATION_REQUIRED` | operação marcada sem `--yes` ou `confirm` | mostrar o plano à pessoa e repetir com a confirmação aprovada |
| 11 | `AUTHENTICATION` | chave recusada (401/403) | `asaasfy accounts test <conta>`; ver ambiente da chave |
| 12 | `VALIDATION` | dados rejeitados (400/422) | ler as descrições do Asaas; conferir campos obrigatórios e enums em `api/<grupo>.md` |
| 13 | `RATE_LIMIT` | limite de requisições (429) | esperar `retryAfter` (em `details`) e reduzir a frequência |
| 14 | `SERVICE` | falha do Asaas (5xx) | repetir mais tarde; em operação de escrita, conferir se ela foi aplicada antes de repetir |
| 130 | `INTERRUPTED` | Ctrl+C ou entrada cancelada | |

## Erros do Asaas

A API responde erros como `{ "errors": [{ "code": "...", "description": "..." }] }`.
O Asaasfy junta as descrições na mensagem e guarda o corpo em
`error.details` no `--json` (e no `isError` do MCP). Leia a descrição: ela
costuma dizer o campo e a regra.

## Situações comuns

| Sintoma | Causa provável |
| --- | --- |
| `AUTHENTICATION` logo na primeira chamada | chave de sandbox em produção ou o contrário; veja `guias/api-key-de-sandbox-usada-em-produção.md` |
| chave com `$` cortada | o shell expandiu o `$`; use `--stdin` com aspas simples ou o prompt sem eco |
| `NOT_FOUND` num id que existe | a conta resolvida não é a dona do recurso |
| `VALIDATION` em cobrança parcelada | `installmentValue` e `totalValue` juntos; use só um |
| multa e juros sumiram da cobrança | `interest` e `fine` enviados vazios sobrescrevem a configuração da conta |
| timeout ao criar | o registro pode ter sido criado; liste antes de repetir, porque a API aceita duplicados |
| commands do grupo `sandbox` falham | a conta é de produção |

## Diagnóstico

```bash
asaasfy doctor
asaasfy accounts test <conta>
asaasfy -a <conta> <grupo> <command> ... --dry-run
```
