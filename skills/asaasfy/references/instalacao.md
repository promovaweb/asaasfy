# Instalação

## Conferir o binário

Antes de qualquer operação, confira se o binário existe e responde:

```bash
command -v asaasfy && asaasfy --version
asaasfy doctor
```

`doctor` confere runtime, pasta de dados, settings, chave mestra e cofre, sem
mudar arquivos. Uma linha com `✗` encerra com exit code 3: leia o detalhe
antes de seguir.

## Instalar ou atualizar

Pelo npm, com Node.js 18.17 ou superior:

```bash
npm install -g @promovaweb/asaasfy          # instala
npm install -g @promovaweb/asaasfy@latest   # atualiza
npx -y @promovaweb/asaasfy --version        # roda sem instalar
```

O pacote npm baixa o binário da plataforma na GitHub Release da mesma
versão, confere o `SHA256SUMS` e guarda a cópia em `~/.asaasfy/bin/`. Sem
instalação global, troque `asaasfy` por `npx -y @promovaweb/asaasfy` em todos
os comandos desta skill.

Sem Node.js, baixe o binário da release:

```bash
curl -fsSL -o ~/.local/bin/asaasfy https://github.com/promovaweb/asaasfy/releases/latest/download/asaasfy-linux-x64
chmod +x ~/.local/bin/asaasfy
```

Os artefatos são `asaasfy-linux-x64`, `asaasfy-linux-arm64`,
`asaasfy-darwin-x64`, `asaasfy-darwin-arm64` e `asaasfy-windows-x64.exe`.

Instalar ou atualizar o binário muda a máquina da pessoa: peça o aceite
antes. O cofre e as preferências em `~/.asaasfy/` continuam como estão.

## Primeira conta

```bash
asaasfy                       # abre a TUI; cadastre a conta na tela Contas
asaasfy accounts add minha-conta   # ou pelo CLI, com a chave sem eco
asaasfy account info
```

A chave de API sai do painel do Asaas (Integrações > Chaves de API). Use uma
conta sandbox para testar: <https://sandbox.asaas.com>.

## MCP no cliente de agente

O servidor sobe com `asaasfy mcp` por stdio.

Claude Code:

```bash
claude mcp add asaasfy -- asaasfy mcp
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.asaasfy]
command = "asaasfy"
args = ["mcp"]
```

OpenCode, Cursor e Gemini CLI seguem o mesmo par `command` e `args`. Para
fixar uma conta no servidor, passe `ASAASFY_ACCOUNT` no ambiente do servidor;
o argumento `account` de cada tool continua valendo por cima.

## Esta skill

O próprio binário instala as skills pelo `npx skills`:

```bash
asaasfy skills install            # na pasta atual, nos quatro agentes
asaasfy skills install --global   # para o usuário, em todos os projetos
asaasfy skills install --agent claude-code,codex --dry-run
```

O comando equivalente, sem o binário:

```bash
npx skills add promovaweb/asaasfy -a claude-code -a codex -a antigravity-cli -a opencode
```

A instalação traz as skills `asaasfy` e `asaasfy-sync`.

## Arquivos locais

| Caminho | Conteúdo |
| --- | --- |
| `~/.asaasfy/credentials.json` | cofre cifrado com as contas |
| `~/.asaasfy/master.key` | chave mestra, quando `ASAASFY_MASTER_KEY` não está definida |
| `~/.asaasfy/settings.json` | `accounts.default`, `api.timeoutMs`, `api.userAgent`, preferências da TUI |

`ASAASFY_MASTER_KEY` aceita 64 caracteres hexadecimais
(`openssl rand -hex 32`). Guarde a chave mestra fora da máquina: sem ela o
cofre não abre.
