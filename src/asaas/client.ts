/** Authenticated, origin-bound Asaas transport shared by every interface. */
import { AppError, error } from "../app/errors.ts";
import { ExitCode } from "../app/exit-codes.ts";
import { getPath, readSettings } from "../config/settings.ts";

export type Environment = "production" | "sandbox";
export interface Connection {
  name: string;
  environment: Environment;
  apiKey: string;
}
export interface RequestInput {
  method: string;
  path: string;
  query?: Record<string, unknown>;
  body?: unknown;
  multipart?: boolean;
  confirmRequired?: boolean;
  confirm?: boolean;
  dryRun?: boolean;
  all?: boolean;
}

function redact(value: unknown, key: string): unknown {
  if (typeof value === "string")
    return value
      .replaceAll(key, "[redacted]")
      .replaceAll(encodeURIComponent(key), "[redacted]")
      .replace(/\$aact_(?:prod|hmlg)_[\w.-]+/g, "[redacted]");
  if (value instanceof Blob)
    return {
      file: value instanceof File ? redact(value.name, key) : "upload",
      bytes: value.size,
    };
  if (Array.isArray(value)) return value.map((item) => redact(item, key));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        redact(k, key),
        /^(?:api_?key|access_?token|authorization|password|certificatePassword|ccv|cvv|creditCardNumber)$/i.test(
          k,
        )
          ? "[redacted]"
          : redact(v, key),
      ]),
    );
  return value;
}

function payload(input: RequestInput): string | FormData | undefined {
  if (input.body === undefined) return undefined;
  if (!input.multipart) return JSON.stringify(input.body);
  const form = new FormData();
  for (const [name, value] of Object.entries(
    input.body as Record<string, unknown>,
  )) {
    if (Array.isArray(value) && value.every((item) => item instanceof File)) {
      for (const item of value) form.append(name, item, item.name);
    } else if (value instanceof File) form.append(name, value, value.name);
    else
      form.append(
        name,
        typeof value === "string" ? value : JSON.stringify(value),
      );
  }
  return form;
}

const httpErrors: Record<number, ExitCode> = {
  400: ExitCode.VALIDATION,
  401: ExitCode.AUTHENTICATION,
  403: ExitCode.AUTHENTICATION,
  404: ExitCode.NOT_FOUND,
  422: ExitCode.VALIDATION,
  429: ExitCode.RATE_LIMIT,
};

function remoteError(status: number, body: unknown, retryAfter: string | null) {
  const item = body as { errors?: { description?: string }[] } | null;
  const descriptions = Array.isArray(item?.errors)
    ? item.errors.map((e) => e?.description).filter(Boolean)
    : [];
  const code =
    httpErrors[status] ??
    (status >= 500 ? ExitCode.SERVICE : ExitCode.NETWORK_OR_API);
  return new AppError(
    code,
    descriptions.join("; ") || `Asaas returned HTTP ${status}.`,
    { status, body, ...(retryAfter ? { retryAfter } : {}) },
  );
}

/** Build a sanitized plan, enforce confirmation, and execute on the selected origin. */
export async function request(
  account: Connection,
  input: RequestInput,
): Promise<unknown> {
  const base =
    process.env.ASAASFY_API_BASE ||
    (account.environment === "sandbox"
      ? "https://api-sandbox.asaas.com"
      : "https://api.asaas.com");
  if (!/^\/(?!\/)/.test(input.path) || /[\\#\s]/.test(input.path))
    throw error.usage("Expected an absolute API path.");
  const url = new URL(input.path, base);
  if (url.origin !== new URL(base).origin)
    throw error.usage("Invalid API origin.");
  const method = input.method.toUpperCase();
  if (!["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"].includes(method))
    throw error.usage("Unsupported HTTP method.");
  if (["GET", "HEAD"].includes(method) && input.body !== undefined)
    throw error.usage("This method does not accept a body.");
  for (const [k, v] of Object.entries(input.query ?? {})) {
    for (const item of Array.isArray(v) ? v : [v])
      url.searchParams.append(
        k,
        typeof item === "object" ? JSON.stringify(item) : String(item),
      );
  }
  const plan = redact(
    {
      account: account.name,
      environment: account.environment,
      method,
      url: url.href,
      query: input.query ?? {},
      body: input.body ?? null,
    },
    account.apiKey,
  ) as Record<string, unknown>;
  if (input.dryRun) return plan;
  if (input.confirmRequired && !input.confirm)
    throw new AppError(
      ExitCode.CONFIRMATION_REQUIRED,
      "Explicit confirmation required.",
      plan,
    );
  const settings = readSettings();
  const timeout = Number(getPath(settings, "api.timeoutMs"));
  if (!Number.isSafeInteger(timeout) || timeout <= 0 || timeout > 2147483647)
    throw error.config("Invalid api.timeoutMs.");
  const headers: Record<string, string> = {
    access_token: account.apiKey,
    "User-Agent": String(getPath(settings, "api.userAgent")),
  };
  if (!input.multipart) headers["Content-Type"] = "application/json";
  const data: unknown[] = [];
  let totalCount: number | undefined;
  let offset = Number(url.searchParams.get("offset") ?? 0);
  if (input.all && (!Number.isSafeInteger(offset) || offset < 0))
    throw error.usage("Invalid pagination offset.");
  for (;;) {
    let response: Response;
    let raw: string;
    let binary: { contentType: string; contentBase64: string } | undefined;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: payload(input),
        redirect: "manual",
        signal: AbortSignal.timeout(timeout),
      });
      const contentType =
        response.headers.get("content-type")?.split(";")[0] ?? "";
      if (
        response.ok &&
        /^(?:image\/|audio\/|video\/|application\/(?:pdf|octet-stream|zip))/.test(
          contentType,
        )
      ) {
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.includes(Buffer.from(account.apiKey)))
          throw error.network("The downloaded file contains credential data.");
        binary = { contentType, contentBase64: bytes.toString("base64") };
        raw = "";
      } else raw = await response.text();
    } catch {
      throw error.network("Asaas request failed or timed out.");
    }
    if (binary) return binary;
    let value: unknown = raw || null;
    if (raw) {
      try {
        value = JSON.parse(raw);
      } catch {
        /* Non-JSON responses are returned as text. */
      }
    }
    value = redact(value, account.apiKey);
    if (!response.ok)
      throw remoteError(
        response.status,
        value,
        redact(response.headers.get("Retry-After"), account.apiKey) as
          string | null,
      );
    if (!input.all) return value;
    const page = value as {
      data?: unknown[];
      hasMore?: boolean;
      totalCount?: number;
    } | null;
    if (!Array.isArray(page?.data) || typeof page.hasMore !== "boolean")
      throw error.network("Invalid paginated response.");
    totalCount ??= page.totalCount;
    for (const item of page.data) data.push(item);
    if (!page.hasMore)
      return { object: "list", totalCount: totalCount ?? data.length, data };
    if (!page.data.length) throw error.network("Pagination did not advance.");
    offset += page.data.length;
    url.searchParams.set("offset", String(offset));
  }
}
