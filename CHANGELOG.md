# Changelog

Formato baseado em Keep a Changelog. Versões seguem SemVer.

## [Unreleased]

## [0.4.2] - 2027-01-01

<!-- resumo -->
- Colaboração simplificada por issue no Asaasfy, com texto pronto para o seu agente de IA abrir erros, ideias ou melhorias.
<!-- /resumo -->

### Alterado

- Adicionada a seção `## Colabore` no `README.md`, o guia para abrir issues com agente no `CONTRIBUTING.md` e os modelos de issue `erro.yml`, `ideia.yml` e `melhoria.yml`, removendo pedidos de pull request.

## [0.4.1] - 2026-12-31

### Alterado

- O README ganha a seção "Apoio", com as empresas que apoiam a Promovaweb:
  StayCloud e Orkesio.

## [0.4.0] - 2026-12-11

### Adicionado

- Command `skills install`: o binário instala as skills `asaasfy` e `asaasfy-sync` pelo `npx skills`, nos quatro agentes por padrão, com `--agent`, `--global` e `--dry-run`.
- Guia de exemplos em `docs/exemplos.md`: instalação, contas, cobrança Pix, parcelamento, assinatura, transferência, conciliação, scripts com `jq`, sandbox e pedidos para agentes.
- A skill `asaasfy` confere o binário antes da primeira operação, oferece a instalação pelo npm e usa `asaasfy doctor` no diagnóstico.

### Alterado

- README com a seção “Skill para agentes de IA” e links para o guia de exemplos.
- `references/instalacao.md` da skill passa a instalar pelo npm ou pela release pública.

## [0.3.0] - 2026-12-11

### Adicionado

- Pacote npm `@promovaweb/asaasfy`: `npm install -g @promovaweb/asaasfy` ou `npx @promovaweb/asaasfy`. O invólucro baixa o binário da GitHub Release da mesma versão, confere o `SHA256SUMS` e guarda a cópia em `~/.asaasfy/bin/`.
- `RELEASING.md` com o passo a passo da tag, da release e da publicação no npm.
- Licença AGPL 3.0 (`LICENSE`), igual à dos demais projetos públicos da Promovaweb.

### Alterado

- O workflow de release confere a versão do `npm/package.json` e publica só os binários nomeados das cinco plataformas.
- O README instala pelo npm ou pelo binário da release, sem exigir acesso autenticado ao GitHub.

## [0.2.1] - 2026-12-05

### Adicionado

- Compatibilidade das skills com Claude Code, Codex e Antigravity CLI, com links locais e instalação explícita nos quatro agentes.

## [0.2.0] - 2026-11-26

Acabamento depois do primeiro uso com conta real e de uma auditoria
independente com 27 achados.

### Segurança

- O transporte desliga o diagnóstico HTTP do Bun e recusa enviar a chave
  com `BUN_CONFIG_VERBOSE_FETCH` ativo.
- Plano, dry-run, erros e respostas MCP ocultam número, CCV e token de
  cartão e outros segredos por caminho; taxas públicas de cartão continuam
  visíveis.
- `ASAASFY_API_BASE` só aceita HTTPS ou HTTP em loopback.
- Cofre e settings gravam com trava entre processos e substituição
  atômica; cadastros simultâneos não perdem contas.

### Corrigido

- `invoices cancel`, `checkouts cancel`, `payment-dunnings cancel` e
  `subaccounts create` (que cobra taxa) pedem confirmação. O sync aplica a
  regra de confirmação às operações novas e falha se uma rota de dinheiro
  ficar sem ela.
- Resposta 200 com JSON inválido deixa de contar como sucesso ou como conta
  verificada.
- `--all` para em página repetida e respeita `api.maxPages` (padrão 100).
- Prefixo da chave contraditório com `--environment` é recusado.
- `credentials status` informa cofre ilegível em vez de vazio.
- A tela Account contava o id do status como aprovação (2/4 no lugar de 3/4).

### Alterado

- Catálogo com uma operação por rota: 217 operações, com os quatro nomes
  antigos de páginas duplicadas mantidos como aliases.
- Nove listagens ganharam `--all`, `--offset` e `--limit`, entre elas
  `transfers list`.
- Saída em texto legível: listas em tabela com colunas por grupo, objetos em
  seções, valores em `R$ 129,90` e datas em `26/11/2026`; `account info`
  com identidade formatada, status com medidor e taxas em tabela.
- `account info` mostra as seções que vieram quando uma delas falha.
- Validação de obrigatórios, tipos e enums antes do envio, com exit 12 e a
  lista de problemas.
- Busca MCP resumida e paginada (20 por padrão) e descrições das tools com
  método, path, resumo e confirmação de cada operação.
- TUI: tela Account em blocos, Home com últimas cobranças e extrato, nomes
  de cliente nas cobranças, detalhe por Enter em terminais estreitos, ícones
  com reserva ASCII e valores em R$.

### Adicionado

- `--save-as <nome>` em `subaccounts create` (e `saveAs` no MCP) grava a
  chave da subconta criada no cofre sem mostrá-la.
- Help global com `-a, --account` e exemplos do Asaasfy; exemplo mínimo e
  sugestão de command parecido no help dos commands gerados.
- Completion com nomes de conta e ids de operação.
- `skills:check` confere também as skills `asaasfy` e `asaasfy-sync`.
- Sync com nova tentativa em falha de rede e relatório parcial.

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
