/** Local named account management commands. */
import { AppError } from "../../app/errors.ts";
import { ExitCode } from "../../app/exit-codes.ts";
import {
  addAccount,
  listAccounts,
  removeAccount,
  renameAccount,
  showAccount,
  testAccount,
  useAccount,
} from "../../asaas/accounts.ts";
import { readSecret, readStdin } from "../input.ts";
import type { Command } from "../registry.ts";
import { option, result } from "./asaas-generated.ts";

/**
 * Renders saved accounts as an aligned text table (name, environment,
 * label, masked key), marking the default account with `*`.
 */
export function accountsTable(accounts: ReturnType<typeof listAccounts>): string {
  if (!accounts.length) return "(empty)";
  const rows = [
    ["", "NAME", "ENVIRONMENT", "LABEL", "KEY"],
    ...accounts.map((a) => [a.default ? "*" : "", a.name, a.environment, a.label ?? "", a.maskedKey]),
  ];
  const widths = rows[0]!.map((_, i) => Math.max(...rows.map((r) => r[i]!.length)));
  return rows.map((r) => r.map((cell, i) => cell.padEnd(widths[i]!)).join("  ").trimEnd()).join("\n");
}

const name = {
  name: "name",
  description: "Saved account name.",
  required: true,
};
const savedName = { ...name, completion: "accounts" };
export const accountsCommand: Command = {
  name: "accounts",
  description: "Manage named Asaas credentials.",
  subcommands: [
    {
      name: "add",
      description: "Verify and save a named account.",
      arguments: [name],
      options: [
        option("label", "Human-readable account label."),
        option("environment", "API environment: sandbox or production."),
        { name: "--default", description: "Select this account by default." },
        { name: "--stdin", description: "Read the key from piped stdin." },
        { name: "--no-verify", description: "Skip the verification request." },
        { name: "--force", description: "Replace an existing credential." },
      ],
      async run({ args, options: o }) {
        return result(
          await addAccount(
            args[0]!,
            o.stdin === true && !process.stdin.isTTY
              ? (await readStdin()).split(/\r?\n/)[0]!
              : await readSecret("API key"),
            {
              label: o.label as string,
              environment: o.environment as string,
              default: o.default === true,
              noVerify: o["no-verify"] === true,
              force: o.force === true,
            },
          ),
        );
      },
    },
    {
      name: "list",
      description: "List saved accounts with masked keys.",
      run: () => {
        const accounts = listAccounts();
        return { ...result(accounts), text: () => accountsTable(accounts) };
      },
    },
    {
      name: "show",
      description: "Show one saved account.",
      arguments: [savedName],
      options: [
        {
          name: "--reveal",
          description: "Include the secret in local output.",
        },
      ],
      run: ({ args, options }) =>
        result(showAccount(args[0]!, options.reveal === true)),
    },
    {
      name: "use",
      description: "Select the default account.",
      arguments: [savedName],
      run: ({ args }) => result(useAccount(args[0]!)),
    },
    {
      name: "rename",
      description: "Change an account name.",
      arguments: [
        { ...savedName, name: "from" },
        { ...savedName, name: "to" },
      ],
      run: ({ args }) => result(renameAccount(args[0]!, args[1]!)),
    },
    {
      name: "remove",
      description: "Remove a saved account.",
      arguments: [savedName],
      options: [{ name: "--yes", description: "Confirm removal." }],
      run: ({ args, options }) => {
        if (!options.yes)
          throw new AppError(
            ExitCode.CONFIRMATION_REQUIRED,
            "Confirm account removal with --yes.",
            { name: args[0] },
          );
        return result(removeAccount(args[0]!));
      },
    },
    {
      name: "test",
      description: "Verify the account with Asaas.",
      arguments: [{ ...savedName, required: false }],
      run: async ({ args, options }) =>
        result(await testAccount(args[0] ?? (options.account as string))),
    },
  ],
};
