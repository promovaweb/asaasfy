/** Catalog-driven tools and raw HTTP access through the same executor as the CLI. */
import { z } from "zod";
import {
  catalog,
  describeOperation,
  searchOperations,
} from "../../asaas/catalog.ts";
import { executeOperation, executeRequest } from "../../asaas/execute.ts";
import type { Registrar } from "../server.ts";
import { account, reply } from "./accounts.ts";

const parameters = z.record(z.string(), z.unknown());
const common = {
  account,
  query: parameters.optional().describe("Query parameters."),
  body: z.unknown().optional().describe("Request body."),
  confirm: z
    .boolean()
    .optional()
    .describe("Explicit approval of the planned operation."),
  dryRun: z.boolean().optional().describe("Return the plan without sending."),
};

/** Register discovery tools, one enum per group, and the authenticated request tool. */
export function registerAsaas({ server, catalog: registry }: Registrar) {
  function metadata(name: string, description: string) {
    registry.tools.push({ name, description });
    return description;
  }
  server.registerTool(
    "asaas_operations_search",
    {
      description: metadata(
        "asaas_operations_search",
        "Search operation metadata.",
      ),
      inputSchema: {
        account,
        offset: z
          .number()
          .int()
          .nonnegative()
          .default(0)
          .describe("Skip this many matching operations."),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .default(20)
          .describe("Maximum results per page (1–100)."),
        search: z.string().optional().describe("Search words."),
        group: z.string().optional().describe("Group slug."),
        method: z.string().optional().describe("HTTP method."),
      },
      annotations: { readOnlyHint: true },
    },
    (args) =>
      reply(() => ({
        operations: searchOperations(args.search, args.group, args.method)
          .slice(args.offset, args.offset + args.limit)
          .map(({ title, ...fields }) => ({
            ...fields,
            summary: describeOperation(fields.id).summary || title,
          })),
      })),
  );
  server.registerTool(
    "asaas_operation_describe",
    {
      description: metadata(
        "asaas_operation_describe",
        "Read the complete contract by catalog id or group and command.",
      ),
      inputSchema: {
        account,
        operation: z
          .string()
          .describe(
            "Catalog id or qualified CLI command, e.g. payments create.",
          ),
      },
      annotations: { readOnlyHint: true },
    },
    (args) => reply(() => describeOperation(args.operation)),
  );
  server.registerTool(
    "asaas_request",
    {
      description: metadata(
        "asaas_request",
        "Call an API path. Modifying methods require confirm.",
      ),
      inputSchema: {
        ...common,
        method: z.enum(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"]),
        path: z.string().describe("Relative API path beginning with /."),
      },
      annotations: { destructiveHint: true },
    },
    ({ method, path, ...inputs }) =>
      reply(() => executeRequest(method, path, inputs)),
  );
  for (const group of catalog.groups) {
    const ops = catalog.operations.filter((op) => op.group === group.slug);
    if (!ops.length) continue;
    const name = "asaas_" + group.slug.replaceAll("-", "_");
    server.registerTool(
      name,
      {
        description: metadata(
          name,
          ops
            .map((op) =>
              [
                op.command,
                op.method + " " + op.path,
                (op.summary || op.title).replace(/\s+/g, " ").slice(0, 100),
                ...(op.confirm || op.method === "DELETE" ? ["(confirm)"] : []),
              ].join(" · "),
            )
            .join("\n"),
        ),
        annotations: {
          destructiveHint: ops.some((op) => op.confirm),
          readOnlyHint: ops.every((op) => op.method === "GET"),
        },
        inputSchema: {
          ...common,
          ...(group.slug === "subaccounts"
            ? {
                saveAs: z
                  .string()
                  .optional()
                  .describe(
                    "Save the one-time key from create under this new account name.",
                  ),
              }
            : {}),
          operation: z
            .enum(ops.map((op) => op.command) as [string, ...string[]])
            .describe("CLI command within this group."),
          path: parameters.optional().describe("Named path parameters."),
          all: z.boolean().optional().describe("Fetch all pages."),
        },
      },
      (args) =>
        reply(() =>
          executeOperation(
            describeOperation(`${group.slug} ${args.operation}`),
            args,
          ),
        ),
    );
  }
}
