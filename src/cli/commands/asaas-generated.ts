/** Generate typed command options and dispatch catalog operations. */
import { basename } from "node:path";
import { ExitCode } from "../../app/exit-codes.ts";
import { table } from "../format.ts";
import { error } from "../../app/errors.ts";
import { catalog, type Field, type Operation } from "../../asaas/catalog.ts";
import { executeOperation } from "../../asaas/execute.ts";
import { readStdin } from "../input.ts";
import type {
  Command,
  Context,
  OptionDefinition,
  Result,
} from "../registry.ts";

/** Return both the original machine-readable value and a short text representation. */
export function result(data: unknown): Result {
  return {
    data,
    text: () => {
      const items = Array.isArray(data)
        ? data
        : (data as { data?: unknown } | null)?.data;
      if (Array.isArray(items))
        return items.length
          ? items.map((item) => JSON.stringify(item)).join("\n")
          : "(empty)";
      if (data && typeof data === "object")
        return table(
          Object.entries(data).map(([key, value]) => [
            key,
            typeof value === "string" ? value : JSON.stringify(value),
          ]),
        );
      return String(data ?? "");
    },
  };
}

/** Describe a named option with a required value. */
export function option(name: string, description: string): OptionDefinition {
  return { name: "--" + name, description, argument: { name: "value" } };
}
export const requestExitCodes = [
  ExitCode.CONFIG,
  ExitCode.CREDENTIALS,
  ExitCode.NETWORK_OR_API,
  ExitCode.NOT_FOUND,
  ExitCode.AUTHENTICATION,
  ExitCode.VALIDATION,
  ExitCode.RATE_LIMIT,
  ExitCode.SERVICE,
  ExitCode.CONFIRMATION_REQUIRED,
];
export const controls: OptionDefinition[] = [
  { name: "--dry-run", description: "Show the request without sending it." },
  { name: "--yes", description: "Confirm this operation." },
];
export const bodyOption = option(
  "body",
  "Entire JSON body, @file or - for stdin.",
);

function json(value: string) {
  try {
    return JSON.parse(value);
  } catch {
    throw error.usage("Expected valid JSON.");
  }
}

/** Read JSON passed directly or via a local CLI file or pipe. */
export async function readBody(value: string) {
  if (value === "-") return json(await readStdin());
  if (!value.startsWith("@")) return json(value);
  const file = Bun.file(value.slice(1));
  if (!(await file.exists())) throw error.notFound("Body file not found.");
  return json(await file.text());
}

function fields(op: Operation) {
  const reserved = new Set([
    "account",
    "json",
    "help",
    "version",
    "skill",
    "opencli",
    "no-color",
    "body",
    "dry-run",
    "yes",
    "all",
  ]);
  const entries = [];
  for (const location of ["query", "body"] as const) {
    const list =
      location === "query"
        ? [...op.queryParams]
        : (op.requestBody?.fields ?? []);
    if (location === "query" && op.paginated)
      for (const name of ["offset", "limit"]) {
        if (!list.some((f) => f.name === name))
          list.push({
            name,
            type: "integer",
            required: false,
            description: "Pagination " + name,
          });
      }
    for (const field of list) {
      let key = field.name
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/[^a-zA-Z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();
      while (reserved.has(key)) key = location + "-" + key;
      reserved.add(key);
      entries.push({ field, key, location });
    }
  }
  return entries;
}

async function convert(field: Field, value: string, multipart: boolean) {
  if (multipart && value.startsWith("@")) {
    const path = value.slice(1);
    const file = Bun.file(path);
    if (!(await file.exists())) throw error.notFound("Upload file not found.");
    return new File([file], basename(path), { type: file.type });
  }
  if (["number", "integer"].includes(field.type)) {
    const n = Number(value);
    if (
      !value.trim() ||
      !Number.isFinite(n) ||
      (field.type === "integer" && !Number.isSafeInteger(n))
    )
      throw error.usage("Invalid number for " + field.name);
    return n;
  }
  if (field.type === "boolean") {
    if (value !== "true" && value !== "false")
      throw error.usage("Expected true or false for " + field.name);
    return value === "true";
  }
  if (["array", "object"].includes(field.type)) return json(value);
  return value;
}

/** Build a leaf command that can also be called by catalog id. */
export function operationCommand(op: Operation): Command {
  const entries = fields(op);
  const argumentsList = Array.from(
    op.path.matchAll(/\{([^}]+)\}/g),
    (m) => m[1]!,
  );
  const multipart = op.requestBody?.contentType === "multipart/form-data";
  return {
    name: op.command,
    exitCodes: requestExitCodes,
    description: op.summary || op.title,
    longDescription: [op.description, op.docUrl].filter(Boolean).join("\n\n"),
    arguments: argumentsList.map((name) => ({
      name,
      required: true,
      description:
        op.pathParams.find((p) => p.name === name)?.description ||
        "Path parameter " + name,
    })),
    options: [
      ...controls,
      ...(op.requestBody ? [bodyOption] : []),
      ...(op.paginated
        ? [{ name: "--all", description: "Fetch every remaining page." }]
        : []),
      ...entries.map(({ field, key, location }) => {
        const kind = [
          location,
          field.type,
          field.required ? "required" : "optional",
        ].join(", ");
        const values = field.enum?.length
          ? " Values: " + field.enum.join(", ") + "."
          : "";
        return option(
          key,
          (field.description || field.name) + " (" + kind + ")." + values,
        );
      }),
    ],
    async run({ args, options }: Context) {
      const query: Record<string, unknown> = Object.create(null);
      const body: Record<string, unknown> = Object.create(null);
      for (const { field, key, location } of entries) {
        const value = options[key];
        if (
          typeof value !== "string" ||
          (location === "body" && options.body !== undefined)
        )
          continue;
        (location === "query" ? query : body)[field.name] = await convert(
          field,
          value,
          location === "body" && multipart,
        );
      }
      const whole =
        typeof options.body === "string"
          ? await readBody(options.body)
          : Object.keys(body).length
            ? body
            : undefined;
      return result(
        await executeOperation(op, {
          account: options.account as string,
          path: Object.fromEntries(argumentsList.map((n, i) => [n, args[i]])),
          query,
          body: whole,
          all: options.all === true,
          confirm: options.yes === true,
          dryRun: options["dry-run"] === true,
        }),
      );
    },
  };
}

/** Build one command group for each catalog group with operations. */
export function generatedCommands(): Command[] {
  return catalog.groups
    .filter((g) => catalog.operations.some((op) => op.group === g.slug))
    .map((g) => ({
      name: g.slug,
      description: g.title,
      subcommands: catalog.operations
        .filter((op) => op.group === g.slug)
        .map(operationCommand),
    }));
}
