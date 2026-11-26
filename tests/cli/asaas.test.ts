/** Run generated fixture commands through the normal parser and executor. */
import { expect, test } from "bun:test";
import { join } from "node:path";
import { operationCommand } from "../../src/cli/commands/asaas-generated.ts";
import { parse } from "../../src/cli/parser.ts";
import { root } from "../../src/cli/commands.ts";
import { addAccount } from "../../src/asaas/accounts.ts";
import source from "../fixtures/catalog.json";
import { fixture, key } from "../asaas/fixture.ts";

test("generated commands encode paths, parse options and bodies, send multipart, and require confirmation", async () => {
  let count = 0;
  const api = fixture(async (req) => {
    count++;
    if (req.headers.get("content-type")?.startsWith("multipart")) {
      const file = (await req.formData()).get("file") as File;
      return Response.json({ name: file.name, text: await file.text() });
    }
    return Response.json({
      url: req.url,
      method: req.method,
      body: await req.text(),
      token: req.headers.get("access_token"),
    });
  });
  try {
    await addAccount("demo", key, { noVerify: true });
    async function run(command: string, ...args: string[]) {
      const op = source.operations.find((op) => op.command === command)!;
      const leaf = operationCommand(op);
      const parsed = parse({ ...root, subcommands: [leaf] }, [
        command,
        ...args,
      ]);
      return (
        await leaf.run!({
          ...parsed,
          json: true,
          interactive: false,
          stdout: () => {},
          stderr: () => {},
        })
      ).data;
    }
    const path = join(api.dir, "input.json");
    await Bun.write(path, '{"name":"from file"}');
    const data = await run(
      "update",
      "a/b",
      "--filter",
      "open",
      "--first-name",
      "ignored",
      "--body",
      "@" + path,
      "-a",
      "demo",
    );
    expect(data).toMatchObject({
      url: api.vars.ASAASFY_API_BASE + "/v3/customers/a%2Fb?filter=open",
      body: '{"name":"from file"}',
      token: "[redacted]",
    });
    expect(await run("update", "123", "--first-name", "Alice")).toMatchObject({
      body: '{"firstName":"Alice"}',
    });
    expect(await run("create", "--file", "@" + path)).toEqual({
      name: "input.json",
      text: '{"name":"from file"}',
    });
    expect(await run("delete", "123", "--dry-run")).toMatchObject({
      account: "demo",
      method: "DELETE",
    });
    await expect(run("delete", "123")).rejects.toMatchObject({
      code: 10,
      details: { method: "DELETE" },
    });
    expect(count).toBe(3);
    expect(await run("delete", "123", "--yes")).toMatchObject({
      method: "DELETE",
    });
  } finally {
    api.close();
  }
});

test("CLI routes account management, catalog discovery, stdin bodies and raw request plans", async () => {
  const api = fixture((req) =>
    Response.json({
      path: new URL(req.url).pathname,
      query: Object.fromEntries(new URL(req.url).searchParams),
      echoedKey: req.headers.get("access_token"),
    }),
  );
  async function cli(args: string[], stdin?: string) {
    const child = Bun.spawn(["bun", "src/main.ts", "--json", ...args], {
      env: { ...process.env, ...api.vars },
      stdin: stdin === undefined ? "ignore" : new Response(stdin),
      stdout: "pipe",
      stderr: "pipe",
    });
    const [stdout, stderr, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ]);
    expect(stdout + stderr).not.toContain(key);
    return { code, ...JSON.parse(stdout) };
  }
  try {
    expect(
      await cli(["accounts", "add", "demo", "--stdin"], key + "\n"),
    ).toMatchObject({ ok: true, data: { name: "demo", default: true } });
    expect(await cli(["accounts", "list"])).toMatchObject({
      data: [{ name: "demo" }],
    });
    expect(
      await cli([
        "payments",
        "list",
        "--payment-date-ge",
        "2026-11-01",
        "--date-created-le",
        "2026-11-25",
      ]),
    ).toMatchObject({
      data: {
        query: {
          "paymentDate[ge]": "2026-11-01",
          "dateCreated[le]": "2026-11-25",
        },
      },
    });
    for (const reference of [
      ["listar-clientes"],
      ["customers", "list"],
      ["customers list"],
    ]) {
      expect(await cli(["api", "describe", ...reference])).toMatchObject({
        data: {
          id: "listar-clientes",
          group: "customers",
          command: "list",
          method: "GET",
        },
      });
    }
    expect(
      await cli(
        ["api", "request", "POST", "/v3/test", "--body", "-", "--dry-run"],
        '{"value":42}',
      ),
    ).toMatchObject({
      data: { account: "demo", method: "POST", body: { value: 42 } },
    });
    expect(await cli(["api", "request", "POST", "/v3/test"])).toMatchObject({
      code: 10,
      error: { name: "CONFIRMATION_REQUIRED" },
    });
    expect(
      await cli([
        "-a",
        "demo",
        "api",
        "call",
        "listar-clientes",
        "--query",
        '{"limit":2}',
      ]),
    ).toMatchObject({ ok: true, data: { echoedKey: "[redacted]" } });
    expect(await cli(["accounts", "rename", "demo", "stage"])).toMatchObject({
      data: { name: "stage", default: true },
    });
    expect(await cli(["accounts", "test", "stage"])).toMatchObject({
      data: { verified: true },
    });
    expect(await cli(["accounts", "remove", "stage"])).toMatchObject({
      code: 10,
    });
    expect(await cli(["accounts", "remove", "stage", "--yes"])).toMatchObject({
      data: { removed: true },
    });
  } finally {
    api.close();
  }
});
