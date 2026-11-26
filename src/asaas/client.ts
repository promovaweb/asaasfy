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

/** Maximum number of pages fetched by default for one listing. */
export const DEFAULT_MAX_PAGES = 100;

function sensitive(field: string, parent: string, plan: boolean) {
  return (
    /^(?:api_?key|access_?token|authorization|password|certificatePassword|ccv|cvv|creditCard(?:Number|Token))$/i.test(
      field,
    ) ||
    (field === "creditCard" && plan) ||
    (parent === "creditCard" &&
      /^(?:number|holderName|expiryMonth|expiryYear|expiryDate|securityCode)$/i.test(
        field,
      )) ||
    (parent === "creditCardHolderInfo" && field === "cpfCnpj")
  );
}

function collectValues(value: unknown, secrets: Set<string>) {
  if (typeof value === "string" || typeof value === "number") {
    if (String(value)) secrets.add(String(value));
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectValues(item, secrets);
  }
}

function redact(
  value: unknown,
  key: string,
  parent = "",
  plan = false,
  secrets?: Set<string>,
): unknown {
  if (typeof value === "string")
    return (
      key
        ? value
            .replaceAll(key, "[redacted]")
            .replaceAll(encodeURIComponent(key), "[redacted]")
        : value
    ).replace(/\$aact_(?:prod|hmlg)_[\w.-]+/g, "[redacted]");
  if (value instanceof Blob)
    return {
      file: value instanceof File ? redact(value.name, key) : "upload",
      bytes: value.size,
    };
  if (Array.isArray(value))
    return value.map((item) => redact(item, key, parent, plan, secrets));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => {
        const hidden = k
          .split(/[.\[\]]+/)
          .some((part, i, path) =>
            sensitive(part, path[i - 1] ?? parent, plan),
          );
        if (hidden && secrets) collectValues(v, secrets);
        return [
          redact(k, key),
          hidden ? "[redacted]" : redact(v, key, k, plan, secrets),
        ];
      }),
    );
  return value;
}

/** Produce a display-only copy, including a sanitized URL query. */
export function redactPlan(
  plan: Record<string, unknown>,
  key = "",
  secrets?: Set<string>,
) {
  const copy = redact(plan, key, "", true, secrets) as Record<string, unknown>;
  if (typeof plan.url === "string") {
    const url = new URL(plan.url);
    for (const field of [...url.searchParams.keys()]) {
      const parts = field.split(/[.\[\]]+/).filter(Boolean);
      if (parts.some((part, i) => sensitive(part, parts[i - 1] ?? "", true))) {
        if (secrets) collectValues(url.searchParams.getAll(field), secrets);
        url.searchParams.set(field, "[redacted]");
      } else {
        const values = url.searchParams.getAll(field);
        url.searchParams.delete(field);
        for (const value of values) {
          let safe = value;
          if (/^[{\[]/.test(value)) {
            try {
              safe = JSON.stringify(
                redact(JSON.parse(value), key, field, true, secrets),
              );
            } catch {
              safe = "[redacted]";
            }
          }
          url.searchParams.append(field, safe);
        }
      }
    }
    copy.url = redact(url.href, key);
  }
  return copy;
}

function redactEchoes(value: unknown, secrets: string[]): unknown {
  if (typeof value === "string") {
    let safe = value;
    for (const secret of secrets)
      safe = safe
        .replaceAll(secret, "[redacted]")
        .replaceAll(encodeURIComponent(secret), "[redacted]");
    return safe;
  }
  if (typeof value === "number" && secrets.includes(String(value)))
    return "[redacted]";
  if (Array.isArray(value))
    return value.map((item) => redactEchoes(item, secrets));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        redactEchoes(k, secrets),
        redactEchoes(v, secrets),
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
  capture?: (response: unknown) => Promise<unknown>,
): Promise<unknown> {
  const base =
    process.env.ASAASFY_API_BASE ||
    (account.environment === "sandbox"
      ? "https://api-sandbox.asaas.com"
      : "https://api.asaas.com");
  if (!/^\/(?!\/)/.test(input.path) || /[\\#\s]/.test(input.path))
    throw error.usage("Expected an absolute API path.");
  let origin: URL;
  try {
    origin = new URL(base);
  } catch {
    throw error.config("Invalid ASAASFY_API_BASE.");
  }
  if (
    origin.username ||
    origin.password ||
    !(
      origin.protocol === "https:" ||
      (origin.protocol === "http:" &&
        ["127.0.0.1", "localhost"].includes(origin.hostname))
    )
  )
    throw error.config(
      "ASAASFY_API_BASE requires HTTPS or HTTP on localhost or 127.0.0.1.",
    );
  const url = new URL(input.path, origin);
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
  const secrets = new Set<string>();
  const plan = redactPlan(
    {
      account: account.name,
      environment: account.environment,
      method,
      url: url.href,
      query: input.query ?? {},
      body: input.body ?? null,
    },
    account.apiKey,
    secrets,
  ) as Record<string, unknown>;
  if (input.dryRun) return plan;
  if (input.confirmRequired && !input.confirm)
    throw new AppError(
      ExitCode.CONFIRMATION_REQUIRED,
      "Explicit confirmation required.",
      plan,
    );
  if (process.env.BUN_CONFIG_VERBOSE_FETCH)
    throw error.config(
      "Disable BUN_CONFIG_VERBOSE_FETCH before sending authenticated requests.",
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
  const maxPages = Number(
    getPath(settings, "api.maxPages") ?? DEFAULT_MAX_PAGES,
  );
  if (input.all && (!Number.isSafeInteger(maxPages) || maxPages < 1))
    throw error.config("Invalid api.maxPages.");
  const seen = new Set<unknown>();
  for (let pageNumber = 1; ; pageNumber++) {
    if (input.all && pageNumber > maxPages)
      throw error.network("Pagination exceeded api.maxPages.");
    let response: Response;
    let raw: string;
    let binary: { contentType: string; contentBase64: string } | undefined;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: payload(input),
        verbose: false,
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
    if (binary) {
      if (capture) return capture(null);
      return binary;
    }
    let value: unknown = raw || null;
    if (raw) {
      try {
        value = JSON.parse(raw);
      } catch {
        if (
          response.ok &&
          /json/i.test(response.headers.get("content-type") ?? "")
        )
          throw error.network("Asaas returned invalid JSON.");
      }
    }
    if (
      !raw &&
      response.ok &&
      method !== "HEAD" &&
      response.status !== 204 &&
      /json/i.test(response.headers.get("content-type") ?? "")
    )
      throw error.network("Asaas returned empty JSON.");
    if (response.ok && capture) return capture(value);
    value = redact(value, account.apiKey);
    if (secrets.size)
      value = redactEchoes(
        value,
        [...secrets].sort((a, b) => b.length - a.length),
      );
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
    const before = data.length;
    for (const item of page.data) {
      const id =
        item && typeof item === "object" && "id" in item ? item.id : undefined;
      if (id !== undefined && seen.has(id)) continue;
      if (id !== undefined) seen.add(id);
      data.push(item);
    }
    if (page.data.length && before === data.length)
      throw error.network("Pagination did not advance.");
    if (!page.hasMore)
      return { object: "list", totalCount: totalCount ?? data.length, data };
    if (!page.data.length) throw error.network("Pagination did not advance.");
    const next = offset + page.data.length;
    if (!Number.isSafeInteger(next) || next <= offset)
      throw error.network("Pagination did not advance.");
    offset = next;
    url.searchParams.set("offset", String(offset));
  }
}
