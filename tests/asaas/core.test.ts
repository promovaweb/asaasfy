/** Verify vault resolution and HTTP behavior against a local API. */
import { test, expect } from "bun:test";
import {
  addAccount,
  resolveAccount,
  useAccount,
  renameAccount,
  removeAccount,
  listAccounts,
  accountInfo,
} from "../../src/asaas/accounts.ts";
import { request } from "../../src/asaas/client.ts";
import { ExitCode } from "../../src/app/exit-codes.ts";
import { fixture, key } from "./fixture.ts";

test("named accounts verify before saving and follow the four selection sources", async () => {
  const urls: string[] = [];
  const api = fixture((req) => {
    urls.push(new URL(req.url).pathname.replace(/\/$/, ""));
    if (urls.at(-1) === "/v3/wallets")
      return Response.json({ data: [{ id: "wallet-id" }] });
    return Response.json(
      { errors: [{ description: req.headers.get("access_token") }] },
      { status: req.headers.get("access_token") === key ? 200 : 401 },
    );
  });
  try {
    expect(() => resolveAccount()).toThrow("--account");
    await expect(
      addAccount("bad", "$aact_prod_rejected"),
    ).rejects.toMatchObject({ code: ExitCode.AUTHENTICATION });
    expect(listAccounts()).toHaveLength(0);
    const first = await addAccount("demo", key);
    expect(first).toMatchObject({
      environment: "sandbox",
      default: true,
      maskedKey: "$aact_hmlg_…5678",
    });
    await expect(addAccount("demo", key)).rejects.toThrow("--force");
    await addAccount("two", "other-fixture-value", {
      environment: "production",
      noVerify: true,
    });
    expect(resolveAccount().name).toBe("demo");
    process.env.ASAASFY_ACCOUNT = "two";
    expect(resolveAccount().name).toBe("two");
    expect(resolveAccount("demo").name).toBe("demo");
    delete process.env.ASAASFY_ACCOUNT;
    useAccount("two");
    renameAccount("two", "second");
    expect(resolveAccount().name).toBe("second");
    removeAccount("second");
    expect(resolveAccount().name).toBe("demo");
    urls.length = 0;
    const overview = await accountInfo();
    expect(overview.walletId).toBe("wallet-id");
    expect(JSON.stringify(overview)).not.toContain(key);
    expect(urls.sort()).toEqual([
      "/v3/finance/balance",
      "/v3/myAccount/commercialInfo",
      "/v3/myAccount/fees",
      "/v3/myAccount/status",
      "/v3/wallets",
    ]);
  } finally {
    api.close();
  }
});

test("transport maps statuses, blocks redirects, redacts echoed secrets and advances three pages", async () => {
  const offsets: number[] = [];
  const api = fixture((req) => {
    const url = new URL(req.url);
    expect(req.headers.get("access_token")).toBe(key);
    if (url.pathname === "/list") {
      const offset = Number(url.searchParams.get("offset") || 0);
      offsets.push(offset);
      return Response.json({
        data: [offset],
        hasMore: offset < 2,
        totalCount: 3,
      });
    }
    return Response.json(
      { errors: [{ description: "Rejected " + key }] },
      {
        status: Number(url.pathname.slice(1)),
        headers: { "Retry-After": "10", Location: "/list" },
      },
    );
  });
  const account = {
    name: "demo",
    environment: "sandbox" as const,
    apiKey: key,
  };
  try {
    for (const [status, code] of [
      [400, ExitCode.VALIDATION],
      [401, ExitCode.AUTHENTICATION],
      [404, ExitCode.NOT_FOUND],
      [422, ExitCode.VALIDATION],
      [429, ExitCode.RATE_LIMIT],
      [502, ExitCode.SERVICE],
      [302, ExitCode.NETWORK_OR_API],
    ]) {
      await expect(
        request(account, { path: "/" + status, method: "GET" }),
      ).rejects.toMatchObject({
        code,
        message: "Rejected [redacted]",
        details: { status, retryAfter: "10" },
      });
    }
    expect(
      await request(account, { method: "GET", path: "/list", all: true }),
    ).toEqual({ object: "list", totalCount: 3, data: [0, 1, 2] });
    expect(offsets).toEqual([0, 1, 2]);
    await expect(
      request(account, { method: "GET", path: "//other.invalid/path" }),
    ).rejects.toThrow();
  } finally {
    api.close();
  }
});
