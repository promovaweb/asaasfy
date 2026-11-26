/** Account discovery and shared MCP result handling. */
import { z } from "zod";
import { AppError } from "../../app/errors.ts";
import { getAccountInfo, listAccounts } from "../../asaas/accounts.ts";
import type { Registrar } from "../server.ts";

export const account = z
  .string()
  .optional()
  .describe("Saved account name; omit for the active account.");

/** Return structured success or a sanitized domain error without closing stdio. */
export async function reply(run: () => unknown) {
  let data: Record<string, unknown>;
  let isError = false;
  try {
    const value = await run();
    data =
      value && typeof value === "object" && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : { data: value };
  } catch (cause) {
    data = {
      error:
        cause instanceof AppError
          ? cause.toJSON()
          : { message: "Operation failed." },
    };
    isError = true;
  }
  return {
    isError,
    structuredContent: data,
    content: [{ type: "text" as const, text: JSON.stringify(data) }],
  };
}

/** Register read-only account tools. */
export function registerAccounts({ server, catalog }: Registrar) {
  const list = {
    name: "accounts_list",
    description: "List saved accounts without credential values.",
  };
  const info = {
    name: "account_info",
    description:
      "Read commercial information, balance, status, wallet and fees.",
  };
  catalog.tools.push(list, info);
  server.registerTool(
    list.name,
    {
      description: list.description,
      inputSchema: { account },
      annotations: { readOnlyHint: true },
    },
    () =>
      reply(() => ({
        accounts: listAccounts().map(
          ({ name, environment, label, default: selected }) => ({
            name,
            environment,
            label,
            default: selected,
          }),
        ),
      })),
  );
  server.registerTool(
    info.name,
    {
      description: info.description,
      inputSchema: { account },
      annotations: { readOnlyHint: true },
    },
    async (args) => {
      const result = await reply(() => getAccountInfo(args.account));
      const errors = result.structuredContent.errors;
      if (
        errors &&
        typeof errors === "object" &&
        Object.keys(errors).length === 5
      )
        result.isError = true;
      return result;
    },
  );
}
