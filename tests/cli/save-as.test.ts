/** `subaccounts create --save-as` keeps the one-time key without printing it. */
import { afterEach, expect, test } from "bun:test";
import { join } from "node:path";
import { addAccount, showAccount } from "../../src/asaas/accounts.ts";
import { fixture, key } from "../asaas/fixture.ts";

const repo = join(import.meta.dir, "..", "..");
const issued = "$aact_hmlg_" + "subaccount-fixture-key-123456";

const body = JSON.stringify({
  name: "Cliente X",
  email: "cliente@example.com",
  cpfCnpj: "12345678000199",
  mobilePhone: "47999990000",
  incomeValue: 5000,
  address: "Rua Um",
  addressNumber: "10",
  province: "Centro",
  postalCode: "89200000",
});

let close: (() => void) | undefined;
afterEach(() => {
  close?.();
  close = undefined;
});

function api() {
  let created = 0;
  const instance = fixture((req) => {
    if (req.method === "POST" && new URL(req.url).pathname === "/v3/accounts") {
      created++;
      return Response.json({ object: "account", id: "sub_1", apiKey: issued, walletId: "wal_1" });
    }
    return Response.json({ path: new URL(req.url).pathname });
  });
  close = () => instance.close();
  return { ...instance, count: () => created };
}

async function cli(vars: Record<string, string>, args: string[]) {
  const child = Bun.spawn(["bun", "src/main.ts", ...args], {
    cwd: repo,
    env: { ...process.env, ...vars, NO_COLOR: "1" },
    stdin: "ignore",
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  return { code, stdout, stderr };
}

test("--save-as stores the issued key and prints only public metadata", async () => {
  const server = api();
  await addAccount("demo", key, { noVerify: true });

  const result = await cli(server.vars, ["subaccounts", "create", "--body", body, "--save-as", "cliente-x", "--yes"]);
  expect(result.code).toBe(0);
  expect(result.stdout).toContain("Saved as cliente-x");
  expect(result.stdout).toContain("sandbox");
  expect(result.stdout).not.toContain(issued);
  expect(result.stderr).not.toContain(issued);
  expect(showAccount("cliente-x", true).apiKey).toBe(issued);

  const list = await cli(server.vars, ["accounts", "list", "--json"]);
  expect(JSON.parse(list.stdout).data.map((account: { name: string }) => account.name)).toEqual(["cliente-x", "demo"]);
  expect(list.stdout).not.toContain(issued);
});

test("--save-as returns the saved metadata in --json without the key", async () => {
  const server = api();
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(server.vars, ["subaccounts", "create", "--body", body, "--save-as", "cliente-x", "--json", "--yes"]);
  expect(result.code).toBe(0);
  const envelope = JSON.parse(result.stdout);
  expect(envelope.data.saved).toBe(true);
  expect(envelope.data.account).toMatchObject({ name: "cliente-x", environment: "sandbox" });
  expect(result.stdout).not.toContain(issued);
});

test("--save-as refuses a dry run and an existing account before sending", async () => {
  const server = api();
  await addAccount("demo", key, { noVerify: true });
  const dry = await cli(server.vars, ["subaccounts", "create", "--body", body, "--save-as", "cliente-x", "--dry-run"]);
  expect(dry.code).toBe(2);
  expect(dry.stderr).toContain("--dry-run");

  const duplicate = await cli(server.vars, ["subaccounts", "create", "--body", body, "--save-as", "demo"]);
  expect(duplicate.code).toBe(2);
  expect(duplicate.stderr).toContain("already exists");

  const invalid = await cli(server.vars, ["subaccounts", "create", "--body", body, "--save-as", "Cliente X"]);
  expect(invalid.code).toBe(2);
  expect(server.count()).toBe(0);
});

test("subaccount creation charges a fee, so it needs --yes before any request", async () => {
  const server = api();
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(server.vars, ["subaccounts", "create", "--body", body, "--save-as", "cliente-x"]);
  expect(result.code).toBe(10);
  expect(server.count()).toBe(0);
});
