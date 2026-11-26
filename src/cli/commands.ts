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
import { tuiCommand } from "./commands/tui.ts";
import { doctorCommand } from "./commands/doctor.ts";
import { createCompletionCommand } from "./commands/completion.ts";
import type { Command } from "./registry.ts";

export const root: Command = {
  name: manifest.bin,
  description: manifest.description,
  options: [{name:"--account",aliases:["-a"],recursive:true,argument:{name:"name"},description:"Select a saved Asaas account."}],
  subcommands: [accountsCommand,accountCommand,apiCommand,...generatedCommands(),tuiCommand, aboutCommand, configCommand, credentialsCommand, mcpCommand, createSkillCommand(() => root), doctorCommand, createCompletionCommand(() => root)],
  examples: [
    `${manifest.bin}`,
    `${manifest.bin} about --json`,
    `${manifest.bin} config set output.format json`,
    `${manifest.bin} credentials set openai.api_key`,
    `${manifest.bin} mcp`,
    `${manifest.bin} --skill`,
  ],
};
