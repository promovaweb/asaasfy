/** Catalog discovery, operation dispatch and free-form HTTP requests. */
import { error } from "../../app/errors.ts";
import { describeOperation, searchOperations, type Operation } from "../../asaas/catalog.ts";
import { executeOperation, executeRequest } from "../../asaas/execute.ts";
import { blocks, color, section, table } from "../format.ts";
import { label } from "../render.ts";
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

function parameters(title: string, fields: Operation["pathParams"]): string | undefined {
  if (!fields.length) return undefined;
  return blocks(
    section(title),
    table(
      fields.map((field) => [
        `${field.name}${field.required ? " *" : ""}`,
        [
          field.description || label(field.name),
          field.type ? color.dim(`(${field.type})`) : "",
          field.enum?.length ? color.dim(`Values: ${field.enum.join(", ")}.`) : "",
        ]
          .filter(Boolean)
          .join(" "),
      ]),
    ),
  );
}

/** Renders a catalog contract as sections instead of raw JSON. */
export function operationText(op: Operation): string {
  const responses = Array.isArray(op.responses)
    ? op.responses
        .map((item) => item as { status?: string | number; description?: string; schemaRef?: string | null })
        .map((item) => [
          String(item.status ?? ""),
          [item.description ?? "", item.schemaRef ? `→ ${item.schemaRef}` : ""].filter(Boolean).join(" "),
        ] as [string, string])
    : [];
  const behavior = [
    op.paginated ? "Accepts --offset, --limit and --all." : "",
    op.confirm ? "Requires --yes to run; without it the plan is printed and the command exits with 10." : "",
    op.deprecated ? "Deprecated in the Asaas reference." : "",
    `Any operation also runs as ${color.code("--dry-run")} to print the request first.`,
  ].filter(Boolean);
  const summary = (op.description ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .find(
      (paragraph) =>
        paragraph.length > 0 &&
        !paragraph.startsWith("#") &&
        !paragraph.startsWith("*") &&
        !paragraph.startsWith("[") &&
        paragraph !== op.summary,
    );
  return blocks(
    `${color.strong(`${op.group} ${op.command}`)} ${color.dim(`· ${op.id}`)}\n${op.method} ${op.path}\n${op.summary || op.title}`,
    summary && summary !== op.summary ? summary : undefined,
    parameters("Path parameters", op.pathParams),
    parameters("Query parameters", op.queryParams),
    parameters("Body fields", op.requestBody?.fields ?? []),
    responses.length ? blocks(section("Responses"), table(responses)) : undefined,
    blocks(section("Behavior"), behavior.map((item) => `  ${item}`).join("\n")),
    [op.docUrl, color.dim("Whole page and schemas in --json.")].filter(Boolean).join("  "),
  );
}

const operation = {
  name: "operation",
  description: "Catalog operation id.",
  required: true,
  completion: "operations",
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
          { columns: "operations" },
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
      run: ({ args }) => {
        const found = describeOperation(args.join(" "));
        return { data: found, text: () => operationText(found) };
      },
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
