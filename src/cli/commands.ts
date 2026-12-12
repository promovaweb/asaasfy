/**
 * Root of the command registry.
 *
 * Imports each command from `commands/` and builds the tree. To add a new
 * command, import it and append it to `subcommands`. The order defines the
 * display order in `--help` and in the OpenCLI description.
 */
import { manifest } from "../app/manifest.ts";
import { accountCommand } from "./commands/account.ts";
import { accountsCommand } from "./commands/accounts.ts";
import { apiCommand } from "./commands/api.ts";
import { generatedCommands } from "./commands/asaas-generated.ts";
import { aboutCommand } from "./commands/about.ts";
import { configCommand } from "./commands/config.ts";
import { credentialsCommand } from "./commands/credentials.ts";
import { mcpCommand } from "./commands/mcp.ts";
import { createSkillCommand } from "./commands/skill.ts";
import { createSkillsCommand } from "./commands/skills.ts";
import { tuiCommand } from "./commands/tui.ts";
import { doctorCommand } from "./commands/doctor.ts";
import { completeCommand, createCompletionCommand } from "./commands/completion.ts";
import type { Command } from "./registry.ts";

export const root: Command = {
  name: manifest.bin,
  description: manifest.description,
  options: [
    {
      name: "--account",
      aliases: ["-a"],
      recursive: true,
      argument: { name: "name", completion: "accounts" },
      description:
        "Select a saved Asaas account. Defaults to accounts.default, then ASAASFY_ACCOUNT and then the only saved account.",
    },
  ],
  subcommands: [accountsCommand,accountCommand,apiCommand,...generatedCommands(),tuiCommand, aboutCommand, configCommand, credentialsCommand, mcpCommand, createSkillCommand(() => root), createSkillsCommand(), doctorCommand, createCompletionCommand(() => root), completeCommand],
  examples: [
    `${manifest.bin} accounts add promovaweb`,
    `${manifest.bin} account info`,
    `${manifest.bin} payments list --all`,
    `${manifest.bin} payments create --customer cus_000000000000 --billing-type BOLETO --value 129.90 --due-date 2026-12-01 --dry-run`,
    `${manifest.bin} mcp`,
  ],
};
