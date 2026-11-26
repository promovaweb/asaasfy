/** Synchronizes the Asaas reference, or checks every managed artifact without writing. */
import { join } from "node:path";
import { unlink, rename } from "node:fs/promises";
import { download, reader } from "./sync/fetch";
import { merge } from "./sync/merge";
import { render } from "./sync/render-references";
import type { Names } from "./sync/names";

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

/** Generate a complete snapshot before comparing or replacing managed files. */
export async function sync(
  root: string,
  check: boolean,
  refresh: boolean,
  read = reader(root, refresh, check),
) {
  const pages = await download(read);
  const model = merge(pages, await load<Names>(root, "spec/names.json", {}));
  const files = render(model);
  const { catalog, guides, warnings } = model;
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
    changes,
    warnings,
    confirmed,
    groupPages: model.groupPages,
    baseline,
    snapshot,
  };
  files.set("spec/catalog.json", json(catalog));
  files.set("spec/names.json", json(model.names));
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
  files.set("spec/CHANGES.md", log.join("\n\n") + "\n");
  const stale = [];
  for (const dir of ["api", "guias"]) {
    const pattern = "skills/asaasfy/references/" + dir + "/*.md";
    for await (const path of new Bun.Glob(pattern).scan(root))
      if (!files.has(path)) stale.push(path);
  }
  const changed = [];
  for (const [path, body] of files) {
    const file = Bun.file(join(root, path));
    if ((await file.exists()) && (await file.text()) === body) continue;
    changed.push(path);
    if (!check) {
      const temp = file.name + "." + crypto.randomUUID();
      await Bun.write(temp, body);
      await rename(temp, join(root, path));
    }
  }
  if (!check) for (const path of stale) await unlink(join(root, path));
  const diff = [...changed, ...stale];
  const summary = (d: ReturnType<typeof delta>) =>
    `+${d.added.length} -${d.removed.length} ~${d.changed.length}`;
  console.log(
    `${catalog.operations.length} operations (${summary(delta(last.snapshot.operations, snapshot.operations))}), ${catalog.groups.length} groups, ${guides.length} guides (${summary(delta(last.snapshot.guides, snapshot.guides))}), ${warnings.length} merge warnings, ${diff.length} file differences.`,
  );
  if (check && diff.length) console.log(diff.join("\n"));
  return check && diff.length ? 1 : 0;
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
