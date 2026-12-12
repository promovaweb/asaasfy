# Asaasfy

`asaasfy`: CLI, TUI and MCP stdio server that covers 100% of the Asaas API, with named accounts kept in an encrypted vault.

## Purpose

Quem integra o Asaas alterna entre o painel, a documentação, o Postman e
chaves de API coladas em arquivos `.env`. Quem administra mais de uma conta
(a própria, a de clientes, subcontas BaaS, sandbox e produção) ainda precisa
lembrar qual chave pertence a qual conta. O Asaasfy guarda cada chave cifrada
com um nome curto, escolhido pela pessoa, e expõe todas as operações da API
do Asaas em três modos: TUI para ver a conta e gerenciar as credenciais, CLI
para scripts e consultas rápidas, MCP e a skill `asaasfy` para agentes. O
catálogo de operações sai da documentação oficial pelo script de
sincronização, então o binário acompanha a API sem escrever endpoint à mão.

## Audiences

| Público | Modo | Necessidade |
| --- | --- | --- |
| pessoa desenvolvedora ou financeira | TUI | cadastrar e nomear contas, ver saldo, dados comerciais e status da conta, explorar e testar operações |
| pessoa desenvolvedora | CLI texto | consultar e operar cobranças, clientes, Pix e demais recursos sem montar requisição à mão |
| CI, cron e automações | CLI `--json` | operar a API com a conta escolhida por `--account`, saída estável e exit codes |
| agentes (Claude Code, Codex, OpenCode) | MCP e a skill `asaasfy` | executar qualquer operação da API na conta nomeada, sem ver a chave |
| mantenedor | `bun run sync:asaas` e a skill `asaasfy-sync` | atualizar catálogo, commands, tools e referências quando a documentação muda |

## Out of scope

- Receber webhooks do Asaas: o binário configura webhooks pela API, mas não
  abre servidor HTTP para recebê-los.
- Tokenizar cartão fora da API do Asaas ou guardar dados de cartão.
- Painel financeiro com histórico local: o Asaas é a fonte, sem banco local.
- Conta implícita quando há mais de uma conta e nenhuma padrão: o comando
  pede `--account`.

## Accounts (multiconta)

- Cada conta é a credencial `account.<name>` no cofre AES-256-GCM. O valor é
  um JSON com `apiKey`, `environment` (`production` ou `sandbox`), `label`
  opcional e `addedAt`.
- `<name>` segue `[a-z0-9][a-z0-9_-]{0,47}` e é o apelido que pessoas e
  agentes usam (`promovaweb`, `cliente-x`, `sandbox`).
- O ambiente é inferido do prefixo da chave (`$aact_prod_` produção,
  `$aact_hmlg_` sandbox) e pode ser forçado por `--environment`.
- Base URL: produção `https://api.asaas.com`, sandbox
  `https://api-sandbox.asaas.com`. `ASAASFY_API_BASE` troca as duas nos
  testes.
- Resolução da conta, em ordem: option global `--account <name>` (alias
  `-a`), variável `ASAASFY_ACCOUNT`, setting `accounts.default`, a única conta
  cadastrada. Sem nenhuma delas, exit code de uso com a lista de contas.
- `accounts add` confere a chave com `GET /v3/myAccount/commercialInfo`
  antes de salvar; `--no-verify` pula a conferência.

## Surface

### Commands

| Command | Função |
| --- | --- |
| `accounts add <name>` | salva a chave (sem eco, ou por stdin), infere o ambiente e confere na API |
| `accounts list` | nome, ambiente, rótulo, chave mascarada e qual é a padrão |
| `accounts show <name> [--reveal]` | uma conta |
| `accounts use <name>` | define a conta padrão (`accounts.default`) |
| `accounts rename <from> <to>` | troca o apelido local |
| `accounts remove <name>` | apaga do cofre, com `--yes` |
| `accounts test [name]` | confere a chave sem alterar nada |
| `account info` | resumo da conta: dados comerciais, saldo, status de aprovação, wallet id, taxas |
| `<group> <operation> [args] [options]` | uma operação do catálogo; um command por operação da API (ex.: `customers create`, `payments list`, `pix-transactions create`) |
| `api operations [--group g] [--search q]` | lista o catálogo |
| `api describe <operation>` | parâmetros, corpo, respostas, regras e dicas de uma operação |
| `api call <operation>` | executa uma operação pelo id do catálogo |
| `api request <METHOD> <path>` | requisição livre para endpoint ainda fora do catálogo |
| `skills install [--agent <ids>] [--global]` | instala as skills `asaasfy` e `asaasfy-sync` pelo `npx skills` |
| `tui`, `about`, `config`, `credentials`, `mcp`, `skill`, `doctor`, `completion` | herdados do starter kit |

Regras dos commands gerados:

- Parâmetros de caminho viram argumentos posicionais na ordem do path
  (`payments get <id>`).
- Query e corpo viram options em kebab-case (`--due-date`, `--billing-type`).
  Objetos e listas aceitam JSON. `--body <json|@arquivo|->` envia o corpo
  inteiro e prevalece sobre as options do corpo.
- Listagens aceitam `--offset`, `--limit` e `--all` (pagina até o fim).
- Upload `multipart/form-data` aceita `--<campo> @arquivo`.
- Operações que movem dinheiro ou apagam dados (transferências, Pix
  enviado, pagamento de contas, recargas, antecipações, estornos, remoções)
  pedem `--yes`. Sem ele, mostram o plano (conta, ambiente, método, path,
  corpo) e saem com exit code de confirmação.
- `--dry-run` em qualquer operação imprime a requisição sem enviar.
- Saída texto resumida; `--json` devolve o envelope `{ ok, command, data }`
  com o corpo original do Asaas em `data`.

### Screens

| Screen | Função |
| --- | --- |
| `home` (inicial) | grade de cartões numerados (Conta, Contas, Cobranças, Clientes, Pix, Explorador, Sincronização) com resumo vivo e faixa de próximo passo |
| `account` | conta ativa: dados comerciais, saldo, status de aprovação dos documentos, wallet id, taxas; medidores e totais |
| `accounts` | credenciais: tabela nome, ambiente, rótulo, chave mascarada, padrão; `a` cadastra, `u` define padrão, `t` testa, `r` renomeia, `v` revela, `d` remove |
| `payments` | cobranças da conta ativa com filtro por status e totais |
| `customers` | clientes da conta ativa com filtro |
| `explorer` | catálogo agrupado com filtro; detalhe da operação; execução com plano, confirmação, progresso e resultado |
| `overview`, `settings`, `credentials`, `docs`, `about` | herdadas do starter kit |

A conta ativa aparece no cabeçalho em faixa (nome e ambiente, com sandbox
destacado) e troca com `c` em qualquer tela.

### MCP

| Tool | Função |
| --- | --- |
| `accounts_list` | contas com nome, ambiente, rótulo, padrão (sem chave) |
| `account_info` | resumo da conta escolhida |
| `asaas_<group>` | uma tool por grupo do catálogo; `operation` (enum das operações do grupo), `account`, `path`, `query`, `body`, `confirm` |
| `asaas_operations_search` | busca no catálogo por texto, grupo ou método |
| `asaas_operation_describe` | contrato completo de uma operação |
| `asaas_request` | requisição livre, com `confirm` para métodos que alteram dados |

Toda tool aceita `account`; sem ele vale a mesma resolução do CLI. Operações
que movem dinheiro ou apagam dados exigem `confirm: true` e levam
`destructiveHint`. Resources: `asaasfy://catalog`, `asaasfy://operation/{id}`,
`asaasfy://guide/{slug}`, além dos do starter kit.

### Settings

| Key | Função |
| --- | --- |
| `accounts.default` | conta usada quando nada mais indica a conta |
| `api.timeoutMs` | tempo limite das requisições (padrão 30000) |
| `api.userAgent` | `User-Agent` enviado (padrão `asaasfy/<versão>`) |
| `tui.initialTab` | passa a valer `home` |

### Credentials

`account.<name>` no cofre (`~/.asaasfy/credentials.json`), chave mestra em
`ASAASFY_MASTER_KEY` ou `~/.asaasfy/master.key`. Nenhum modo mostra a chave
sem `--reveal` ou o `v` da TUI; o MCP nunca devolve a chave.

### Storage

`~/.asaasfy/`: `settings.json`, `credentials.json` e `master.key`. Sem banco.

## Catálogo e sincronização

`bun run sync:asaas` lê `https://docs.asaas.com/llms.txt`, baixa cada página
`.md` da referência e dos guias em português, extrai os trechos OpenAPI e
grava:

| Arquivo | Conteúdo |
| --- | --- |
| `spec/asaas-openapi.json` | OpenAPI 3 único, com paths e schemas de todas as páginas |
| `spec/catalog.json` | uma entrada por operação: id, grupo, command, método, path, parâmetros, corpo, respostas, texto da página, guias relacionados, flags de confirmação |
| `spec/names.json` | nomes estáveis de grupo e command por `operationId`, aliases das rotas fundidas, exceções de confirmação e avisos aceitos; editável à mão e preservado entre sincronizações |
| `spec/sync-report.json` e `spec/CHANGES.md` | operações novas, removidas e alteradas na última sincronização |
| `skills/asaasfy/references/api/<group>.md` | referência completa do grupo, gerada do catálogo |
| `skills/asaasfy/references/guias/<slug>.md` | guias oficiais em português, convertidos para Markdown limpo |

`bun run sync:asaas -- --check` compara sem gravar e sai com 1 quando há
diferença. O binário embute `spec/catalog.json` no build; commands, tools
MCP e explorador da TUI saem dele.

## Skills

| Skill | Uso |
| --- | --- |
| `asaasfy` | operar o Asaas pelo CLI ou MCP: contas nomeadas, escolha da conta, regras de dinheiro, sandbox, paginação, erros e as referências de cada grupo e guia |
| `asaasfy-sync` | sincronizar com a documentação: rodar o sync, revisar o relatório, ajustar `names.json`, regenerar, testar e publicar a versão |

As skills ficam em `skills/` e são instaladas com
`npx skills add promovaweb/asaasfy -a claude-code -a codex -a antigravity-cli -a opencode`.

## Specs

| Spec | Status | Assunto |
| --- | --- | --- |
| [0001](specs/0001-catalogo-multiconta-tui-mcp.md) | done | guarda-chuva da 0.1.0 e contrato do catálogo |
| [0002](specs/0002-sincronizacao-documentacao.md) | done | sincronização com a documentação do Asaas |
| [0003](specs/0003-contas-e-cliente-http.md) | done | contas nomeadas e cliente HTTP |
| [0004](specs/0004-commands-gerados.md) | done | commands gerados do catálogo e família `api` |
| [0005](specs/0005-mcp.md) | done | servidor MCP |
| [0006](specs/0006-tui.md) | done | TUI: Home, conta, contas, listas e explorador |
| [0007](specs/0007-skills.md) | done | skills `asaasfy` e `asaasfy-sync` |
| [0008](specs/0008-acabamento-0-2-0.md) | done | acabamento da 0.2.0: segurança, saída legível, TUI com dados reais |
| [0009](specs/0009-npm-e-skills-install.md) | done | pacote npm, `skills install` e guia de exemplos |

## Notes

- A tela `accounts` revela a chave só pela tecla `v`, em diálogo; é a única
  exceção à regra de segredos (spec 0008).
- O Explorer confirma toda escrita, além das operações marcadas com
  `confirm` no catálogo.
- Temas da TUI: só os slots ANSI do terminal, sem `night` e `day`.

- Commands, options e chaves JSON em inglês; textos de ajuda, TUI e skills em
  português, como nos demais binários Termfy da Promovaweb.
- O nome do command vem do path (`/v3/customers` vira `customers`), não do
  `operationId` em português, para seguir a API.
