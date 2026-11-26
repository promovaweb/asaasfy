/** `--version` answers before the registry, the catalog and the docs load. */
import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { manifest } from "../../src/app/manifest.ts";
import { versionJson, versionLine, versionRequest } from "../../src/cli/version.ts";

const repo = join(import.meta.dir, "..", "..");
const dirs: string[] = [];

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function temp(): string {
  const dir = mkdtempSync(join(tmpdir(), "asaasfy-version-"));
  dirs.push(dir);
  return dir;
}

test("only version flags and meta flags take the shortcut", () => {
  expect(versionRequest(["--version"])).toEqual({ json: false });
  expect(versionRequest(["-V"])).toEqual({ json: false });
  expect(versionRequest(["--version", "--json"])).toEqual({ json: true });
  expect(versionRequest(["--json", "-V", "--no-color"])).toEqual({ json: true });
  expect(versionRequest(["--version", "payments"])).toBeUndefined();
  expect(versionRequest(["payments", "list", "--version"])).toBeUndefined();
  expect(versionRequest([])).toBeUndefined();
});

test("the shortcut prints the same text and envelope as the CLI", async () => {
  expect(versionLine()).toBe(`${manifest.bin} ${manifest.version}`);
  expect(JSON.parse(versionJson()).data).toEqual({ bin: manifest.bin, version: manifest.version });

  const child = Bun.spawn(["bun", "src/main.ts", "--version", "--json"], {
    cwd: repo,
    env: { ...process.env },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, code] = await Promise.all([new Response(child.stdout).text(), child.exited]);
  expect(code).toBe(0);
  expect(JSON.parse(stdout)).toMatchObject({
    ok: true,
    command: manifest.bin,
    data: { bin: manifest.bin, version: manifest.version },
  });
});

test("--version does not load the command registry, the catalog or the docs", async () => {
  const dir = temp();
  const listing = join(dir, "loaded.txt");
  const preload = join(dir, "preload.ts");
  writeFileSync(
    preload,
    `import { writeFileSync } from "node:fs";
const loaded: string[] = [];
Bun.plugin({
  name: "track",
  setup(build) {
    build.onLoad({ filter: /\\.tsx?$/ }, async (args) => {
      loaded.push(args.path);
      const text = (await Bun.file(args.path).text()).replace(/^#![^\\n]*\\n/, "");
      return { contents: text, loader: args.path.endsWith(".tsx") ? "tsx" : "ts" };
    });
  },
});
process.on("exit", () => writeFileSync(${JSON.stringify(listing)}, loaded.join("\\n")));
`,
  );
  const child = Bun.spawn(["bun", "--preload", preload, "src/main.ts", "--version"], {
    cwd: repo,
    env: { ...process.env, ASAASFY_HOME: dir },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, code] = await Promise.all([new Response(child.stdout).text(), child.exited]);
  expect(code).toBe(0);
  expect(stdout.trim()).toBe(`${manifest.bin} ${manifest.version}`);
  const modules = readFileSync(listing, "utf8");
  expect(modules).toContain("src/cli/version.ts");
  expect(modules).not.toContain("src/cli/commands.ts");
  expect(modules).not.toContain("src/cli/index.ts");
  expect(modules).not.toContain("src/skill/index.ts");
  expect(modules).not.toContain("src/asaas/catalog.ts");
  expect(modules).not.toContain("spec/catalog.json");
});
