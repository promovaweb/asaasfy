/** Regression coverage for account storage and authenticated requests. */
import { expect, test } from "bun:test";
import { existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import {
  addAccount,
  accountInfo,
  listAccounts,
  resolveAccount,
} from "../../src/asaas/accounts.ts";
import { request } from "../../src/asaas/client.ts";
import { executeOperation } from "../../src/asaas/execute.ts";
import { describeOperation } from "../../src/asaas/catalog.ts";
import { vaultStatus } from "../../src/config/credentials.ts";
import { paths } from "../../src/config/paths.ts";
import { getPath, readSettings } from "../../src/config/settings.ts";
import { withStorageLock } from "../../src/asaas/storage.ts";
import { fixture, key } from "./fixture.ts";

test("request guards reject unsafe origins, diagnostic output and malformed successful JSON", async () => {
  let calls = 0;
  const api = fixture(() => {
    calls++;
    return new Response("{", {
      headers: { "Content-Type": "application/json" },
    });
  });
  const input = { method: "GET", path: "/" };
  const account = {
    name: "demo",
    environment: "sandbox" as const,
    apiKey: key,
  };
  const previous = process.env.BUN_CONFIG_VERBOSE_FETCH;
  try {
    process.env.ASAASFY_API_BASE = "http://example.invalid";
    await expect(request(account, { ...input, dryRun: true })).rejects.toThrow(
      "ASAASFY_API_BASE",
    );
    process.env.ASAASFY_API_BASE = api.vars.ASAASFY_API_BASE;
    process.env.BUN_CONFIG_VERBOSE_FETCH = "1";
    await expect(request(account, input)).rejects.toThrow(
      "BUN_CONFIG_VERBOSE_FETCH",
    );
    expect(calls).toBe(0);
    delete process.env.BUN_CONFIG_VERBOSE_FETCH;
    await expect(addAccount("new", key)).rejects.toThrow("JSON");
    expect(listAccounts()).toHaveLength(0);
    await expect(
      addAccount("bad", key, { environment: "production", noVerify: true }),
    ).rejects.toThrow("prefix");
  } finally {
    if (previous === undefined) delete process.env.BUN_CONFIG_VERBOSE_FETCH;
    else process.env.BUN_CONFIG_VERBOSE_FETCH = previous;
    api.close();
  }
});

test("plans and confirmations hide sensitive query and body values", async () => {
  const api = fixture(() => Response.json({}));
  try {
    await addAccount("demo", key, { noVerify: true });
    const input = {
      method: "POST",
      path: "/v3/test?password=private-marker",
      query: { creditCardToken: "private-marker" },
      body: {
        creditCard: { number: "private-marker" },
        creditCardHolderInfo: { cpfCnpj: "private-marker" },
      },
    };
    const account = resolveAccount();
    expect(
      JSON.stringify(await request(account, { ...input, dryRun: true })),
    ).not.toContain("private-marker");
    const failure = await request(account, {
      ...input,
      confirmRequired: true,
    }).catch((e) => e);
    expect(JSON.stringify(failure)).not.toContain("private-marker");
  } finally {
    api.close();
  }
});

test("validation lists required, enum and type problems before planning", async () => {
  const api = fixture(() => Response.json({}));
  try {
    await addAccount("demo", key, { noVerify: true });
    await expect(
      Promise.resolve().then(() =>
        executeOperation(describeOperation("payments create"), {
          dryRun: true,
          body: { billingType: "INVALID", split: 4 },
        }),
      ),
    ).rejects.toMatchObject({
      code: 12,
      details: {
        problems: expect.arrayContaining([
          expect.stringContaining("customer"),
          expect.stringContaining("billingType"),
          expect.stringContaining("split"),
        ]),
      },
    });
  } finally {
    api.close();
  }
});

test("pagination fails when the second page contains only seen ids", async () => {
  let calls = 0;
  const api = fixture(() =>
    Response.json({ data: [{ id: "same" }], hasMore: ++calls < 4 }),
  );
  try {
    await addAccount("demo", key, { noVerify: true });
    await expect(
      request(resolveAccount(), { method: "GET", path: "/pages", all: true }),
    ).rejects.toThrow("advance");
    expect(calls).toBe(2);
  } finally {
    api.close();
  }
});

test("partial overview retains balance and corruption propagates from vault status", async () => {
  const api = fixture((req) =>
    req.url.includes("/fees")
      ? Response.json({}, { status: 403 })
      : Response.json({ balance: 12 }),
  );
  try {
    await addAccount("demo", key, { noVerify: true });
    expect(await accountInfo()).toMatchObject({
      balance: { balance: 12 },
      fees: null,
      errors: { fees: { code: 11 } },
    });
    writeFileSync(paths.credentials(), "{");
    expect(vaultStatus).toThrow("valid JSON");
  } finally {
    api.close();
  }
});

test("24 concurrent writers preserve every account and a single default", async () => {
  const api = fixture(() => Response.json({}));
  try {
    const codes = await Promise.all(
      Array.from(
        { length: 24 },
        (_, i) =>
          Bun.spawn(
            [
              process.execPath,
              "-e",
              'import {addAccount} from "./src/asaas/accounts.ts";await addAccount(process.argv[1],"$aact_hmlg_fixture",{noVerify:true})',
              "test" + i,
            ],
            {
              env: { ...process.env, ...api.vars },
              stdout: "ignore",
              stderr: "ignore",
            },
          ).exited,
      ),
    );
    expect(codes.every((code) => code === 0)).toBe(true);
    expect(listAccounts()).toHaveLength(24);
    expect(listAccounts().filter((a) => a.default)).toHaveLength(1);
  } finally {
    api.close();
  }
});

test("verbose fetch refuses authentication in a fresh runtime and compiled binary", async () => {
  const api = fixture(() => Response.json({}));
  try {
    await addAccount("demo", key, { noVerify: true });
    const commands = [[process.execPath, "src/main.ts"]];
    if (process.env.ASAASFY_TEST_BINARY)
      commands.push([process.env.ASAASFY_TEST_BINARY]);
    for (const command of commands) {
      const child = Bun.spawn([...command, "--json", "accounts", "test"], {
        env: { ...process.env, ...api.vars, BUN_CONFIG_VERBOSE_FETCH: "1" },
        stdout: "pipe",
        stderr: "pipe",
      });
      const [stdout, stderr, status] = await Promise.all([
        new Response(child.stdout).text(),
        new Response(child.stderr).text(),
        child.exited,
      ]);
      expect(status).not.toBe(0);
      expect(stdout + stderr).toContain("BUN_CONFIG_VERBOSE_FETCH");
      expect((stdout + stderr).includes(key)).toBe(false);
    }
  } finally {
    api.close();
  }
});

test("commercial credit card fees and flags survive response redaction", async () => {
  const rates = {
    oneInstallmentPercentage: 2.49,
    installmentsPercentage: 3.19,
  };
  const fees = {
    payment: { creditCard: rates },
    cardSale: { creditCard: rates },
    enabled: { creditCard: true },
  };
  const api = fixture((req) =>
    Response.json(req.url.includes("/fees") ? fees : {}),
  );
  try {
    await addAccount("demo", key, { noVerify: true });
    expect((await accountInfo()).fees).toEqual(fees);
  } finally {
    api.close();
  }
});

test("a remote error echoing sensitive request data only returns sanitized descriptions", async () => {
  const api = fixture(() =>
    Response.json(
      { errors: [{ description: "Rejected card-marker and token-marker" }] },
      { status: 400 },
    ),
  );
  try {
    await addAccount("demo", key, { noVerify: true });
    const failure = await request(resolveAccount(), {
      method: "POST",
      path: "/v3/test",
      body: {
        creditCard: { number: "card-marker" },
        creditCardToken: "token-marker",
      },
    }).catch((cause) => cause);
    expect(failure).toMatchObject({
      message: "Rejected [redacted] and [redacted]",
    });
    expect(JSON.stringify(failure)).not.toContain("-marker");
  } finally {
    api.close();
  }
});

test("a configured page budget stops the next authenticated call", async () => {
  let calls = 0;
  const api = fixture(() =>
    Response.json({ data: [{ id: ++calls }], hasMore: true }),
  );
  try {
    await addAccount("demo", key, { noVerify: true });
    writeFileSync(paths.settings(), JSON.stringify({ api: { maxPages: "2" } }));
    await expect(
      request(resolveAccount(), { method: "GET", path: "/v3/test", all: true }),
    ).rejects.toThrow("api.maxPages");
    expect(calls).toBe(2);
  } finally {
    api.close();
  }
});

test("account mutation reaps a dead writer and publishes a private vault", async () => {
  const api = fixture(() => Response.json({}));
  try {
    const owner = Bun.spawn([process.execPath, "-e", ""], {
      stdout: "ignore",
      stderr: "ignore",
    });
    await owner.exited;
    const orphan =
      paths.base() + "/.writer-" + owner.pid + "-" + crypto.randomUUID();
    writeFileSync(orphan, "1");
    await addAccount("demo", key, { noVerify: true });
    expect(existsSync(orphan)).toBe(false);
    expect(statSync(paths.credentials()).mode & 0o777).toBe(0o600);
    expect(listAccounts()).toHaveLength(1);
  } finally {
    api.close();
  }
});

test.each(["updateSettings", "config set"])(
  "accounts use and competing %s processes retain every update",
  async (writer) => {
    const api = fixture(() => Response.json({}));
    try {
      await addAccount("first", key, { noVerify: true });
      await addAccount("second", key, { noVerify: true });
      const keys = Array.from({ length: 6 }, (_, index) => "batch.key" + index);
      const commands = [
        ["src/main.ts", "accounts", "use", "second"],
        ...keys.map((key) =>
          writer === "config set"
            ? ["src/main.ts", "config", "set", key, "stored"]
            : [
                "-e",
                'import {updateSettings,setPath} from "./src/config/settings.ts"; updateSettings(s => setPath(s, process.argv[1], "stored"));',
                key,
              ],
        ),
      ];
      const workers = withStorageLock(() => {
        const workers = commands.map((args) =>
          Bun.spawn([process.execPath, ...args], {
            env: { ...process.env, ...api.vars },
            stdout: "ignore",
            stderr: "inherit",
          }),
        );
        // Queue the writers together so a stale read before lock acquisition loses updates reliably.
        const deadline = performance.now() + 2500;
        while (performance.now() < deadline) {
          const waiting = readdirSync(paths.base()).filter(
            (name) => name.startsWith(".writer-") && !name.endsWith(".tmp"),
          );
          if (waiting.length === workers.length + 1) break;
          Bun.sleepSync(5);
        }
        return workers;
      });
      const statuses = await Promise.all(
        workers.map((worker) => worker.exited),
      );
      expect(statuses).toEqual(commands.map(() => 0));
      const settings = readSettings();
      expect(getPath(settings, "accounts.default")).toBe("second");
      for (const key of keys) expect(getPath(settings, key)).toBe("stored");
    } finally {
      api.close();
    }
  },
);
