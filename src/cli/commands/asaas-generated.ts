/** Generate typed command options and dispatch catalog operations. */
import { basename } from "node:path";
import { ExitCode } from "../../app/exit-codes.ts";
import { blocks, color } from "../format.ts";
import { error } from "../../app/errors.ts";
import { manifest } from "../../app/manifest.ts";
import { catalog, type Field, type Operation, commandAliases } from "../../asaas/catalog.ts";
import { executeOperation } from "../../asaas/execute.ts";
import { readStdin } from "../input.ts";
import { renderObject, renderResult, type RenderOptions } from "../render.ts";
import type {
  Command,
  Context,
  OptionDefinition,
  Result,
} from "../registry.ts";

/**
 * Returns the machine-readable value and the text built from it. Listings go
 * through the column set of the group; everything else becomes key/value
 * sections. `--json` keeps the original payload.
 */
export function result(data: unknown, options: RenderOptions = {}): Result {
  return { data, text: () => renderResult(data, options) };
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

/** Option that stores the one-time key returned by `subaccounts create`. */
const saveAsOption: OptionDefinition = {
  name: "--save-as",
  description:
    "Save the subaccount's one-time API key as a named account. Requires the request to run.",
  argument: { name: "name" },
};

/** Values used by the generated examples so the line reads like real data. */
const SAMPLE: Record<string, string> = {
  id: "id_000000000000",
  customer: "cus_000000000000",
  cpfCnpj: "00000000000",
  email: "financeiro@example.com",
  name: "Example",
  description: "Example",
  value: "129.90",
  dueDate: "2026-12-01",
  billingType: "BOLETO",
};

function sample(field: Field): string {
  if (field.enum?.length) {
    const values = field.enum.map((value) => String(value));
    return values.find((value) => !["UNDEFINED", "UNKNOWN", "NONE"].includes(value)) ?? values[0]!;
  }
  if (field.type === "boolean") return "true";
  if (["number", "integer"].includes(field.type)) return SAMPLE[field.name] ?? "1";
  if (["array", "object"].includes(field.type)) return "[]";
  const value = SAMPLE[field.name] ?? "example";
  return /^[\w@.:-]+$/.test(value) ? value : `"${value}"`;
}

/** Builds the shortest safe example: required arguments and fields, then dry-run. */
function example(
  op: Operation,
  pathParams: readonly string[],
  entries: ReturnType<typeof fields>,
): string {
  const parts = [manifest.bin, op.group, op.command, ...pathParams.map((name) => SAMPLE[name] ?? name)];
  for (const { field, key } of entries) {
    if (!field.required) continue;
    parts.push(`--${key}`, sample(field));
  }
  parts.push("--dry-run");
  return parts.join(" ");
}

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
  const savesKey = op.group === "subaccounts" && op.command === "create";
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
      ...(savesKey ? [saveAsOption] : []),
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
    examples: [example(op, argumentsList, entries)],
    async run({ args, options }: Context) {
      const saveAs =
        typeof options["save-as"] === "string" ? options["save-as"] : undefined;
      if (saveAs !== undefined && options["dry-run"] === true)
        throw error.usage("--save-as cannot be combined with --dry-run.");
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
      const response = await executeOperation(op, {
        account: options.account as string,
        saveAs,
        path: Object.fromEntries(argumentsList.map((n, i) => [n, args[i]])),
        query,
        body: whole,
        all: options.all === true,
        confirm: options.yes === true,
        dryRun: options["dry-run"] === true,
      });
      if (saveAs === undefined) return result(response, { group: op.group });
      const saved = response as { saved: boolean; account: { name: string } };
      return {
        data: saved,
        text: () =>
          blocks(
            `${color.ok("✓")} Saved as ${saved.account.name}. The one-time key is now in the vault and is never printed.`,
            renderObject(saved.account),
          ),
      };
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
        .map((op) => {
          // Old names from collapsed duplicate pages keep working as aliases.
          const aliases = commandAliases(op);
          const command = operationCommand(op);
          return aliases.length ? { ...command, aliases } : command;
        }),
    }));
}
