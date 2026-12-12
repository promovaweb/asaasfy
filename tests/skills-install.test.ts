/** Verifies `skills install`: argv, agent parsing, dry run and runner failures. */
import { expect, test } from "bun:test";
import { createSkillsCommand, DEFAULT_AGENTS, parseAgents, skillsInstallArgv } from "../src/cli/commands/skills.ts";
import { ExitCode } from "../src/app/exit-codes.ts";
import type { Command, Context } from "../src/cli/registry.ts";

function ctx(options: Context["options"]): Context {
  return { args: [], options, json: false, path: ["skills", "install"], stdout: () => {}, stderr: () => {}, interactive: false };
}

function install(runner: (argv: string[]) => Promise<number>): Command {
  return createSkillsCommand(runner).subcommands!.find((c) => c.name === "install")!;
}

test("argv uses npx skills add with the agents and the global flag", () => {
  expect(skillsInstallArgv(["claude-code"], false)).toEqual(["npx", "-y", "skills", "add", "promovaweb/asaasfy", "-y", "-a", "claude-code"]);
  expect(skillsInstallArgv(["codex", "opencode"], true)).toEqual(["npx", "-y", "skills", "add", "promovaweb/asaasfy", "-y", "-g", "-a", "codex", "-a", "opencode"]);
});

test("agents default to the four supported harnesses and reject odd ids", () => {
  expect(parseAgents(undefined)).toEqual([...DEFAULT_AGENTS]);
  expect(parseAgents(" codex , claude-code ")).toEqual(["codex", "claude-code"]);
  expect(() => parseAgents("codex;rm")).toThrow();
});

test("dry run prints the command without calling the runner", async () => {
  let called = false;
  const result = await install(async () => { called = true; return 0; }).run!(ctx({ "dry-run": true, agent: "codex" }));
  expect(called).toBe(false);
  expect(result.text).toBe("npx -y skills add promovaweb/asaasfy -y -a codex");
});

test("runs the runner and reports success, failure and missing npx", async () => {
  let seen: string[] = [];
  const ok = await install(async (argv) => { seen = argv; return 0; }).run!(ctx({ global: true }));
  expect(seen).toContain("-g");
  expect(String(ok.text)).toContain("installed");
  await expect(install(async () => 1).run!(ctx({}))).rejects.toMatchObject({ code: ExitCode.GENERIC_ERROR });
  await expect(install(async () => { throw new Error("ENOENT"); }).run!(ctx({}))).rejects.toMatchObject({ code: ExitCode.NOT_FOUND });
});
