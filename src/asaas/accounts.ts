/** Named Asaas accounts kept in the encrypted Termfy vault. */
import { error } from "../app/errors.ts";
import {
  getCredential,
  listCredentials,
  readVault,
  setCredential,
  writeVault,
} from "../config/credentials.ts";
import {
  getPath,
  readSettings,
  setPath,
  writeSettings,
} from "../config/settings.ts";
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
  const settings = readSettings();
  setPath(settings, "accounts.default", name);
  writeSettings(settings);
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

/** Probe the authenticated commercial information endpoint. */
export async function testAccount(name?: string) {
  const account = resolveAccount(name);
  await request(account, {
    method: "GET",
    path: "/v3/myAccount/commercialInfo",
  });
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
  const environment =
    options.environment ??
    (apiKey.startsWith("$aact_prod_")
      ? "production"
      : apiKey.startsWith("$aact_hmlg_")
        ? "sandbox"
        : undefined);
  if (environment !== "sandbox" && environment !== "production")
    throw error.usage("Specify --environment production or sandbox.");
  if (!options.force && names().includes(name))
    throw error.usage("Account already exists. Use --force to replace it.");
  if (!options.noVerify)
    await request(
      { name, apiKey, environment },
      { method: "GET", path: "/v3/myAccount/commercialInfo" },
    );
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
}

/** Select a saved account as default. */
export function useAccount(name: string) {
  read(name);
  writeDefault(name);
  return showAccount(name);
}

/** Rename the vault entry and preserve the default selection. */
export function renameAccount(from: string, to: string) {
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
}

/** Delete an account and clear a matching default. */
export function removeAccount(name: string) {
  const vault = readVault();
  const key = slot(name);
  if (!vault[key]) throw error.notFound("Account not found.", { name });
  delete vault[key];
  writeVault(vault);
  if (defaultName() === name) writeDefault("");
  return { name, removed: true };
}

/** Collect the five independent sections of an account overview. */
export async function accountInfo(name?: string) {
  const account = resolveAccount(name);
  const sections = {
    commercialInfo: "recuperar-dados-comerciais",
    balance: "recuperar-saldo-da-conta",
    status: "consultar-situacao-cadastral-da-conta",
    walletId: "recuperar-walletid",
    fees: "recuperar-taxas-da-conta",
  };
  const [commercialInfo, balance, status, wallets, fees] = await Promise.all(
    Object.values(sections).map((id) =>
      request(account, { method: "GET", path: describeOperation(id).path }),
    ),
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
  };
}
