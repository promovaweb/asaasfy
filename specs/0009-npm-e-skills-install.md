# 0009 — Pacote npm, `skills install` e guia de exemplos

Status: done
Depends on: [0007](0007-skills.md)

## Goal

Instalar o Asaasfy e as skills sem acesso autenticado ao GitHub: o binário
sai no npm como `@promovaweb/asaasfy`, instala as próprias skills pelo
`npx skills`, e o README e a skill ensinam a conferir, instalar e usar o
binário.

## Surface changes

- Pacote npm `@promovaweb/asaasfy` (pasta `npm/`): invólucro que baixa o
  binário da GitHub Release da mesma versão, confere o `SHA256SUMS` e guarda
  em `~/.asaasfy/bin/v<versão>/`. Variáveis `ASAASFY_BINARY_PATH`,
  `ASAASFY_BINARY_DIR` e `ASAASFY_RELEASE_BASE_URL`.
- Command `skills install [--agent <ids>] [--global] [--dry-run]`.
- `docs/exemplos.md`, guia de exemplos fora do binário.
- Skill `asaasfy`: seção Binário e `references/instalacao.md` com npm,
  `doctor` e `skills install`.

## Behavior

- `skills install` roda `npx -y skills add promovaweb/asaasfy -y [-g] -a
  <agente>...`. Sem `--agent`, entram `claude-code`, `codex`,
  `antigravity-cli` e `opencode`. Ids fora de `[a-z0-9-]` encerram com 2.
- O progresso do `npx` vai para stderr; stdout recebe o resultado em texto
  ou o envelope `--json` com `{ source, agents, global, command, dryRun }`.
- Sem `npx` no `PATH`, exit code 6 com o comando para rodar à mão. Falha do
  `npx skills` encerra com 1.
- `--dry-run` imprime o comando sem rodar.

## Design

- `src/cli/commands/skills.ts`, fábrica `createSkillsCommand(runner)` com
  runner injetável; registro em `src/cli/commands.ts`.
- O binário não copia arquivos de skill: a distribuição é do `npx skills`,
  exceção já registrada nas regras do projeto.

## Tasks

- [x] invólucro npm, teste e geração do README do npm
- [x] command `skills install` com teste
- [x] `docs/cli.md`, `docs/exemplos.md`, README e skill
- [x] workflow de release confere a versão do `npm/package.json`

## Tests

`tests/npm-wrapper.test.ts` (download, checksum, cache, exit code) e
`tests/skills-install.test.ts` (argv, agentes, dry run, falhas).
