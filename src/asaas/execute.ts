/** Assemble catalog operations from normalized CLI, MCP or TUI inputs. */
import { ExitCode } from "../app/exit-codes.ts";
import { AppError, error } from "../app/errors.ts";
import {
  resolveAccount,
  saveSubaccountKey,
  validateSubaccountName,
} from "./accounts.ts";
import { request } from "./client.ts";
import type { Field, Operation } from "./catalog.ts";

export interface Inputs {
  account?: string;
  saveAs?: string;
  path?: Record<string, unknown>;
  query?: Record<string, unknown>;
  body?: unknown;
  confirm?: boolean;
  dryRun?: boolean;
  all?: boolean;
}

function multipartValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(multipartValue);
  if (!value || typeof value !== "object" || !("contentBase64" in value))
    return value;
  if (
    !("filename" in value) ||
    typeof value.filename !== "string" ||
    typeof value.contentBase64 !== "string"
  )
    throw error.usage("A multipart file requires filename and contentBase64.");
  const bytes = Buffer.from(value.contentBase64, "base64");
  if (bytes.toString("base64") !== value.contentBase64)
    throw error.usage("Invalid base64 file content.");
  const mimeType =
    "mimeType" in value && typeof value.mimeType === "string"
      ? value.mimeType
      : "application/octet-stream";
  return new File([bytes], value.filename, { type: mimeType });
}

function matchesType(type: string, value: unknown) {
  switch (type) {
    case "integer":
      return Number.isSafeInteger(value);
    case "number":
      return Number.isFinite(value);
    case "array":
      return Array.isArray(value);
    case "object":
      return !!value && typeof value === "object" && !Array.isArray(value);
    default:
      return typeof value === type;
  }
}

/** Validate catalog fields across interfaces before displaying or sending the request. */
export function validateRequest(op: Operation, inputs: Inputs) {
  const problems: string[] = [];
  function check(
    location: string,
    fields: Field[],
    values: Record<string, unknown> = {},
    required: string[] = [],
  ) {
    if (!values || typeof values !== "object" || Array.isArray(values)) {
      problems.push(location + " must be an object.");
      return;
    }
    for (const name of new Set([
      ...required,
      ...fields.filter((f) => f.required).map((f) => f.name),
    ])) {
      if (
        !Object.hasOwn(values, name) ||
        values[name] == null ||
        values[name] === ""
      )
        problems.push(location + "." + name + " is required.");
    }
    for (const field of fields) {
      if (!Object.hasOwn(values, field.name)) continue;
      const value = values[field.name];
      const kind = field.type;
      const file =
        location === "body" &&
        op.requestBody?.contentType === "multipart/form-data" &&
        (value instanceof Blob ||
          (Array.isArray(value) &&
            value.every((item) => item instanceof Blob)));
      const valid = file || matchesType(kind, value);
      if (!valid || (field.enum?.length && !field.enum.includes(value)))
        problems.push(
          location + "." + field.name + " has an invalid type or value.",
        );
    }
  }
  check("path", op.pathParams, inputs.path);
  check("query", op.queryParams, inputs.query);
  const body = inputs.body;
  if (
    body !== undefined &&
    (!body || typeof body !== "object" || Array.isArray(body))
  )
    problems.push("body must be an object.");
  else if (op.requestBody)
    check(
      "body",
      op.requestBody.fields,
      body as Record<string, unknown> | undefined,
      op.requestBody.required,
    );
  if (problems.length)
    throw new AppError(
      ExitCode.VALIDATION,
      "Request validation failed: " + problems.join(" "),
      { problems },
    );
}

/** Substitute path parameters and apply the catalog's confirmation and pagination rules. */
export function executeOperation(op: Operation, inputs: Inputs = {}) {
  const multipart = op.requestBody?.contentType === "multipart/form-data";
  let body = inputs.body;
  if (multipart && body && typeof body === "object" && !Array.isArray(body))
    body = Object.fromEntries(
      Object.entries(body).map(([key, value]) => [key, multipartValue(value)]),
    );
  validateRequest(op, { ...inputs, body });
  if (inputs.saveAs !== undefined) {
    if (op.group !== "subaccounts" || op.command !== "create")
      throw error.usage("saveAs requires subaccounts create.");
    validateSubaccountName(inputs.saveAs);
  }
  const path = op.path.replace(/\{([^}]+)\}/g, (_, name: string) => {
    const value = inputs.path?.[name];
    if (
      (typeof value !== "number" && typeof value !== "string") ||
      !String(value) ||
      [".", ".."].includes(String(value))
    )
      throw error.usage("Missing or invalid path parameter: " + name);
    return encodeURIComponent(String(value));
  });
  if (inputs.all && !op.paginated)
    throw error.usage("--all requires a paginated operation.");
  const account = resolveAccount(inputs.account);
  const destination = inputs.saveAs;
  return request(
    account,
    {
      ...inputs,
      body,
      path,
      method: op.method,
      multipart,
      confirmRequired: op.confirm || op.method === "DELETE",
    },
    destination
      ? (response) =>
          saveSubaccountKey(response, destination, {
            environment: account.environment,
          })
      : undefined,
  );
}

/** Execute a free-form request with confirmation for all modifying methods. */
export function executeRequest(
  method: string,
  path: string,
  inputs: Inputs = {},
) {
  return request(resolveAccount(inputs.account), {
    ...inputs,
    path,
    method,
    confirmRequired: !["GET", "HEAD"].includes(method.toUpperCase()),
  });
}
