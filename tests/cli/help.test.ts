/** Help content and close-name suggestions for mistyped commands. */
import { expect, test } from "bun:test";
import { join } from "node:path";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { AppError } from "../../src/app/errors.ts";
import { ExitCode } from "../../src/app/exit-codes.ts";
import { HOME_VARIABLE } from "../../src/config/paths.ts";
import { root } from "../../src/cli/commands.ts";
import { findSubcommand } from "../../src/cli/registry.ts";
import { renderHelp } from "../../src/cli/help.ts";
import { parse } from "../../src/cli/parser.ts";
import { closest, editDistance } from "../../src/cli/suggest.ts";

const repo = join(import.meta.dir, "..", "..");

function help(path: string[]): string {
  let command = root;
  for (const name of path) command = findSubcommand(command, name)!;
  return renderHelp(root, path, command);
}

test("root help documents the account option and uses Asaasfy examples", () => {
  const text = help([]);
  expect(text).toContain("-a, --account <name>");
  expect(text.match(/-a, --account/g)?.length).toBe(1);
  expect(text).toContain("accounts add promovaweb");
  expect(text).toContain("account info");
  expect(text).toContain("payments list --all");
  expect(text).toContain("payments create");
  expect(text).toContain("--dry-run");
  expect(text).not.toContain("openai.api_key");
  expect(text).not.toContain("config set output.format json");
});

test("subcommand help keeps the account option among the global options", () => {
  const payments = help(["payments"]);
  expect(payments).toContain("Global options");
  expect(payments).toContain("-a, --account <name>");
});

test("generated commands show a minimal dry-run example built from required fields", () => {
  const text = help(["payments", "create"]);
  const example = text.split("\n").find((line) => line.includes("payments create --customer"));
  expect(example).toBeDefined();
  expect(example).toContain("--customer cus_000000000000");
  expect(example).toContain("--billing-type BOLETO");
  expect(example).toContain("--value 129.90");
  expect(example).toContain("--due-date 2026-12-01");
  expect(example?.trimEnd().endsWith("--dry-run")).toBe(true);
});

test("the suggestion metric finds transposed and missing letters", () => {
  expect(editDistance("lsit", "list")).toBe(2);
  expect(editDistance("list", "list")).toBe(0);
  expect(closest("lsit", ["list", "get", "update"])).toBe("list");
  expect(closest("payment", ["payments", "customers"])).toBe("payments");
  expect(closest("zzzz", ["payments", "customers"])).toBeUndefined();
});

test("a mistyped subcommand suggests the closest verb", () => {
  try {
    parse(root, ["customers", "lsit"]);
    throw new Error("should fail");
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    const failure = error as AppError;
    expect(failure.code).toBe(ExitCode.USAGE);
    expect(failure.message).toContain('Did you mean "list"?');
    expect(failure.details?.helpCommand).toBe("customers");
  }
});

test("a mistyped command suggests the closest group", () => {
  expect(() => parse(root, ["payment", "list"])).toThrow(/Did you mean "payments"\?/);
  expect(() => parse(root, ["zzzz"])).not.toThrow(/Did you mean/);
});

test("the CLI prints the suggestion and the group help hint", async () => {
  const dir = mkdtempSync(join(tmpdir(), "asaasfy-help-"));
  try {
    const child = Bun.spawn(["bun", "src/main.ts", "customers", "lsit"], {
      cwd: repo,
      env: { ...process.env, [HOME_VARIABLE]: dir, NO_COLOR: "1" },
      stdout: "pipe",
      stderr: "pipe",
    });
    const [stderr, code] = await Promise.all([new Response(child.stderr).text(), child.exited]);
    expect(code).toBe(2);
    expect(stderr).toContain('Did you mean "list"?');
    expect(stderr).toContain('Use "customers --help".');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
