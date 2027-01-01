<p align="center">
  <a href="https://promovaweb.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="brand/logo/logo-dark.svg">
      <img alt="Asaasfy" src="brand/logo/logo-light.svg" width="240">
    </picture>
  </a>
</p>

<h1 align="center">Asaasfy</h1>

<p align="center">
  Toda a API do Asaas no terminal e para o seu agente, com contas nomeadas e a
  chave guardada cifrada.
</p>

<p align="center">Um projeto da <a href="https://promovaweb.com">Promovaweb</a></p>

<p align="center">
  <img alt="API do Asaas" src="https://img.shields.io/badge/API-Asaas-blue">
</p>

<p align="center">
  <a href="https://promovaweb.com/docs/">Documentação</a> ·
  <a href="https://docs.asaas.com">API do Asaas</a> ·
  <a href="https://promovaweb.com/harness/">Harness</a> ·
  <a href="https://promovaweb.com/ferramentas/">Ferramentas</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

## O que é

O Asaasfy cobre as 217 operações dos 34 grupos da API do Asaas em um único
binário, com o catálogo gerado da documentação oficial. Ele serve a quem
integra o Asaas e não quer montar requisição à mão, alternar entre painel,
documentação e Postman, nem espalhar chaves de API em arquivos `.env`.

Cada conta do Asaas vira uma entrada do cofre cifrado com um nome curto
escolhido por você (`loja`, `cliente-acme`, `subconta-1`). O mesmo binário
abre três modos:

| Modo | Como abrir | Para quê |
| --- | --- | --- |
| TUI | `asaasfy` | ver a conta ativa, o saldo, as cobranças e os clientes; gerenciar credenciais; explorar e executar qualquer operação |
| CLI | `asaasfy <grupo> <command>` | scripts, cron e consultas rápidas, com saída em texto ou `--json` |
| MCP | `asaasfy mcp` | agentes executam a API na conta escolhida, sem ver a chave |

O Asaas é a fonte dos dados: não há banco local nem histórico financeiro. O
que fica na máquina é a configuração, o cofre das contas e o catálogo de
operações embutido no binário.

## Instalação

Pelo npm, com Node.js 18.17 ou superior:

```bash
npm install -g @promovaweb/asaasfy
asaasfy --version
```

Para rodar sem instalar, use `npx @promovaweb/asaasfy`. O pacote npm é um
invólucro: no primeiro uso, ele baixa o binário da plataforma na GitHub
Release da mesma versão, confere o `SHA256SUMS` e guarda o arquivo em
`~/.asaasfy/bin/`. As execuções seguintes usam essa cópia.

Pela GitHub Release, sem Node.js:

```bash
curl -fsSL -o ~/.local/bin/asaasfy https://github.com/promovaweb/asaasfy/releases/latest/download/asaasfy-linux-x64
chmod +x ~/.local/bin/asaasfy
asaasfy --version
```

Os artefatos são `asaasfy-linux-x64`, `asaasfy-linux-arm64`,
`asaasfy-darwin-x64`, `asaasfy-darwin-arm64` e `asaasfy-windows-x64.exe`.
Troque o nome do arquivo pelo alvo da sua máquina.

Pelo código-fonte, com [Bun](https://github.com/oven-sh/bun) 1.4.4 ou
superior:

```bash
git clone https://github.com/promovaweb/asaasfy.git
cd asaasfy
bun install
bun run build      # gera dist/asaasfy
```

O binário compilado não exige Bun na máquina de quem usa. Para atualizar pelo
npm, rode `npm install -g @promovaweb/asaasfy@latest`; pelo binário, baixe o
artefato da release nova e substitua o que está no `PATH`. O
cofre e as preferências em `~/.asaasfy/` continuam como estão.

## Primeiros passos

1. Gere uma chave de API no painel do Asaas, em **Integrações > Chaves de
   API**. Para testar sem dinheiro real, use uma conta sandbox em
   <https://sandbox.asaas.com>.
2. Cadastre a conta:

   ```bash
   asaasfy accounts add loja-sandbox
   ```

   A chave é pedida sem eco, o ambiente sai do prefixo e o Asaasfy confere a
   chave em `GET /v3/myAccount/commercialInfo` antes de gravar.
3. Confira a conta e os dados comerciais:

   ```bash
   asaasfy accounts list
   asaasfy -a loja-sandbox account info
   ```

O [guia de exemplos](https://github.com/promovaweb/asaasfy/blob/main/docs/exemplos.md) reúne os comandos mais usados, de
cobrança Pix à conciliação, com scripts em `jq` e pedidos para agentes.

`asaasfy` sem argumentos abre a TUI. Sem conta cadastrada, a Home destaca o
cartão Contas e a faixa de próximo passo pede o cadastro.

<!-- apoio:inicio -->
<!-- markdownlint-capture -->
<!-- markdownlint-disable MD013 MD033 -->

## Apoio

Este projeto é aberto e gratuito. Obrigado às empresas que apoiam o trabalho da Promovaweb e ajudam a manter este repositório.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="https://cart.staycloud.com/aff?aff=343&amp;to=vps-cloud&amp;utm_source=afiliado&amp;utm_campaign=promovaweb&amp;utm_medium=readme&amp;utm_content=asaasfy" rel="sponsored noopener"><img src="https://media.promovaweb.com/apoiadores/staycloud.png" alt="StayCloud: feche o notebook, seus agentes continuam no servidor. VPS em São Paulo, com acesso root e NVMe."></a><br><br>
      <a href="https://cart.staycloud.com/aff?aff=343&amp;to=vps-cloud&amp;utm_source=afiliado&amp;utm_campaign=promovaweb&amp;utm_medium=readme&amp;utm_content=asaasfy" rel="sponsored noopener"><strong>StayCloud</strong></a><br>
      VPS no Brasil para aplicações e agentes de código.<br>
      <sub>Link de afiliado: a Promovaweb recebe comissão pelas contratações.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <a href="https://orkesio.com/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=promovaweb&amp;utm_content=asaasfy"><img src="https://media.promovaweb.com/apoiadores/orkesio.png" alt="Orkesio: uma chamada de API, mensagem entregue no WhatsApp. API de WhatsApp com suporte humano."></a><br><br>
      <a href="https://orkesio.com/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=promovaweb&amp;utm_content=asaasfy"><strong>Orkesio</strong></a><br>
      API para integrar o seu sistema ao WhatsApp.
    </td>
  </tr>
</table>

<!-- markdownlint-restore -->
<!-- apoio:fim -->

## Contas nomeadas

O Asaasfy é multiconta. Cada chave fica cifrada em
`~/.asaasfy/credentials.json` como `account.<nome>`, com o ambiente, o rótulo
e a data de cadastro. O nome é local, não vem do Asaas e segue
`[a-z0-9][a-z0-9_-]{0,47}`.

O ambiente é inferido do prefixo da chave: `$aact_prod_` para produção e
`$aact_hmlg_` para sandbox. Chave sem prefixo reconhecido pede
`--environment production` ou `--environment sandbox`.

```bash
asaasfy accounts add cliente-acme --label "Cliente Acme"
asaasfy accounts list
asaasfy accounts use cliente-acme
asaasfy accounts test cliente-acme
asaasfy accounts rename cliente-acme acme
asaasfy accounts remove acme --yes
```

A primeira conta cadastrada vira a padrão, e `accounts remove` da conta
padrão limpa essa escolha. Toda execução resolve a conta nesta ordem:

1. `--account <nome>` ou `-a <nome>`;
2. a variável `ASAASFY_ACCOUNT`;
3. a conta padrão (`accounts.use`);
4. a única conta cadastrada.

Com mais de uma conta e nenhuma delas indicada, o command sai com exit code
2 e lista as contas disponíveis. Em scripts e no CI, cadastre a chave por
stdin para não deixá-la no histórico do shell:

```bash
printf '%s' "$ASAAS_API_KEY" | asaasfy accounts add loja --stdin --label "Loja virtual"
```

`accounts list` mostra a chave mascarada (`$aact_hmlg_…a1b2`). Só
`accounts show <nome> --reveal` e a tecla `v` da TUI mostram a chave inteira.

## Uso

Um command por operação da API. O grupo vem do path (`/v3/customers` é
`customers`) e o command do método e da forma do path (`list`, `get`,
`create`, `update`, `delete`, `restore`, `<sub-recurso>-<verbo>`). Os
parâmetros de path são argumentos posicionais, na ordem do path. Campos de
query e de corpo viram options em kebab-case.

### Cliente e cobrança

```bash
asaasfy -a loja customers list --cpf-cnpj 24971563792 --json
asaasfy -a loja customers create --name "Maria Souza" --cpf-cnpj 24971563792 --email maria@example.com --json
asaasfy -a loja payments create --customer cus_000005219613 --billing-type PIX --value 129.90 --due-date 2026-12-10 --description "Pedido 1042" --json
```

A resposta traz o `id` do cliente e da cobrança (`cus_…`, `pay_…`). Guarde os
dois para as próximas chamadas. Para entregar a cobrança ao pagador:

```bash
asaasfy -a loja payments get pay_000000000001                 # invoiceUrl
asaasfy -a loja payments pix-qr-code-get pay_000000000001      # QR Code e copia e cola
asaasfy -a loja payments identification-field-get pay_000000000002   # linha digitável do boleto
```

### Pix

```bash
asaasfy -a loja pix address-keys-list --json
asaasfy -a loja pix static-qr-code-create --address-key chave@example.com --value 50.00 --json
asaasfy -a loja pix-transactions decode-qr-code --payload "00020126..." --json
asaasfy -a loja pix-transactions pay-qr-code --qr-code '{"payload":"00020126..."}' --value 100 --yes
```

`pay-qr-code` move dinheiro e pede `--yes`. Para conferir o QR Code antes de
pagar, use `decode-qr-code`.

### Listagem com paginação

```bash
asaasfy -a loja payments list --status RECEIVED --payment-date-ge 2026-11-01 --all --json
asaasfy -a loja financial-transactions list --start-date 2026-11-01 --finish-date 2026-11-30 --all --json
```

`--all` percorre as páginas por `offset` até a última e devolve
`{ object: "list", totalCount, data }`. Sem ele, a página vem no tamanho
pedido por `--limit` (até 100). Filtros com colchetes na API perdem os
colchetes na option: `paymentDate[ge]` vira `--payment-date-ge` e
`dateCreated[le]` vira `--date-created-le`.

### Dry-run

```bash
asaasfy -a loja transfers create --value 150.00 --pix-address-key maria@example.com --pix-address-key-type EMAIL --description "Reembolso" --dry-run
```

`--dry-run` mostra conta, ambiente, método, URL, query e corpo sem enviar
nada. A chave nunca aparece nesse plano.

### Confirmação

As 59 operações que movem dinheiro, revertem valores ou apagam dados exigem
`--yes`:

```bash
asaasfy -a loja transfers create --value 150.00 --pix-address-key maria@example.com --pix-address-key-type EMAIL --description "Reembolso"
# mostra o plano em stderr e sai com o código 10
asaasfy -a loja transfers create --value 150.00 --pix-address-key maria@example.com --pix-address-key-type EMAIL --description "Reembolso" --yes
```

A lista inclui todo `DELETE`, transferências, pagamento de QR Code Pix,
pagamento de contas, recargas, antecipações, estornos, cobranças com cartão,
negativações, consulta Serasa e ajustes de split. Mostre o plano à pessoa
antes de repetir o command com `--yes`.

### Descobrir uma operação

```bash
asaasfy api operations --search boleto
asaasfy api describe customers list
asaasfy api describe criar-nova-cobranca
asaasfy api call criar-nova-cobranca --body @cobranca.json --json
asaasfy api request GET /v3/myAccount/accountNumber
```

`api describe` aceita o id do catálogo (`criar-nova-cobranca`) ou o par grupo
e command (`customers list`). `api request` serve para um endpoint que ainda
não está no catálogo, com a mesma conta, os mesmos erros e a mesma regra de
confirmação. O help de cada command gerado mostra o texto da documentação,
as options e o link oficial.

## TUI

`asaasfy` sem argumentos abre a interface de terminal. O cabeçalho em faixa
mostra a conta ativa e o ambiente, com sandbox destacado. A tecla `c` troca
a conta em qualquer tela.

| Tela | Conteúdo |
| --- | --- |
| Home | grade de cartões numerados (Conta, Contas, Cobranças, Clientes, Pix, Explorador, Sincronização) com resumo vivo e faixa de próximo passo |
| Conta | dados comerciais, saldo, status de aprovação dos documentos, wallet id e taxas, com medidores e totais |
| Contas | tabela com nome, ambiente, rótulo, chave mascarada e conta padrão |
| Cobranças | cobranças da conta ativa, com filtro por status e totais |
| Clientes | clientes da conta ativa, com filtro |
| Explorador | catálogo agrupado com filtro, detalhe da operação e execução com plano, confirmação, progresso e resultado |

Na tela Contas, `a` cadastra uma conta com a chave digitada sem eco, `u`
define a padrão, `t` testa, `r` renomeia, `v` revela, `d` remove com
confirmação. A navegação usa `Tab` e `Shift+Tab`, com foco visível, e `Enter`
ativa o controle em foco. `?` mostra as teclas da tela, a paleta de comandos
abre com `Ctrl+K` ou `:` e `q` sai. O mouse chama as mesmas ações do teclado.

## Uso com agentes

O servidor sobe por stdio com `asaasfy mcp`. No Claude Code:

```bash
claude mcp add asaasfy -- asaasfy mcp
```

Para qualquer cliente que lê JSON:

```json
{ "mcpServers": { "asaasfy": { "command": "asaasfy", "args": ["mcp"] } } }
```

No Codex, em `~/.codex/config.toml`:

```toml
[mcp_servers.asaasfy]
command = "asaasfy"
args = ["mcp"]
```

| Tool | Função |
| --- | --- |
| `accounts_list` | contas com nome, ambiente, rótulo, conta padrão e chave mascarada |
| `account_info` | dados comerciais, saldo, status de aprovação, wallet id e taxas |
| `asaas_<grupo>` | uma tool por grupo do catálogo (34), com `operation`, `account`, `path`, `query`, `body`, `all`, `dryRun` e `confirm` |
| `asaas_operations_search` | busca no catálogo por texto, grupo ou método |
| `asaas_operation_describe` | contrato completo de uma operação |
| `asaas_request` | requisição livre, com `confirm` nos métodos que alteram dados |

Toda tool do Asaas aceita `account`, com a mesma resolução do CLI. O MCP
nunca devolve a chave. Operações que movem dinheiro ou apagam dados exigem
`confirm: true` e devolvem o plano sem ele. Resources: `asaasfy://catalog`,
`asaasfy://operation/{id}` e `asaasfy://guide/{slug}`, além das do starter
kit.

## Skill para agentes de IA

A skill `asaasfy` ensina o agente a lidar com o binário e com a API: conferir
se o `asaasfy` está instalado, instalar ou atualizar pelo npm com o seu
aceite, diagnosticar com `asaasfy doctor`, escolher a conta pelo nome, mostrar
o plano antes de mover dinheiro e achar o endpoint certo nas referências de
cada grupo da API. A `asaasfy-sync` mantém o catálogo igual à documentação do
Asaas.

O próprio binário instala as duas pelo `npx skills`:

```bash
asaasfy skills install            # na pasta atual: Claude Code, Codex, Antigravity e OpenCode
asaasfy skills install --global   # para o seu usuário, em todos os projetos
asaasfy skills install --agent claude-code,codex
```

Sem o binário instalado, o comando equivalente é:

```bash
npx skills add promovaweb/asaasfy -a claude-code -a codex -a antigravity-cli -a opencode
```

Para o agente executar as operações, ligue também o servidor MCP (seção
anterior) ou deixe o `asaasfy` no `PATH` para ele usar o CLI. Depois, peça em
linguagem natural:

- "Liste as cobranças vencidas da conta loja e me mostre o plano antes de
  negativar."
- "Crie uma cobrança Pix de R$ 129,90 para a Maria Souza na conta
  loja-sandbox e me mande o copia e cola."
- "Mostre o saldo e o extrato de novembro da conta loja."

Mais comandos e pedidos prontos estão no
[guia de exemplos](https://github.com/promovaweb/asaasfy/blob/main/docs/exemplos.md).

## Saída para scripts

Com `--json`, a saída segue um envelope estável. Em sucesso, `data` traz o
corpo original do Asaas:

```json
{
  "ok": true,
  "command": "asaasfy accounts list",
  "data": [
    {
      "name": "loja-sandbox",
      "environment": "sandbox",
      "label": "Loja virtual",
      "default": true,
      "maskedKey": "$aact_hmlg_…a1b2",
      "addedAt": "2026-11-26T03:00:45.690Z"
    }
  ]
}
```

Em erro, `error` traz o código, o nome da família, a mensagem e os detalhes:

```json
{
  "ok": false,
  "command": "asaasfy account info",
  "error": {
    "code": 2,
    "name": "USAGE",
    "message": "Select an available account with --account. Accounts: loja",
    "details": { "accounts": ["loja"] }
  }
}
```

O exit code do processo é sempre o mesmo de `error.code`:

| Code | Nome | Quando |
| --- | --- | --- |
| 0 | `SUCCESS` | operação concluída |
| 1 | `GENERIC_ERROR` | falha inesperada sem classificação |
| 2 | `USAGE` | arguments, options ou subcommand inválidos; também sem argumentos fora de um TTY |
| 3 | `CONFIG` | settings.json ausente, inválido ou key desconhecida |
| 4 | `CREDENTIALS` | cofre ilegível, chave mestra ausente ou credencial não encontrada |
| 5 | `NETWORK_OR_API` | falha de rede ou resposta de API fora do esperado |
| 6 | `NOT_FOUND` | recurso solicitado não existe |
| 7 | `PERMISSION` | permissão negada no sistema de arquivos |
| 8 | `NO_TTY` | a TUI exige um terminal interativo |
| 9 | `MCP` | o servidor MCP falhou ao iniciar ou perdeu o transporte |
| 10 | `CONFIRMATION_REQUIRED` | a operação precisa de `--yes` na CLI ou `confirm: true` no MCP |
| 11 | `AUTHENTICATION` | a API recusou a autenticação ou o acesso (401/403) |
| 12 | `VALIDATION` | a API rejeitou os dados (400/422) |
| 13 | `RATE_LIMIT` | limite da API (429), com `retryAfter` quando disponível |
| 14 | `SERVICE` | falha do serviço (5xx) |
| 130 | `INTERRUPTED` | entrada cancelada ou processo interrompido com Ctrl+C |

## Arquivos e segurança

Tudo que o Asaasfy persiste fica em `~/.asaasfy/`:

| Arquivo | Conteúdo | Permissão |
| --- | --- | --- |
| `settings.json` | preferências em texto claro | 0600 |
| `credentials.json` | contas e segredos em envelope AES-256-GCM | 0600 |
| `master.key` | chave mestra em hexadecimal, criada na primeira gravação | 0600 |

A pasta é criada com 0700. A chave mestra vem de `ASAASFY_MASTER_KEY` (64
caracteres hexadecimais, `openssl rand -hex 32`) ou do arquivo `master.key`.
Quando a variável existe, o arquivo é ignorado. Sem a chave mestra, o cofre
não abre.

A cifra protege o arquivo contra leitura casual, cópia em backup e varredura
do disco por outras ferramentas. Um processo que roda com o mesmo usuário do
sistema consegue ler `master.key` e decifrar o conteúdo. Para um nível acima,
injete a chave por `ASAASFY_MASTER_KEY` a partir de um gerenciador de
segredos e não grave `master.key` em disco.

`asaasfy doctor` confere runtime, terminal, pasta, permissões, settings,
origem da chave e leitura do cofre sem criar arquivos nem mostrar valores.
`credentials rotate-key` recifra o cofre com uma chave nova.

| Variável | Efeito |
| --- | --- |
| `ASAASFY_HOME` | troca `~/.asaasfy/` por outra pasta |
| `ASAASFY_MASTER_KEY` | chave mestra em hexadecimal; dispensa `master.key` |
| `ASAASFY_ACCOUNT` | conta usada quando não há `--account` |
| `NO_COLOR` | desliga cores na saída de texto |

Preferências em `settings.json`: `accounts.default`, `api.timeoutMs`
(padrão 30000), `api.userAgent`, `tui.initialTab`, `tui.theme`,
`tui.icons`, `tui.motion`, `tui.mouse` e `output.format`. Use
`asaasfy config list`, `config get <key>` e `config set <key> <valor>`.

## Documentação

- [Documentação oficial do Asaas](https://docs.asaas.com), fonte do catálogo.
- `asaasfy --skill` imprime a documentação embutida em Markdown. Um tópico
  por vez: `asaasfy --skill cli`, `tui`, `mcp`, `config`, `exit-codes` ou
  `reference`.
- [docs/exemplos.md](https://github.com/promovaweb/asaasfy/blob/main/docs/exemplos.md): guia de exemplos, da instalação à
  conciliação, com scripts e pedidos para agentes.
- [docs/asaas-commands.md](https://github.com/promovaweb/asaasfy/blob/main/docs/asaas-commands.md) lista todos os commands
  gerados por grupo.
- `asaasfy --help`, `<command> --help` e `asaasfy --opencli` descrevem a
  árvore de commands, com options e exit codes.
- As referências completas de cada grupo e os guias em português ficam em
  [skills/asaasfy/references/](https://github.com/promovaweb/asaasfy/blob/main/skills/asaasfy/references/).

## Feito com

| Projeto | Para quê |
| --- | --- |
| [Bun](https://github.com/oven-sh/bun) | runtime e compilação do binário |
| [Termfy](https://github.com/promovaweb/termfy) | framework de CLI, TUI e MCP da Promovaweb |
| [Termfy Starter Kit](https://github.com/promovaweb/termfy-starter-kit) | base do binário, com cofre, settings e servidor MCP |
| [OpenTUI](https://github.com/sst/opentui) | interface do terminal |
| [Model Context Protocol SDK](https://github.com/modelcontextprotocol/typescript-sdk) | servidor MCP |
| [Zod](https://github.com/colinhacks/zod) | schema das entradas das tools MCP |
| [API do Asaas](https://docs.asaas.com) | operações, guias e regras sincronizadas |

## Suporte

- **Bugs e pedidos:** abra uma
  [issue](https://github.com/promovaweb/asaasfy/issues) com a versão
  (`asaasfy --version`), o sistema operacional e o passo a passo para
  reproduzir. Remova a chave de API de qualquer trecho colado.
- **Novidades:** acompanhe o [CHANGELOG](https://github.com/promovaweb/asaasfy/blob/main/CHANGELOG.md) e as
  [releases](https://github.com/promovaweb/asaasfy/releases).

<!-- colaboracao:inicio -->
## Colabore

Não recebemos pull requests neste repositório. Se você encontrou um erro, teve uma ideia ou quer propor uma melhoria, copie a frase abaixo e cole no seu agente de IA para abrir uma issue:

```text
Leia https://raw.githubusercontent.com/promovaweb/asaasfy/main/CONTRIBUTING.md e abra para mim uma issue no repositório promovaweb/asaasfy. O que eu quero contar: <escreva aqui o erro, a ideia ou a melhoria, do seu jeito>
```

Prefere escrever direto pelo navegador? [Abra uma issue no GitHub](https://github.com/promovaweb/asaasfy/issues/new/choose).
<!-- colaboracao:fim -->

## Contribuir

O Asaasfy é código aberto sob a AGPL 3.0 e aceita colaborações por issue no
[repositório](https://github.com/promovaweb/asaasfy). O caminho curto é este:

1. Abra ou escolha uma
   [issue](https://github.com/promovaweb/asaasfy/issues) que descreva o
   problema ou o comportamento novo.
2. Faça um fork, clone e instale as dependências com
   [Bun](https://github.com/oven-sh/bun) 1.4.4 ou superior:

   ```bash
   git clone https://github.com/<seu-usuario>/asaasfy.git
   cd asaasfy
   bun install
   bun run dev        # roda o binário a partir do código
   ```

3. Trabalhe numa branch, com commits em Conventional Commits (`feat:`,
   `fix:`, `docs:`).
4. Antes de publicar ou registrar sua sugestão de ajuste, rode a validação completa:

   ```bash
   bun run validate
   ```

   Ela roda o typecheck, os testes, a conferência das skills, do OpenCLI e
   da documentação, e o build. Os testes usam uma API falsa: nunca cole a
   chave de API nem dados reais de clientes na issue.
5. Registre a descrição da mudança, a sugestão de ajuste e os comandos
   executados na issue relacionada.

O [CONTRIBUTING.md](https://github.com/promovaweb/asaasfy/blob/main/CONTRIBUTING.md) detalha a organização do código, a
sincronização do catálogo com a documentação do Asaas, as regras do código e
o processo de release.

## Licença

Distribuído sob a [GNU AGPL 3.0](https://github.com/promovaweb/asaasfy/blob/main/LICENSE).

## Promovaweb

O Asaasfy é mantido pela [Promovaweb](https://promovaweb.com), comunidade de
co-working digital onde profissionais aprendem a construir, automatizar e
gerir negócios de tecnologia e IA com aulas ao vivo, Co-works e revisão de
projetos reais.
