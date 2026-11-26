/** Assigns stable CLI names and checks uniqueness before rendering any files. */
export interface Name {
  group: string;
  command: string;
  confirm: boolean;
}
export type Names = Record<string, Name>;

function kebab(word: string) {
  return word.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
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
  const money =
    (/^\/v3\/(?:transfers|anticipations|mobilePhoneRecharges|bill)(?:\/|$)/.test(
      path,
    ) &&
      !path.endsWith("/simulate")) ||
    /\/(?:refund|pay|payWithCard|payWithCreditCard|captureAuthorizedPayment|receiveInCash|undoReceivedInCash|finish|retries)\/?$/.test(
      path,
    );
  return {
    group: kebab(resource!),
    command,
    confirm: method === "DELETE" || (method !== "GET" && money),
  };
}

/** Validate editable names, including accidental collisions in the active surface. */
export function validateNames(names: Names, active: string[]) {
  const used = new Map<string, string>();
  for (const id of active) {
    const name = names[id]!;
    for (const value of [name.group, name.command])
      if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value))
        throw new Error("Invalid CLI name: " + id);
    if (typeof name.confirm !== "boolean")
      throw new Error("Invalid confirm: " + id);
    const key = name.group + " " + name.command;
    if (used.has(key))
      throw new Error(
        `Name collision: ${key} (${id}, ${used.get(key)}). Edit spec/names.json.`,
      );
    used.set(key, id);
  }
}
