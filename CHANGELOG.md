# Changelog

Formato baseado em Keep a Changelog. Versões seguem SemVer.

## [0.1.0] - 2026-11-26

Primeira versão do Asaasfy, com a API do Asaas no CLI, na TUI e no MCP.

### Adicionado

- Catálogo de 221 operações em 34 grupos, sincronizado da documentação
  oficial do Asaas por `bun run sync:asaas`. O script lê os índices `llms.txt`
  da referência e dos guias em português, baixa as páginas, extrai os blocos
  OpenAPI e grava `spec/catalog.json`, `spec/asaas-openapi.json`,
  `spec/names.json`, o relatório de mudanças e a tabela de commands.
- `bun run sync:asaas -- --check` compara sem gravar e sai com 1 quando há
  diferença. `--refresh` ignora o cache de `.cache/asaas-docs/`.
- `spec/names.json` guarda o grupo, o command e a confirmação de cada
  `operationId`. O script preserva os nomes existentes e só calcula os das
  operações novas.
- Contas nomeadas no cofre cifrado AES-256-GCM, uma entrada `account.<nome>`
  por conta, com chave, ambiente, rótulo e data de cadastro.
- `accounts add`, `list`, `show`, `use`, `rename`, `remove` e `test`, com
  chave lida sem eco ou por stdin, inferência de ambiente pelo prefixo,
  verificação em `GET /v3/myAccount/commercialInfo` e chave mascarada na
  listagem.
- Resolução da conta por `--account` ou `-a`, `ASAASFY_ACCOUNT`, conta padrão
  e única conta cadastrada. Sem conta escolhida e com mais de uma, o command
  sai com exit code 2 e lista as contas.
- Um command por operação da API, gerado do catálogo, com parâmetros de path
  posicionais, options em kebab-case, objetos e listas em JSON, `--body` com
  arquivo ou stdin e upload multipart por `--<campo> @arquivo`.
- `--all` nas listagens, com paginação por `offset` até a última página.
- `--dry-run` em qualquer operação, com conta, ambiente, método, URL, query e
  corpo, sem enviar e sem a chave.
- Confirmação obrigatória nas 56 operações que movem dinheiro, revertem
  valores ou apagam dados. Sem `--yes`, o plano vai para stderr e o processo
  sai com o exit code 10.
- `account info` com dados comerciais, saldo, status de aprovação, wallet id e
  taxas da conta escolhida.
- Família `api` com `operations`, `describe`, `call` e `request`. `api
  describe` aceita o id do catálogo ou o par grupo e command; `api request`
  cobre um endpoint que ainda não está no catálogo.
- Cliente HTTP com base URL por ambiente, header `access_token`, timeout,
  `User-Agent`, erros por status (401, 403, 404, 400, 422, 429 com
  `Retry-After` e 5xx) e o corpo original do Asaas em `details`.
- Novas famílias de exit code: `CONFIRMATION_REQUIRED` (10),
  `AUTHENTICATION` (11), `VALIDATION` (12), `RATE_LIMIT` (13) e `SERVICE`
  (14).
- Servidor MCP com tools `accounts_list` e `account_info`, uma tool
  `asaas_<grupo>` para cada um dos 34 grupos, `asaas_operations_search` e
  `asaas_operation_describe`, `asaas_request` e as tools do starter kit.
- Operações marcadas exigem `confirm: true` no MCP e as tools de escrita
  levam `destructiveHint`. O MCP nunca devolve a chave.
- Resources `asaasfy://catalog`, `asaasfy://operation/{id}` e
  `asaasfy://guide/{slug}`, com os 214 guias em português embutidos no build.
- TUI com Home em cartões, tela da conta, tela de contas, cobranças,
  clientes e explorador do catálogo, além das telas herdadas do starter kit.
  O cabeçalho mostra a conta ativa e o ambiente, e `c` troca a conta em
  qualquer tela.
- Skills `asaasfy`, com as referências de cada grupo e os guias em português,
  e `asaasfy-sync`, para sincronizar o catálogo e publicar a versão.
  Instalação com `npx skills add promovaweb/asaasfy`.
- Marca do projeto com ícone, logo nas versões light e dark, paleta, tokens,
  tipografia e relatório de contraste.
- Documentação embutida em `docs/`, impressa por `asaasfy --skill`, e o
  `README.md` e o `CONTRIBUTING.md` no padrão dos projetos da Promovaweb.

[0.1.0]: https://github.com/promovaweb/asaasfy/releases/tag/v0.1.0
