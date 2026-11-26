/** Assemble catalog operations from normalized CLI, MCP or TUI inputs. */
import { error } from "../app/errors.ts";
import { resolveAccount } from "./accounts.ts";
import { request } from "./client.ts";
import type { Operation } from "./catalog.ts";

export interface Inputs {
  account?: string;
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

/** Substitute path parameters and apply the catalog's confirmation and pagination rules. */
export function executeOperation(op: Operation, inputs: Inputs = {}) {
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
  const multipart = op.requestBody?.contentType === "multipart/form-data";
  let body = inputs.body;
  if (multipart && body !== undefined) {
    if (!body || typeof body !== "object" || Array.isArray(body))
      throw error.usage("Multipart bodies must be objects.");
    body = Object.fromEntries(
      Object.entries(body).map(([key, value]) => [key, multipartValue(value)]),
    );
  }
  return request(resolveAccount(inputs.account), {
    ...inputs,
    body,
    path,
    method: op.method,
    multipart,
    confirmRequired: op.confirm || op.method === "DELETE",
  });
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
