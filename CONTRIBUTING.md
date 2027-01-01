# Contribuindo com o Asaasfy

<!-- colaboracao:inicio -->
## Abrir uma issue com o seu agente

Este repositório aceita colaborações apenas por issue. Nunca faça fork nem abra pull request. Se a pessoa estiver relatando uma falha de segurança, não abra issue pública: oriente o relato privado conforme o [SECURITY.md](SECURITY.md).

Siga estes passos ao ajudar alguém a colaborar em `promovaweb/asaasfy`:

1. Converse em linguagem simples e pergunte só o que faltar para entender o relato.
2. Procure issues abertas ou fechadas parecidas em `promovaweb/asaasfy`. Se já existir uma issue sobre o mesmo assunto, sugira comentar nela em vez de abrir outra.
3. Classifique o relato em um dos três tipos: **erro**, **ideia** ou **melhoria**.
4. Reúna as informações úteis disponíveis: versão usada, sistema operacional, passos para repetir, resultado esperado, resultado obtido e, quando você souber como corrigir, uma sugestão de ajuste com o arquivo e o trecho envolvido.
5. Remova do texto qualquer chave, senha, token, e-mail, telefone, caminho pessoal da máquina e informação de cliente antes de mostrar ou enviar.
6. Siga os campos do modelo de issue correspondente em `.github/ISSUE_TEMPLATE/` (`erro.yml`, `ideia.yml` ou `melhoria.yml`).
7. Mostre o título e o texto completos para a pessoa revisar e só abra a issue depois que ela responder "pode" ou confirmar de forma clara.
8. Se você tiver acesso ao GitHub CLI autenticado, crie a issue com `gh issue create --repo promovaweb/asaasfy`. Se não tiver acesso, gere um link `https://github.com/promovaweb/asaasfy/issues/new` já preenchido com `template`, `title` e `body`, mantendo a URL curta para não estourar o limite do navegador (cerca de 2.000 caracteres; se passar, resuma o `body` no link e entregue o texto completo para colar).
9. Devolva o link da issue criada para a pessoa acompanhar.
<!-- colaboracao:fim -->

Este guia é para quem desenvolve, revisa ou mantém o Asaasfy. Para instalar e
usar a ferramenta, leia o [README.md](README.md).

O Asaasfy é um binário Bun em TypeScript, criado a partir do
[Termfy Starter Kit](https://github.com/promovaweb/termfy-starter-kit), o
template do framework [Termfy](https://github.com/promovaweb/termfy). O mesmo
executável abre a TUI, roda como CLI e sobe um servidor MCP por stdio. O
catálogo de 217 operações dos 34 grupos da API do Asaas sai da documentação
oficial e é embutido no build. Não há banco: o estado vive no cofre e no
`settings.json` em `~/.asaasfy/`.

## Antes de começar

Mudanças de comportamento começam por uma conversa. Use o
[Discord](https://promovaweb.com/discord) para dúvidas de uso e de direção.
Abra uma [issue](https://github.com/promovaweb/asaasfy/issues) por mudança,
com o problema, a versão (`asaasfy --version`), o sistema operacional e o
passo a passo para reproduzir.

Mudanças grandes sem issue discutida antes podem exigir alinhamento prévio de
escopo. Mesmo correções pequenas de texto e de documentação entram por issue.

## Ambiente

Requisitos:

- Bun 1.4.4 ou superior. O binário roda sobre Bun, não sobre Node.js.
- Git e acesso de escrita ao repositório `promovaweb/asaasfy` para publicar.

```bash
gh repo clone promovaweb/asaasfy
cd asaasfy
bun install
bun run dev -- --help                       # roda o CLI pelo TypeScript
bun run dev                                 # abre a TUI
bun run dev -- mcp --list                   # tools, resources e prompts do MCP
```

Para experimentar sem tocar no cofre real, aponte a pasta de dados para um
diretório temporário e defina uma chave mestra descartável:

```bash
export ASAASFY_HOME="$(mktemp -d)"
export ASAASFY_MASTER_KEY="$(openssl rand -hex 32)"
bun run dev -- accounts list
```

O cofre e as preferências ficam em `~/.asaasfy/` (`credentials.json`,
`settings.json` e `master.key`). `ASAASFY_HOME` troca essa pasta e
`ASAASFY_MASTER_KEY` dispensa o arquivo da chave.

### Os testes não usam a API real

A suíte sobe uma API falsa com `Bun.serve` e aponta produção e sandbox para
ela com `ASAASFY_API_BASE`. Cada teste usa um `ASAASFY_HOME` temporário,
removido ao final, e uma chave mestra de 64 caracteres hexadecimais. Nenhuma
chave do Asaas entra nos testes, nos fixtures ou no repositório. Um teste que
precise de rede não pertence à suíte.

## Organização do código

```text
src/
  main.ts               entrada: TUI sem argumentos, CLI com argumentos e o subcommand mcp
  app/                  erros, tabela de exit codes e identidade do binário
  asaas/                domínio: contas no cofre, catálogo, cliente HTTP e execução das operações
  cli/                  registry, parser, help, saída e um arquivo por command em cli/commands/
  config/               settings.json, cofre cifrado, chave mestra e caminhos
  mcp/                  servidor, resources, prompts e tools (uma por grupo do catálogo)
  tui/                  tema, componentes, overlays e telas em tui/screens/
  skill/                documentação embutida lida por --skill
scripts/
  sync-asaas.ts         orquestra a sincronização com docs.asaas.com
  sync/                 fetch, parser do llms.txt, merge da OpenAPI, nomes, catálogo e referências
spec/                   catálogo, OpenAPI e relatório gerados pelo sync
skills/asaasfy/         skill de operação e as referências por grupo e por guia
skills/asaasfy-sync/    skill que conduz a sincronização até a release
specs/                  uma spec por evolução do binário
docs/                   documentação embutida, impressa por asaasfy --skill, e opencli.json
template/               stubs de command, screen, tool e de banco (inativos neste projeto)
tests/                  bun test, com API falsa local
brand/                  logo, paleta, tokens e fontes da marca
.github/workflows/      ci.yml (validação) e release.yml (binários e GitHub Release)
dist/                   binários compilados por bun run build (gerado, fora do Git)
```

As partes que fazem o Asaasfy ser Asaasfy:

| Caminho | Responsabilidade |
| --- | --- |
| `src/asaas/accounts.ts` | guardar contas como `account.<nome>`, validar o nome, resolver a conta e mascarar a chave |
| `src/asaas/client.ts` | base URL por ambiente, header `access_token`, timeout, erros por status, paginação e multipart |
| `src/asaas/execute.ts` | montar path, query e corpo a partir dos argumentos, aplicar `--dry-run` e a confirmação |
| `src/asaas/catalog.ts` | ler o catálogo embutido, buscar operações e descrever o contrato |
| `src/cli/commands/asaas-generated.ts` | registrar um command por operação a partir do catálogo |
| `src/cli/commands/accounts.ts` | subcommands `accounts *` |
| `src/cli/commands/api.ts` | família `api`: `operations`, `describe`, `call` e `request` |
| `src/mcp/tools/asaas.ts` | gerar as tools `asaas_<grupo>`, a busca, o describe e o `asaas_request` |
| `src/tui/screens/` | telas Home, Conta, Contas, Cobranças, Clientes e Explorador |
| `scripts/sync-asaas.ts` | sincronizar catálogo, OpenAPI, referências e guias com a documentação do Asaas |

As camadas e o fluxo de dados estão em [docs/architecture.md](docs/architecture.md).
O resto vem do Termfy e segue a estrutura do starter kit: cofre, settings,
`about`, `doctor`, `completion`, resources e prompts do MCP, tema da TUI.

## Fluxo de trabalho

1. Abra ou escolha uma issue que descreva o comportamento esperado.
2. Leia o [CLISPEC.md](CLISPEC.md) e a spec aberta em `specs/` que cobre o
   pedido. Se nenhuma cobrir, escreva a spec com a skill `termfy-spec` antes
   de implementar.
3. Crie um branch curto a partir da `main`.
4. Faça a mudança em `src/` e acrescente o teste correspondente em `tests/`.
5. Se a mudança alterar a superfície do CLI, do MCP ou da TUI, atualize
   `docs/`. Quando o registry de commands mudar, rode `bun run opencli` e
   revise o diff de `docs/opencli.json`.
6. Rode `bun run validate`.
7. Registre o resumo da mudança e a validação executada na issue relacionada.

### Specs

O [CLISPEC.md](CLISPEC.md) é a visão macro do binário: identidade, propósito,
públicos, fora de escopo, superfície entregue e o índice das specs. Cada
evolução tem uma spec em `specs/NNNN-slug.md`, com `Goal`, `Behavior`,
`Design`, `Surface`, `Tasks` e `Tests`.

Ao concluir uma entrega, marque os itens da checklist, atualize a superfície e
o índice do `CLISPEC.md` e mude o status da spec para `done`. Spec aberta é o
contrato que a implementação segue: não invente comportamento fora dela sem
registrar a mudança primeiro.

### Skills

As skills do framework Termfy ficam em `.agents/skills/`, com origem
registrada em `skills-lock.json`. Não edite `termfy-*` à mão: a atualização
chega por `bun run skills:update` ou pela manutenção conduzida por
`termfy-init`. As skills `skills/asaasfy/` e `skills/asaasfy-sync/` são deste
repositório e são versionadas aqui. A `asaasfy` ensina o agente a operar o
Asaas; a `asaasfy-sync` conduz a sincronização com a documentação.

## Sincronização com a documentação do Asaas

O catálogo não é escrito à mão. `bun run sync:asaas` lê os índices
`llms.txt` da referência e dos guias em português, baixa cada página `.md`,
separa o texto da página do bloco OpenAPI e grava:

| Arquivo | Conteúdo | Editável à mão |
| --- | --- | --- |
| `spec/asaas-openapi.json` | OpenAPI 3 única, com paths e schemas de todas as páginas | não |
| `spec/catalog.json` | uma entrada por operação, com método, path, parâmetros, corpo, respostas, texto e guias | não |
| `spec/names.json` | grupo, command e `confirm` de cada `operationId`, mais `aliases` (nomes antigos de rotas fundidas), `confirmExceptions` (exceções revisadas à regra de confirmação) e `acceptedWarnings` (avisos de merge já revisados) | sim, é a exceção |
| `spec/sync-report.json` e `spec/CHANGES.md` | o que entrou, saiu e mudou na última sincronização | não |
| `skills/asaasfy/references/api/<grupo>.md` | referência completa de cada grupo | não |
| `skills/asaasfy/references/guias/<slug>.md` | guias oficiais em português | não |
| `docs/asaas-commands.md` | tabela dos commands gerados | não |

Os arquivos escritos à mão são `skills/asaasfy/SKILL.md` e as referências
`contas.md`, `cli.md`, `mcp.md`, `erros.md`, `receitas.md` e `instalacao.md`.
Atualize-os quando a mudança de API pedir.

Fluxo:

```bash
bun run sync:asaas:check                # compara sem gravar; sai com 1 se houver diferença
bun run sync:asaas -- --refresh         # baixa tudo de novo e grava
bun run sync:asaas -- --check --refresh # confere com conteúdo novo, sem cache
```

O cache fica em `.cache/asaas-docs/`, fora do Git. `--refresh` ignora o cache.
Depois de gravar, leia `spec/CHANGES.md` e ajuste:

- **operação nova:** confira o nome calculado em `names.json` e se ela exige
  confirmação;
- **operação removida:** registre a quebra no `CHANGELOG.md` e procure o
  command em `skills/asaasfy/references/receitas.md` e nos testes;
- **operação alterada:** leia o diff do catálogo; campo obrigatório novo ou
  enum alterado vai para o changelog;
- **grupo novo:** acrescente a linha no mapa da skill `asaasfy` e o cartão na
  TUI quando fizer sentido;
- **guia novo ou alterado:** veja se muda uma regra citada na skill ou em
  `receitas.md`.

O campo `confirm` marca as operações que movem dinheiro, revertem valores ou
apagam dados. Ele vale `true` em todo `DELETE` e nas operações de
transferência, Pix enviado, pagamento de contas, recarga, antecipação,
estorno, cobrança com cartão, negativação e consulta paga. A lista fica em
`names.json` e pode ser revisada à mão.

A skill `asaasfy-sync` descreve o mesmo fluxo para um agente, incluindo a
conferência nos três modos e a publicação da versão.

## Regras do código

- Código, nomes de arquivos, commands, options, mensagens do binário, chaves
  de configuração e campos do `--json` em inglês. Documentação para pessoas,
  comentários de cabeçalho e JSDoc em português do Brasil, com os termos
  técnicos em inglês.
- Toda option, argument, tool e chave nasce documentada: `description` no
  registry, linha em `docs/` e, quando for conceito novo, um parágrafo em
  prosa. O `--skill` imprime `docs/` inteiro mais a referência gerada do
  registry. `bun run docs:check` reprova o que faltar.
- Exit codes vêm de `src/app/exit-codes.ts`. Zero é sucesso. Não invente
  número em command: acrescente a família na tabela.
- Segredos nunca passam por argumento, log, erro, `--json` sem `--reveal`,
  tool do MCP ou frame da TUI. A chave da conta entra por prompt sem eco ou
  por stdin e é lida com `getCredential()`. `accounts add` verifica a chave
  antes de gravar.
- Stdout recebe dados. Stderr recebe progresso e avisos. No modo `mcp`, o
  stdout é do JSON-RPC.
- Um arquivo por command, por tela e por grupo de tools. Os registros centrais
  ficam em `src/cli/commands.ts`, `src/cli/registry.ts`,
  `src/tui/screens/index.ts` e `src/mcp/server.ts`.
- Cores da TUI só em `src/tui/theme.ts`, a partir dos slots ANSI e das cores
  padrão do terminal. Toda tela navega com `Tab` e `Shift+Tab`, mantém foco
  visível e apresenta cada atalho com `shortcutBadge`.
- `spec/catalog.json`, `spec/asaas-openapi.json`, `spec/sync-report.json`,
  `spec/CHANGES.md`, as referências geradas, `docs/asaas-commands.md`,
  `docs/opencli.json` e `dist/` são gerados. Não edite à mão: rode o script ou
  o command que produz cada um.
- Bun roda, testa e compila. Node e npm não entram no binário. O `npx skills`
  é a única exceção, por ser a ferramenta oficial de distribuição de skills.
- Documente o código novo ou alterado com cabeçalho explicando o propósito do
  arquivo e JSDoc nas funções exportadas.

## Validar

O comando completo é:

```bash
bun run validate
```

Ele executa, nesta ordem:

1. `bun run typecheck`: `bunx tsc --noEmit`.
2. `bun test`: suíte completa, sem rede.
3. `bun run skills:check`: confere as skills do framework instaladas e o lock.
4. `bun run opencli:check`: confere `docs/opencli.json` contra o registry.
5. `bun run docs:check`: confere a documentação contra o código.
6. `bun run build`: compila o binário em `dist/asaasfy`.

Comandos auxiliares:

```bash
bun test tests/asaas                      # um diretório de testes
bun test tests/cli/asaas.test.ts          # um arquivo
bun run opencli                           # regera docs/opencli.json
bun run docs:check                        # só a conferência de documentação
bun run build:all                         # binários para as cinco plataformas
bun run sync:asaas:check                  # confere o catálogo sem gravar
```

A CI em `.github/workflows/ci.yml` roda `bun install --frozen-lockfile` e
`bun run validate` a cada push na `main`.

## Documentação

| Onde | O que fica |
| --- | --- |
| `README.md` | instalação, contas, uso, TUI, agentes e exit codes |
| `docs/` | documentação embutida, impressa por `asaasfy --skill` |
| `docs/architecture.md` | camadas, fluxo de dados e testes |
| `docs/cli.md`, `docs/mcp.md`, `docs/configuration.md`, `docs/exit-codes.md`, `docs/tui.md` | referência de cada modo |
| `docs/asaas-commands.md` | tabela de todos os commands gerados |
| `skills/asaasfy/` | instruções e referências lidas pelo agente que opera o Asaas |
| `skills/asaasfy-sync/` | instruções para sincronizar o catálogo |
| `CLISPEC.md` e `specs/` | visão do binário e contrato de cada evolução |
| `CHANGELOG.md` | histórico de versões, em Keep a Changelog |
| `brand/README.md` | logo, paleta e regras de uso da marca |

Quando um command, option, tool, resource, prompt, chave ou exit code mudar,
atualize `docs/` e rode `bun run docs:check`. Quando o registry mudar, rode
`bun run opencli` e revise o diff. Quando o catálogo mudar, a documentação
gerada muda pelo próprio sync.

## Commits

Os commits seguem Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`,
`build:`, `release:`). Os prefixos orientam a seção da próxima versão no
`CHANGELOG.md`.

Cada entrega registrada na issue deve trazer:

- descrição do problema e do comportamento novo;
- a issue relacionada;
- os comandos de validação executados;
- trecho de saída ou captura de tela quando a mudança for visível no
  terminal.

Não inclua a chave de API, o conteúdo de `~/.asaasfy/` nem resposta real da
API com dado pessoal na issue. Use a API falsa dos testes ou uma conta
sandbox descartável.

## Releases

A versão vem do `package.json` e o histórico fica no `CHANGELOG.md`, no
formato Keep a Changelog. A tag `vX.Y.Z` dispara o workflow `release.yml`,
que valida o projeto, compila os binários das cinco plataformas, gera o
`SHA256SUMS` e publica a GitHub Release com as notas extraídas do changelog. A
versão da tag precisa ser igual à do `package.json` e à do `npm/package.json`.

O `package.json` da raiz é privado: o que vai para o npm é a pasta `npm/`,
o invólucro `@promovaweb/asaasfy`, que baixa o binário da GitHub Release.
Por isso o `npm publish` só acontece depois que a release tem os cinco
binários e o `SHA256SUMS`, com a conta `contatopromovaweb`. O passo a passo
completo está em [RELEASING.md](RELEASING.md). Uma tag publicada nunca é movida; correção posterior recebe
versão nova. O passo a passo está em [docs/release.md](docs/release.md).
