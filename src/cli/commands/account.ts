/** Selected account overview command. */
import { accountInfo } from "../../asaas/accounts.ts";
import type { Command } from "../registry.ts";
import { result } from "./asaas-generated.ts";

export const accountCommand: Command = {
  name: "account",
  description: "Read information about the selected account.",
  subcommands: [
    {
      name: "info",
      description:
        "Show commercial information, balance, status, wallet and fees.",
      run: async ({ options }) =>
        result(await accountInfo(options.account as string)),
    },
  ],
};
