/** Named Asaas accounts kept in the encrypted Termfy vault. */
import type { ExitCode } from "../app/exit-codes.ts";
import { AppError, error } from "../app/errors.ts";
import {
  getCredential,
  listCredentials,
  readVault,
  setCredential,
  writeVault,
} from "../config/credentials.ts";
import { getPath, readSettings, setPath, updateSettings } from "../config/settings.ts";
import { withStorageLock } from "./storage.ts";
import { describeOperation } from "./catalog.ts";
import { request, type Environment, type Connection } from "./client.ts";

interface StoredAccount {
  apiKey: string;
  environment: Environment;
  label?: string;
  addedAt: string;
}

function slot(name: string) {
  if (!/^[a-z0-9][a-z0-9_-]{0,47}$/.test(name))
    throw error.usage(
      "Invalid account name. Use 1–48 lowercase letters, digits, underscores or hyphens, starting with a letter or digit.",
    );
  return "account." + name;
}
function names() {
  return listCredentials()
    .filter((k) => k.startsWith("account."))
    .map((k) => k.slice(8));
}
function defaultName() {
  return getPath(readSettings(), "accounts.default");
}
function writeDefault(name: string) {
  updateSettings(settings => setPath(settings, "accounts.default", name));
}
function read(name: string): StoredAccount {
  const data = getCredential(slot(name));
  try {
    const value = JSON.parse(data);
    if (
      typeof value?.apiKey !== "string" ||
      !value.apiKey ||
      !["sandbox", "production"].includes(value.environment)
    )
      throw Error();
    return value;
  } catch {
    throw error.credentials("Invalid saved Asaas account.", { name });
  }
}

/** Return only metadata unless the caller explicitly requests a local reveal. */
export function showAccount(name: string, reveal = false) {
  const { apiKey, environment, label, addedAt } = read(name);
  const prefix = apiKey.match(/^\$aact_(?:prod|hmlg)_/)?.[0] ?? "";
  const tail =
    apiKey.length >= prefix.length + 4 && apiKey.length > 4
      ? apiKey.slice(-4)
      : "";
  return {
    name,
    environment,
    label: label?.replaceAll(apiKey, "[redacted]") ?? null,
    default: name === defaultName(),
    maskedKey: prefix + "…" + tail,
    addedAt,
    ...(reveal ? { apiKey } : {}),
  };
}

/** List public account metadata. */
export function listAccounts() {
  return names().map((name) => showAccount(name));
}

/** Resolve an explicit name, environment override, default or sole account. */
export function resolveAccount(explicit?: string): Connection {
  const known = names();
  const name =
    explicit ||
    process.env.ASAASFY_ACCOUNT ||
    defaultName() ||
    (known.length === 1 && known[0]);
  if (typeof name !== "string" || !known.includes(name))
    throw error.usage(
      "Select an available account with --account. Accounts: " +
        (known.join(", ") || "(none)"),
      { accounts: known },
    );
  const { environment, apiKey } = read(name);
  return { name, environment, apiKey };
}

async function verify(account: Connection) {
  const data = await request(account, {
    method: "GET",
    path: "/v3/myAccount/commercialInfo",
  });
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    "contentBase64" in data
  )
    throw error.network("Expected a commercial information object.");
}

/** Probe the authenticated commercial information endpoint. */
export async function testAccount(name?: string) {
  const account = resolveAccount(name);
  await verify(account);
  return {
    name: account.name,
    environment: account.environment,
    verified: true,
  };
}

/** Verify a new credential before saving it and selecting the first default. */
export async function addAccount(
  name: string,
  apiKey: string,
  options: {
    environment?: string;
    label?: string;
    default?: boolean;
    force?: boolean;
    noVerify?: boolean;
  } = {},
) {
  const key = slot(name);
  if (!apiKey || /[\r\n]/.test(apiKey))
    throw error.usage("Expected a single non-empty API key.");
  const inferred = apiKey.startsWith("$aact_prod_")
    ? "production"
    : apiKey.startsWith("$aact_hmlg_")
      ? "sandbox"
      : undefined;
  if (options.environment && inferred && options.environment !== inferred)
    throw error.usage("The key prefix contradicts the selected environment.");
  const environment = options.environment ?? inferred;
  if (environment !== "sandbox" && environment !== "production")
    throw error.usage("Specify --environment production or sandbox.");
  if (!options.force && names().includes(name))
    throw error.usage("Account already exists. Use --force to replace it.");
  if (!options.noVerify) await verify({ name, apiKey, environment });
  return withStorageLock(() => {
    const known = names();
    if (!options.force && known.includes(name))
      throw error.usage("Account already exists.");
    setCredential(
      key,
      JSON.stringify({
        apiKey,
        environment,
        label: options.label,
        addedAt: new Date().toISOString(),
      }),
    );
    if (!known.length || options.default) writeDefault(name);
    return showAccount(name);
  });
}

/** Select a saved account as default. */
export function useAccount(name: string) {
  return withStorageLock(() => {
    read(name);
    writeDefault(name);
    return showAccount(name);
  });
}

/** Rename the vault entry and preserve the default selection. */
export function renameAccount(from: string, to: string) {
  return withStorageLock(() => {
    const vault = readVault();
    const source = slot(from),
      target = slot(to);
    if (!vault[source])
      throw error.notFound("Account not found.", { name: from });
    if (vault[target]) throw error.usage("Destination account already exists.");
    vault[target] = vault[source];
    delete vault[source];
    writeVault(vault);
    if (defaultName() === from) writeDefault(to);
    return showAccount(to);
  });
}

/** Delete an account and clear a matching default. */
export function removeAccount(name: string) {
  return withStorageLock(() => {
    const vault = readVault();
    const key = slot(name);
    if (!vault[key]) throw error.notFound("Account not found.", { name });
    delete vault[key];
    writeVault(vault);
    if (defaultName() === name) writeDefault("");
    return { name, removed: true };
  });
}

/** Collect the five independent sections of an account overview. */
export async function getAccountInfo(name?: string) {
  const account = resolveAccount(name);
  const sections = {
    commercialInfo: "recuperar-dados-comerciais",
    balance: "recuperar-saldo-da-conta",
    status: "consultar-situacao-cadastral-da-conta",
    walletId: "recuperar-walletid",
    fees: "recuperar-taxas-da-conta",
  };
  const errors: Record<
    string,
    { code: ExitCode; name: string; message: string }
  > = {};
  async function section(key: keyof typeof sections) {
    try {
      return await request(account, {
        method: "GET",
        path: describeOperation(sections[key]).path,
      });
    } catch (cause) {
      if (!(cause instanceof AppError)) throw cause;
      const { name, message } = cause.toJSON();
      errors[key] = { code: cause.code, name, message };
      return null;
    }
  }
  const [commercialInfo, balance, status, wallets, fees] = await Promise.all(
    (Object.keys(sections) as (keyof typeof sections)[]).map(section),
  );
  const walletId =
    (wallets as { data?: { id?: string }[] } | null)?.data?.[0]?.id ?? null;
  return {
    name: account.name,
    environment: account.environment,
    commercialInfo,
    balance,
    status,
    walletId,
    fees,
    errors,
  };
}

/** Preserve the CLI failure code if every section failed. */
export async function accountInfo(name?: string) {
  const overview = await getAccountInfo(name);
  const failures = Object.values(overview.errors);
  if (failures.length === 5)
    throw new AppError(
      failures[0]!.code,
      "All account sections failed.",
      overview,
    );
  return overview;
}

/** Check the destination before requesting a one-time credential. */
export function validateSubaccountName(name: string) {
  slot(name);
  if (names().includes(name))
    throw error.usage("Destination account already exists.");
}

/** Store a newly issued key and return only public account metadata. */
export async function saveSubaccountKey(
  response: unknown,
  name: string,
  options?: { environment?: Environment },
) {
  if (
    !response ||
    typeof response !== "object" ||
    !("apiKey" in response) ||
    typeof response.apiKey !== "string"
  )
    throw error.credentials(
      "Subaccount creation succeeded without a usable API key. Check the subaccount before retrying.",
    );
  try {
    const account = await addAccount(name, response.apiKey, {
      environment: options?.environment,
      noVerify: true,
    });
    return { saved: true, account };
  } catch {
    throw error.credentials(
      "Subaccount created, but its key could not be saved. Check the subaccount before retrying.",
    );
  }
}
