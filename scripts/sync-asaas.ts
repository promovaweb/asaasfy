/**
 * Synchronizes the Asaas reference, or checks every managed artifact without
 * writing.
 *
 * The script generates a complete snapshot in memory, then compares or
 * replaces the managed files. A failure while downloading leaves the last
 * valid snapshot alone and records a partial report with `status: "failed"`,
 * so the next successful run still knows what changed.
 */
import { dirname, join } from "node:path";
import { mkdir, rename, unlink } from "node:fs/promises";
import { download, reader } from "./sync/fetch";
import { merge } from "./sync/merge";
import { render } from "./sync/render-references";
import { readNames, serializeNames } from "./sync/names";

import { json } from "./sync/json";

type Fingerprints = Record<string, string>;
type Snapshot = { operations: Fingerprints; guides: Fingerprints };

const digest = (value: unknown) =>
  new Bun.CryptoHasher("sha256").update(json(value)).digest("hex");

function delta(old: Fingerprints, current: Fingerprints) {
  return {
    added: Object.keys(current).filter((k) => !(k in old)),
    removed: Object.keys(old).filter((k) => !(k in current)),
    changed: Object.keys(current).filter(
      (k) => k in old && current[k] !== old[k],
    ),
  };
}

async function load<T>(root: string, path: string, fallback: T): Promise<T> {
  const file = Bun.file(join(root, path));
  return (await file.exists()) ? file.json() : fallback;
}

/** Replace a managed file through a temporary file in the same directory. */
async function write(root: string, path: string, body: string) {
  const file = join(root, path);
  const temp = file + "." + crypto.randomUUID();
  await mkdir(dirname(file), { recursive: true });
  await Bun.write(temp, body);
  await rename(temp, file);
}

const summary = (d: ReturnType<typeof delta>) =>
  `+${d.added.length} -${d.removed.length} ~${d.changed.length}`;

/** Record a failed attempt without touching the last valid snapshot. */
async function fail(root: string, check: boolean, cause: unknown) {
  const message = cause instanceof Error ? cause.message : String(cause);
  console.error("sync: failed: " + message);
  if (check) return 1;
  const previous = await load<Record<string, unknown>>(
    root,
    "spec/sync-report.json",
    {},
  );
  const report = {
    ...previous,
    status: "failed",
    failedAt: new Date().toISOString(),
    error: { message },
  };
  await write(root, "spec/sync-report.json", json(report));
  console.error(
    "sync: partial report written to spec/sync-report.json; the last valid snapshot was kept.",
  );
  return 1;
}

/** Generate a complete snapshot before comparing or replacing managed files. */
export async function sync(
  root: string,
  check: boolean,
  refresh: boolean,
  read = reader(root, refresh, check),
) {
  try {
    return await run(root, check, read);
  } catch (cause) {
    return await fail(root, check, cause);
  }
}

async function run(
  root: string,
  check: boolean,
  read: (url: string) => Promise<string>,
) {
  const pages = await download(read);
  const names = readNames(await load<unknown>(root, "spec/names.json", {}));
  const model = merge(pages, names);
  const files = render(model);
  const { catalog, guides, warnings, accepted, staleAccepted, duplicates } =
    model;
  const snapshot: Snapshot = {
    operations: Object.fromEntries(
      catalog.operations.map((op) => [
        op.id,
        digest([op, model.contractHashes.get(op.id)]),
      ]),
    ),
    guides: Object.fromEntries(guides.map((g) => [g.slug, digest(g)])),
  };
  const empty: Snapshot = { operations: {}, guides: {} };
  const last = await load(root, "spec/sync-report.json", {
    baseline: empty,
    snapshot: empty,
  });
  const baseline =
    json(snapshot) === json(last.snapshot) ? last.baseline : last.snapshot;
  const changes = {
    operations: delta(baseline.operations, snapshot.operations),
    guides: delta(baseline.guides, snapshot.guides),
  };
  const confirmed = catalog.operations
    .filter((o) => o.confirm)
    .map((o) => o.id);
  const report = {
    status: "ok",
    aliases: catalog.aliases,
    changes,
    warnings,
    accepted,
    staleAccepted,
    duplicates,
    pagination: model.pagination,
    confirmed,
    groupPages: model.groupPages,
    baseline,
    snapshot,
  };
  files.set("spec/catalog.json", json(catalog));
  files.set("spec/names.json", json(serializeNames(model.names)));
  files.set("spec/asaas-openapi.json", json(model.openapi));
  files.set("spec/sync-report.json", json(report));
  const log = ["# Alterações na documentação do Asaas"];
  for (const [label, change] of [
    ["Operações", changes.operations],
    ["Guias", changes.guides],
  ] as const) {
    log.push("## " + label);
    for (const [title, ids] of [
      ["Adições", change.added],
      ["Remoções", change.removed],
      ["Modificações", change.changed],
    ] as const)
      log.push(
        "### " + title,
        ids.length ? ids.map((id) => "- " + id).join("\n") : "Nenhuma.",
      );
  }
  const aliasRows = Object.entries(catalog.aliases).map(
    ([retired, alias]) =>
      "- " +
      retired +
      " → " +
      (alias.command
        ? alias.group + " " + alias.command + " (" + alias.id + ")"
        : alias.id + " (só o id)"),
  );
  log.push("## Aliases", aliasRows.length ? aliasRows.join("\n") : "Nenhum.");
  files.set("spec/CHANGES.md", log.join("\n\n") + "\n");
  const stale: string[] = [];
  for (const dir of ["api", "guias"]) {
    const pattern = "skills/asaasfy/references/" + dir + "/*.md";
    for await (const path of new Bun.Glob(pattern).scan(root))
      if (!files.has(path)) stale.push(path);
  }
  const changed: string[] = [];
  for (const [path, body] of files) {
    const file = Bun.file(join(root, path));
    if ((await file.exists()) && (await file.text()) === body) continue;
    changed.push(path);
    if (!check) await write(root, path, body);
  }
  if (!check) for (const path of stale) await unlink(join(root, path));
  const diff = [...changed, ...stale];
  console.log(
    `${catalog.operations.length} operations (${summary(delta(last.snapshot.operations, snapshot.operations))}), ` +
      `${catalog.groups.length} groups, ` +
      `${guides.length} guides (${summary(delta(last.snapshot.guides, snapshot.guides))}), ` +
      `${Object.keys(catalog.aliases).length} aliases, ${duplicates.length} duplicate routes, ` +
      `${warnings.length} new merge warnings, ${accepted.length} accepted, ` +
      `${diff.length} file differences.`,
  );
  if (warnings.length) {
    console.log(
      "New merge warnings (review one, then list it in spec/names.json acceptedWarnings):",
    );
    console.log(warnings.map((w) => "- " + w).join("\n"));
  }
  if (staleAccepted.length) {
    console.log(
      "Accepted warnings that no longer occur (remove them from spec/names.json):",
    );
    console.log(staleAccepted.map((w) => "- " + w).join("\n"));
  }
  if (check && diff.length) console.log(diff.join("\n"));
  return check && (diff.length > 0 || warnings.length > 0) ? 1 : 0;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.some((arg) => !["--", "--check", "--refresh"].includes(arg)))
    throw new Error("Unknown sync argument");
  process.exitCode = await sync(
    process.cwd(),
    args.includes("--check"),
    args.includes("--refresh"),
  );
}
