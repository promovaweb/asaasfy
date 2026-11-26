/** Shell completion command backed by the declarative registry. */
import { catalog } from "../../asaas/catalog.ts";
import { listCredentials } from "../../config/credentials.ts";
import { manifest } from "../../app/manifest.ts";
import { COMPLETION_SHELLS, generateCompletion, type CompletionShell } from "../completion.ts";
import type { Command } from "../registry.ts";

/** Completion sets the generated scripts request at completion time. */
export const COMPLETION_KINDS = ["accounts", "operations"] as const;

/**
 * Values for one completion set. Account names come from the vault metadata
 * only: the script never receives a key. An unreadable vault yields no
 * values instead of an error, because completion must never block typing.
 */
export function completionValues(kind: string): string[] {
  if (kind === "accounts") {
    try {
      return listCredentials()
        .filter((name) => name.startsWith("account."))
        .map((name) => name.slice("account.".length));
    } catch {
      return [];
    }
  }
  if (kind === "operations") return catalog.operations.map((operation) => operation.id);
  return [];
}

/** Defers reading the root until execution to avoid registry initialization cycles. */
export function createCompletionCommand(getRoot: () => Command): Command {
  return {
    name: "completion",
    description: "Print a registry-generated completion script for bash, zsh or fish.",
    longDescription: `Install for the current session:\nBash: eval "$('${manifest.bin}' completion bash)"\nZsh: eval "$('${manifest.bin}' completion zsh)"\nFish: ${manifest.bin} completion fish | source\nAdd the matching line to your shell startup file for future sessions. The script completes saved account names and catalog operation ids by calling "${manifest.bin} __complete", which reads only metadata.`,
    arguments: [{ name: "shell", required: true, values: COMPLETION_SHELLS, description: "Shell to generate completion for: bash, zsh or fish." }],
    run: ({ args }) => {
      const shell = args[0] as CompletionShell;
      const script = generateCompletion(getRoot(), shell);
      return { data: { shell, script }, text: script };
    },
  };
}

/**
 * Hidden command the generated scripts call for dynamic values. It prints one
 * value per line and never touches a credential value.
 */
export const completeCommand: Command = {
  name: "__complete",
  hidden: true,
  description: "Print dynamic completion values for the generated scripts.",
  arguments: [
    {
      name: "kind",
      required: true,
      values: COMPLETION_KINDS,
      description: "Completion set: accounts or operations.",
    },
  ],
  run: ({ args }) => {
    const kind = args[0]!;
    const values = completionValues(kind);
    return { data: { kind, values }, text: values.join("\n") };
  },
};
