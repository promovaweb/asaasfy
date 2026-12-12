/**
 * `skills install`: installs the agent skills of this project through the
 * official `npx skills` tool.
 *
 * The binary does not copy skill files itself. It runs
 * `npx -y skills add promovaweb/asaasfy -y -a <agent>...` (with `-g` for a
 * user-wide install) and passes the progress of `npx` to stderr, so stdout
 * keeps the text or `--json` result. `--dry-run` prints the command without
 * running it. The runner is injectable for tests.
 */
import { manifest } from "../../app/manifest.ts";
import { ExitCode } from "../../app/exit-codes.ts";
import { AppError } from "../../app/errors.ts";
import type { Command } from "../registry.ts";

/** Repository that hosts the skills, as accepted by `npx skills add`. */
export const SKILLS_SOURCE = "promovaweb/asaasfy";

/** Agents installed when `--agent` is not given. */
export const DEFAULT_AGENTS = ["claude-code", "codex", "antigravity-cli", "opencode"] as const;

/** Runs a process and resolves with its exit code; throws when it cannot start. */
export type SkillsRunner = (argv: string[]) => Promise<number>;

/** Builds the `npx skills add` argv for the given agents and scope. */
export function skillsInstallArgv(agents: readonly string[], global: boolean): string[] {
  const argv = ["npx", "-y", "skills", "add", SKILLS_SOURCE, "-y"];
  if (global) argv.push("-g");
  for (const agent of agents) argv.push("-a", agent);
  return argv;
}

/** Splits `--agent a,b` into a clean list, falling back to the defaults. */
export function parseAgents(value: string | boolean | undefined): string[] {
  if (typeof value !== "string" || !value.trim()) return [...DEFAULT_AGENTS];
  const agents = value.split(",").map((a) => a.trim()).filter(Boolean);
  for (const agent of agents) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(agent)) throw new AppError(ExitCode.USAGE, `Invalid agent id: ${agent}`);
  }
  return agents;
}

/** Default runner: inherits stdin, sends the child's stdout and stderr to our stderr. */
export const spawnRunner: SkillsRunner = async (argv) => {
  const proc = Bun.spawn(argv, { stdin: "inherit", stdout: 2, stderr: 2 });
  return proc.exited;
};

/** Factory with an injectable runner, so tests never call the network. */
export function createSkillsCommand(runner: SkillsRunner = spawnRunner): Command {
  const install: Command = {
    name: "install",
    description: "Install the asaasfy and asaasfy-sync agent skills with npx skills.",
    longDescription:
      "Runs `npx -y skills add promovaweb/asaasfy` for the chosen agents. Requires Node.js (npx) on the PATH. Without --global, the skills go to the current project; with --global, to the user folder of each agent.",
    options: [
      {
        name: "--agent",
        aliases: ["-a"],
        description: `Comma-separated agent ids accepted by npx skills. Default: ${DEFAULT_AGENTS.join(",")}.`,
        argument: { name: "agents" },
      },
      { name: "--global", aliases: ["-g"], description: "Install for the user (every project) instead of the current folder." },
      { name: "--dry-run", description: "Print the npx command without running it." },
    ],
    examples: [
      `${manifest.bin} skills install`,
      `${manifest.bin} skills install --global`,
      `${manifest.bin} skills install --agent claude-code,codex --dry-run`,
    ],
    exitCodes: [ExitCode.NOT_FOUND],
    run: async (ctx) => {
      const agents = parseAgents(ctx.options.agent);
      const global = ctx.options.global === true;
      const argv = skillsInstallArgv(agents, global);
      const command = argv.join(" ");
      const data = { source: SKILLS_SOURCE, agents, global, command, dryRun: ctx.options["dry-run"] === true };
      if (data.dryRun) return { data, text: command };
      let code: number;
      try {
        code = await runner(argv);
      } catch {
        throw new AppError(ExitCode.NOT_FOUND, "npx was not found. Install Node.js 18 or newer and run again, or run the command below by hand.", { command });
      }
      if (code !== 0) throw new AppError(ExitCode.GENERIC_ERROR, `npx skills exited with code ${code}.`, { command });
      return { data, text: `✓ Skills asaasfy and asaasfy-sync installed for ${agents.join(", ")}${global ? " (global)" : ""}.` };
    },
  };
  return {
    name: "skills",
    description: "Install the agent skills that teach AI agents to operate Asaas with this binary.",
    subcommands: [install],
  };
}
