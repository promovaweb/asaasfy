/** Dynamic completion: saved account names and catalog operation ids. */
import { afterEach, expect, test } from "bun:test";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addAccount, removeAccount } from "../../src/asaas/accounts.ts";
import { completionValues } from "../../src/cli/commands/completion.ts";
import { generateCompletion, COMPLETION_SHELLS } from "../../src/cli/completion.ts";
import { root } from "../../src/cli/commands.ts";
import { fixture, key } from "../asaas/fixture.ts";

const repo = join(import.meta.dir, "..", "..");

let close: (() => void) | undefined;
afterEach(() => {
  close?.();
  close = undefined;
});

test("every generated script delegates dynamic values to __complete", () => {
  for (const shell of COMPLETION_SHELLS) {
    const script = generateCompletion(root, shell);
    expect(script).toContain("__complete");
    expect(script).toContain("accounts");
    expect(script).toContain("operations");
  }
});

for (const shell of COMPLETION_SHELLS) {
  test.skipIf(!Bun.which(shell))(`${shell} accepts the script with dynamic values`, () => {
    const result = Bun.spawnSync([shell, "-n"], { stdin: Buffer.from(generateCompletion(root, shell)) });
    expect(result.stderr.toString()).toBe("");
    expect(result.exitCode).toBe(0);
  });
}

test("account names come from the vault metadata, never the key", async () => {
  const api = fixture(() => Response.json({}));
  close = () => api.close();
  await addAccount("demo", key, { noVerify: true });
  await addAccount("loja-x", key, { noVerify: true });
  const values = completionValues("accounts");
  expect(values).toEqual(["demo", "loja-x"]);
  expect(values.join(" ")).not.toContain(key);
  removeAccount("loja-x");
});

test("operations expose the catalog ids", () => {
  const values = completionValues("operations");
  expect(values).toContain("listar-clientes");
  expect(values.length).toBeGreaterThan(100);
  expect(completionValues("nothing")).toEqual([]);
});

test("__complete prints one value per line and hides the key", async () => {
  const api = fixture(() => Response.json({}));
  close = () => api.close();
  await addAccount("demo", key, { noVerify: true });
  const child = Bun.spawn(["bun", "src/main.ts", "__complete", "accounts"], {
    cwd: repo,
    env: { ...process.env, ...api.vars, NO_COLOR: "1" },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  expect(code).toBe(0);
  expect(stdout.trim()).toBe("demo");
  expect(`${stdout}${stderr}`).not.toContain("fixture");
});

test("bash completes saved account names and operation ids through the binary", async () => {
  const api = fixture(() => Response.json({}));
  close = () => api.close();
  await addAccount("demo", key, { noVerify: true });
  const dir = mkdtempSync(join(tmpdir(), "asaasfy-bin-"));
  try {
    const wrapper = join(dir, root.name);
    writeFileSync(wrapper, `#!/bin/sh\nexec bun ${JSON.stringify(join(repo, "src/main.ts"))} "$@"\n`);
    chmodSync(wrapper, 0o755);
    const script = generateCompletion(root, "bash");
    const file = join(dir, "completion.bash");
    writeFileSync(file, script);
    const complete = (words: string[]) => {
      const result = Bun.spawnSync(
        [
          "bash",
          "-c",
          `source ${JSON.stringify(file)}\nCOMP_WORDS=(${words.join(" ")}); COMP_CWORD=${words.length - 1}; _complete_${root.name}; printf '%s\\n' "\${COMPREPLY[@]}"`,
        ],
        { env: { ...process.env, ...api.vars, PATH: `${dir}:${process.env.PATH}`, NO_COLOR: "1" } },
      );
      expect(result.stderr.toString()).toBe("");
      return result.stdout.toString().trim().split("\n").filter(Boolean);
    };
    expect(complete([root.name, "-a", "d"])).toEqual(["demo"]);
    expect(complete([root.name, "accounts", "show", "d"])).toEqual(["demo"]);
    expect(complete([root.name, "api", "describe", "listar-c"]).length).toBeGreaterThan(0);
    expect(complete([root.name, "accounts", "show", "zz"])).toEqual([]);
    expect(complete([root.name, "about", "--j"])).toEqual(["--json"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
