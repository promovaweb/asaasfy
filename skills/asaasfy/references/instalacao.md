# Instalação

O repositório `promovaweb/asaasfy` é privado. A instalação exige acesso a ele
pelo GitHub.

## Binário

Pela GitHub Release, com o `gh` autenticado:

```bash
gh release download --repo promovaweb/asaasfy --pattern 'asaasfy-linux-x64' -O ~/.local/bin/asaasfy
chmod +x ~/.local/bin/asaasfy
asaasfy --version
```

Os artefatos são `asaasfy-linux-x64`, `asaasfy-linux-arm64`,
`asaasfy-darwin-x64`, `asaasfy-darwin-arm64` e `asaasfy-windows-x64.exe`.

Pelo código-fonte, com Bun 1.4.4 ou superior:

```bash
gh repo clone promovaweb/asaasfy && cd asaasfy
bun install && bun run build      # gera dist/asaasfy
```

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
