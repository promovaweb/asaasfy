/** Catalog discovery, operation dispatch and free-form HTTP requests. */
import { error } from "../../app/errors.ts";
import { describeOperation, searchOperations } from "../../asaas/catalog.ts";
import { executeOperation, executeRequest } from "../../asaas/execute.ts";
import type { Command } from "../registry.ts";
import {
  bodyOption,
  controls,
  requestExitCodes,
  option,
  readBody,
  result,
} from "./asaas-generated.ts";

async function record(input?: string) {
  if (input === undefined) return {};
  const data = await readBody(input);
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw error.usage("Expected a JSON object.");
  return data as Record<string, unknown>;
}
const operation = {
  name: "operation",
  description: "Catalog operation id.",
  required: true,
};
export const apiCommand: Command = {
  name: "api",
  description: "Inspect and call the Asaas API.",
  subcommands: [
    {
      name: "operations",
      description: "Search the operation catalog.",
      options: [
        option("group", "Filter by group."),
        option("search", "Search text."),
        option("method", "Filter by HTTP method."),
      ],
      run: ({ options: o }) =>
        result(
          searchOperations(
            o.search as string,
            o.group as string,
            o.method as string,
          ),
        ),
    },
    {
      name: "describe",
      description: "Show the complete operation contract.",
      arguments: [
        {
          ...operation,
          description: "Catalog id, group, or quoted group and command.",
        },
        {
          name: "command",
          description: "CLI command when the first argument is a group.",
        },
      ],
      run: ({ args }) => result(describeOperation(args.join(" "))),
    },
    {
      name: "call",
      exitCodes: requestExitCodes,
      description: "Call a catalog operation by id.",
      arguments: [operation],
      options: [
        ...controls,
        bodyOption,
        option("path", "JSON object of path parameters."),
        option("query", "JSON object of query parameters."),
        { name: "--all", description: "Fetch all pages." },
      ],
      async run({ args, options: o }) {
        return result(
          await executeOperation(describeOperation(args[0]!), {
            account: o.account as string,
            path: await record(o.path as string),
            query: await record(o.query as string),
            body:
              typeof o.body === "string" ? await readBody(o.body) : undefined,
            all: o.all === true,
            dryRun: o["dry-run"] === true,
            confirm: o.yes === true,
          }),
        );
      },
    },
    {
      name: "request",
      exitCodes: requestExitCodes,
      description: "Send a request to the selected API origin.",
      arguments: [
        { name: "method", description: "HTTP method.", required: true },
        {
          name: "path",
          description: "API path beginning with /.",
          required: true,
        },
      ],
      options: [
        ...controls,
        bodyOption,
        option("query", "JSON object of query parameters."),
      ],
      async run({ args, options: o }) {
        return result(
          await executeRequest(args[0]!, args[1]!, {
            account: o.account as string,
            query: await record(o.query as string),
            body:
              typeof o.body === "string" ? await readBody(o.body) : undefined,
            confirm: o.yes === true,
            dryRun: o["dry-run"] === true,
          }),
        );
      },
    },
  ],
};
