/**
 * Stable CLI names, public aliases and the confirmation invariant.
 *
 * `spec/names.json` is written on the first sync and edited by hand after
 * that, so it carries four kinds of information: one entry per operationId
 * (`names`), retired operationIds kept as public aliases (`aliases`),
 * operations allowed to break the confirmation invariant
 * (`confirmExceptions`) and merge notices already reviewed
 * (`acceptedWarnings`). Everything here is pure data: no network, no files.
 */

/** CLI identity of one catalog operation. */
export interface Name {
  group: string;
  command: string;
  confirm: boolean;
}

/** Retired operationId pointing at the operation that replaced it. */
export interface Alias {
  id: string;
  group: string;
  /** Old CLI command, or null when it never differed from the canonical one. */
  command: string | null;
}

export type Names = Record<string, Name>;
export type Aliases = Record<string, Alias>;

/** Contents of `spec/names.json`. */
export interface NamesFile {
  names: Names;
  aliases: Aliases;
  confirmExceptions: string[];
  acceptedWarnings: string[];
}

/** Empty file used when the project has no names yet. */
export function emptyNames(): NamesFile {
  return { names: {}, aliases: {}, confirmExceptions: [], acceptedWarnings: [] };
}

function kebab(word: string) {
  return word.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

const cliName = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const moneyPrefix =
  /^\/v3\/(?:transfers|anticipations|mobilePhoneRecharges|bill)(?:\/|$)/;
const moneySuffix =
  /\/(?:cancel|refund|pay|payWithCard|payWithCreditCard|captureAuthorizedPayment|receiveInCash|undoReceivedInCash|anticipate|finish|retries)\/?$/;

/**
 * Tell whether an operation moves money, reverts value or erases data.
 *
 * The rule is a floor, not an equality: an operation may require
 * confirmation for another reason (paid credit bureau query, sandbox
 * charge confirmation) and keeps `confirm: true` by hand.
 */
export function requiresConfirmation(method: string, path: string) {
  if (method === "DELETE") return true;
  if (method === "GET") return false;
  return (
    (moneyPrefix.test(path) && !path.endsWith("/simulate")) ||
    moneySuffix.test(path)
  );
}

/** Derive defaults for previously unseen operations from their HTTP contract. */
export function suggest(method: string, path: string): Name {
  const [resource, ...segments] = path
    .replace(/^\/v3\//, "")
    .split("/")
    .filter(Boolean);
  const sub = segments.filter((x) => !x.startsWith("{")).map(kebab);
  const item = segments.at(-1)?.startsWith("{");
  const verbs: Record<string, string> = {
    GET: item ? "get" : "list",
    POST: item ? "update" : "create",
    PUT: "update",
    PATCH: "update",
    DELETE: "delete",
  };
  const command =
    method === "POST" && sub.at(-1) === "restore"
      ? "restore"
      : [...sub, verbs[method]].join("-");
  return {
    group: kebab(resource!),
    command,
    confirm: requiresConfirmation(method, path),
  };
}

function isName(value: unknown): value is Name {
  if (!value || typeof value !== "object") return false;
  const name = value as Name;
  return (
    typeof name.group === "string" &&
    typeof name.command === "string" &&
    typeof name.confirm === "boolean"
  );
}

function isAlias(value: unknown): value is Alias {
  if (!value || typeof value !== "object") return false;
  const alias = value as Alias;
  return (
    typeof alias.id === "string" &&
    typeof alias.group === "string" &&
    (alias.command === null || typeof alias.command === "string")
  );
}

function stringList(value: unknown, field: string) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string"))
    throw new Error(`Invalid ${field} in spec/names.json`);
  return value as string[];
}

/**
 * Read `spec/names.json`.
 *
 * The file is one flat map of operationId to name, plus three reserved keys
 * (`aliases`, `confirmExceptions`, `acceptedWarnings`). A nested
 * `{ names: {...} }` file is also accepted, so an early version of this
 * script keeps working.
 */
export function readNames(raw: unknown): NamesFile {
  const value = (raw ?? {}) as Record<string, unknown>;
  const file = emptyNames();
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid spec/names.json");
  const nested =
    "names" in value &&
    !!value.names &&
    typeof value.names === "object" &&
    !Array.isArray(value.names);
  const entriesSource = nested
    ? (value.names as Record<string, unknown>)
    : value;
  for (const [id, name] of Object.entries(entriesSource)) {
    if (
      !nested &&
      (id === "aliases" ||
        id === "confirmExceptions" ||
        id === "acceptedWarnings")
    )
      continue;
    if (!isName(name)) throw new Error("Invalid name for " + id);
    file.names[id] = name;
  }
  for (const [id, alias] of Object.entries(
    (value.aliases as Record<string, unknown>) ?? {},
  ))
    if (!isAlias(alias)) throw new Error("Invalid alias for " + id);
    else file.aliases[id] = alias;
  file.confirmExceptions = stringList(
    value.confirmExceptions,
    "confirmExceptions",
  );
  file.acceptedWarnings = stringList(value.acceptedWarnings, "acceptedWarnings");
  return file;
}

/** Serialize the file in the flat shape a person edits by hand. */
export function serializeNames(file: NamesFile) {
  return {
    ...file.names,
    aliases: file.aliases,
    confirmExceptions: file.confirmExceptions,
    acceptedWarnings: file.acceptedWarnings,
  };
}

/**
 * Validate names, aliases and confirmation for the operations of this run.
 *
 * Collisions and malformed names stop the sync before any file is written,
 * because the CLI tree, the MCP enum and the TUI explorer would be ambiguous.
 */
export function validateNames(file: NamesFile, active: string[]) {
  const used = new Map<string, string>();
  const ids = new Set(active);
  for (const id of active) {
    const name = file.names[id];
    if (!name)
      throw new Error(
        `Missing name for ${id}. Add it to spec/names.json or delete the entry.`,
      );
    for (const value of [name.group, name.command])
      if (!cliName.test(value)) throw new Error("Invalid CLI name: " + id);
    if (typeof name.confirm !== "boolean")
      throw new Error("Invalid confirm: " + id);
    const key = name.group + " " + name.command;
    if (used.has(key))
      throw new Error(
        `Name collision: ${key} (${id}, ${used.get(key)}). Edit spec/names.json.`,
      );
    used.set(key, id);
  }
  for (const [retired, alias] of Object.entries(file.aliases)) {
    if (ids.has(retired))
      throw new Error(
        `Alias ${retired} is now an active operation. Remove it from aliases in spec/names.json.`,
      );
    if (!ids.has(alias.id))
      throw new Error(`Alias ${retired} points at unknown operation ${alias.id}.`);
    if (!cliName.test(alias.group)) throw new Error("Invalid alias name: " + retired);
    if (alias.command === null) continue;
    if (!cliName.test(alias.command))
      throw new Error("Invalid alias name: " + retired);
    const key = alias.group + " " + alias.command;
    if (used.has(key))
      throw new Error(
        `Alias collision: ${key} (${retired}, ${used.get(key)}). Edit spec/names.json.`,
      );
    used.set(key, retired);
  }
  for (const id of file.confirmExceptions)
    if (!ids.has(id))
      throw new Error(
        `confirmExceptions lists unknown operation ${id}. Remove it from spec/names.json.`,
      );
}

/**
 * List operations that break the confirmation invariant.
 *
 * `requiresConfirmation` is the floor: a money route without `confirm: true`
 * would reach the API from the CLI and the MCP without the plan. A reviewed
 * exception lives in `confirmExceptions`, never in code.
 */
export function confirmationViolations(
  operations: { id: string; method: string; path: string; confirm: boolean }[],
  exceptions: string[],
) {
  const allowed = new Set(exceptions);
  return operations
    .filter(
      (op) =>
        requiresConfirmation(op.method, op.path) &&
        !op.confirm &&
        !allowed.has(op.id),
    )
    .map((op) => `${op.method} ${op.path} (${op.id})`);
}
