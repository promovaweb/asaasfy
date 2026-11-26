#!/usr/bin/env bun
/**
 * Binary entry point.
 *
 * Dispatch rule:
 *
 * 1. `--version`/`-V` alone prints the version before any other module loads,
 *    so the answer does not pay for the registry, the catalog or the docs;
 * 2. no arguments and an interactive terminal → open the TUI;
 * 3. no arguments and no TTY → print help and exit with code 2, so pipes
 *    and agents do not hang waiting for an interface;
 * 4. with arguments → CLI (including `mcp`, which becomes a stdio server).
 *
 * The process always ends through `process.exit` with a code from
 * `app/exit-codes.ts`. The CLI import stays dynamic so the version path keeps
 * the shortcut.
 */
import { ExitCode } from "./app/exit-codes.ts";
import { versionJson, versionLine, versionRequest } from "./cli/version.ts";

const argv = process.argv.slice(2);

process.on("SIGINT", () => {
  process.exit(ExitCode.INTERRUPTED);
});

const shortcut = versionRequest(argv);
if (shortcut) {
  const text = shortcut.json ? versionJson() : versionLine();
  await Bun.write(Bun.stdout, `${text}\n`);
  process.exit(ExitCode.SUCCESS);
}

const { runCli } = await import("./cli/index.ts");

const noArguments = argv.length === 0;
const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);

const code = noArguments && interactive ? await runCli(["tui"]) : await runCli(noArguments ? ["--help"] : argv);

process.exit(noArguments && !interactive ? ExitCode.USAGE : code);
