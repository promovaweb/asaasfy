/** Exercises the production parser, merge, renderer and CLI using only offline fixtures. */
import { existsSync } from "node:fs";
import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";
import { download, referenceIndex, guideIndex } from "../../scripts/sync/fetch";
import { indexPages } from "../../scripts/sync/llms";
import { merge } from "../../scripts/sync/merge";
import { readNames } from "../../scripts/sync/names";
import { parsePage } from "../../scripts/sync/page";

const directory = join(import.meta.dir, "../fixtures/sync");
const read = (url: string) =>
  Bun.file(
    join(
      directory,
      url === referenceIndex
        ? "reference.txt"
        : url === guideIndex
          ? "guides.txt"
          : basename(url),
    ),
  ).text();

test("linked and unlinked ancestors retain index order", async () => {
  expect(indexPages(await read(guideIndex))[0]?.ancestors).toEqual([
    "Integração",
    "Clientes",
  ]);
  expect(indexPages(await read(referenceIndex))[1]?.ancestors).toEqual([
    "Clientes",
  ]);
});

test("OpenAPI extraction preserves callout titles and resolves ReadMe links", async () => {
  const url = "https://docs.asaas.com/reference/criar.md";
  const page = parsePage(await read(url), url);
  expect(page.description).toContain(
    "> **Cadastro**\n>\n> Consulte [o guia](https://docs.asaas.com/docs/cadastro).",
  );
  expect(page.definition?.paths["/v3/customers"]?.post?.operationId).toBe(
    "criar",
  );
  expect(parsePage("# Clientes", url).definition).toBeNull();
  expect(() => parsePage("# OpenAPI definition\nbroken", url)).toThrow();
});

test("merge keeps the first conflicting schema and existing names, and rejects collisions", async () => {
  const pages = await download(read);
  const saved = { group: "customers", command: "register", confirm: true };
  const model = merge(pages, readNames({ criar: saved }));
  expect(model.names.names.criar).toEqual(saved);
  expect(model.names.names.consultar?.command).toBe("get");
  expect(model.warnings).toHaveLength(1);
  expect(model.warnings[0]).toStartWith("Conflicting schema Customer");
  expect(model.openapi.components.schemas.Customer?.required).toEqual([
    "address",
  ]);
  expect(model.openapi.tags).toHaveLength(1);
  expect(model.groupPages).toHaveLength(1);
  expect(model.bodyFields.get("criar")?.map((f) => f.name)).toEqual([
    "address",
    "address.street",
  ]);
  expect(() =>
    merge(pages, readNames({ criar: { ...saved, command: "get" } })),
  ).toThrow("collision");
});

test("cached CLI checks do not write, detect drift and prune removed generated pages on sync", async () => {
  const root = await mkdtemp(join(tmpdir(), "asaas-sync-"));
  const cli = join(import.meta.dir, "../../scripts/sync-asaas.ts");
  const run = (...args: string[]) =>
    Bun.spawnSync([process.execPath, cli, ...args], {
      cwd: root,
      env: { ...process.env, HTTPS_PROXY: "http://127.0.0.1:1" },
    });
  try {
    for (const url of [
      referenceIndex,
      guideIndex,
      ...[
        ...indexPages(await read(referenceIndex)),
        ...indexPages(await read(guideIndex)),
      ].map((p) => p.url),
    ])
      await Bun.write(
        join(root, ".cache/asaas-docs", new URL(url).pathname),
        await read(url),
      );
    const catalog = Bun.file(join(root, "spec/catalog.json"));
    expect(run("--check").exitCode).toBe(1);
    expect(await catalog.exists()).toBe(false);
    expect(run().exitCode).toBe(0);
    // The fixture documents Customer twice with different shapes, so the first
    // run reports a new warning and the check keeps failing until it is
    // reviewed and listed as accepted.
    const first = await Bun.file(join(root, "spec/sync-report.json")).json();
    expect(first.warnings).toHaveLength(1);
    expect(run("--check").exitCode).toBe(1);
    const namesFile = await Bun.file(join(root, "spec/names.json")).json();
    await Bun.write(
      join(root, "spec/names.json"),
      JSON.stringify({ ...namesFile, acceptedWarnings: first.warnings }, null, 2) + "\n",
    );
    expect(run().exitCode).toBe(0);
    const report = await Bun.file(join(root, "spec/sync-report.json")).text();
    expect((await Bun.file(join(root, "spec/sync-report.json")).json()).accepted).toEqual(
      first.warnings,
    );
    expect(run("--check").exitCode).toBe(0);
    expect(await Bun.file(join(root, "spec/sync-report.json")).text()).toBe(
      report,
    );
    const stale = Bun.file(
      join(root, "skills/asaasfy/references/guias/removed.md"),
    );
    await Bun.write(stale, "stale");
    const guide = Bun.file(join(root, ".cache/asaas-docs/docs/cadastro.md"));
    await Bun.write(guide, (await guide.text()) + "\nMudança.\n");
    expect(run("--check").exitCode).toBe(1);
    expect(existsSync(stale.name!)).toBe(true);
    expect(run().exitCode).toBe(0);
    expect(existsSync(stale.name!)).toBe(false);
    expect(
      (await Bun.file(join(root, "spec/sync-report.json")).json()).changes
        .guides.changed,
    ).toEqual(["cadastro"]);
    expect(run("--check").exitCode).toBe(0);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("refresh retries rate limits and server failures, and checks leave cached bytes intact", async () => {
  const { reader } = await import("../../scripts/sync/fetch");
  const root = await mkdtemp(join(tmpdir(), "asaas-fetch-"));
  const url = "https://docs.asaas.com/docs/cadastro.md";
  const file = join(root, ".cache/asaas-docs/docs/cadastro.md");
  const responses = [429, 503, 200];
  const delays: number[] = [];
  const request = async () =>
    new Response("fresh", { status: responses.shift()! });
  try {
    await Bun.write(file, "old");
    expect(await reader(root, false, false, request)(url)).toBe("old");
    expect(
      await reader(root, true, true, request, async (ms) => {
        delays.push(ms);
      })(url),
    ).toBe("fresh");
    expect(delays).toEqual([1000, 2000]);
    expect(await Bun.file(file).text()).toBe("old");
    const failures = [500, 502, 503];
    await expect(
      reader(
        root,
        true,
        false,
        async () => new Response(null, { status: failures.shift()! }),
        async () => {},
      )(url),
    ).rejects.toThrow("HTTP 503");
    expect(await Bun.file(file).text()).toBe("old");
    expect(
      await reader(root, true, false, async () => new Response("new"))(url),
    ).toBe("new");
    expect(await Bun.file(file).text()).toBe("new");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("download keeps source order with at most six concurrent page requests", async () => {
  let active = 0;
  let peak = 0;
  const pages = await download(async (url) => {
    if (url === referenceIndex)
      return Array.from(
        { length: 12 },
        (_, i) =>
          "- [Page " + i + "](https://docs.asaas.com/reference/p" + i + ".md)",
      ).join("\n");
    if (url === guideIndex) return read(url);
    active++;
    peak = Math.max(peak, active);
    await Bun.sleep(2);
    active--;
    return url;
  });
  expect(peak).toBe(6);
  expect(pages.map((p) => p.title)).toEqual([
    ...Array.from({ length: 12 }, (_, i) => "Page " + i),
    "Cadastro",
  ]);
});
