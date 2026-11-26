/** Text output of the generated commands and `account info`, with JSON intact. */
import { afterEach, expect, test } from "bun:test";
import { join } from "node:path";
import { addAccount } from "../../src/asaas/accounts.ts";
import { fixture, key } from "../asaas/fixture.ts";

const root = join(import.meta.dir, "..", "..");

async function cli(vars: Record<string, string>, args: string[], columns = 120) {
  const child = Bun.spawn(["bun", "src/main.ts", ...args], {
    cwd: root,
    env: { ...process.env, ...vars, NO_COLOR: "1", COLUMNS: String(columns) },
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

let close: (() => void) | undefined;
afterEach(() => {
  close?.();
  close = undefined;
});

const payments = [
  { object: "payment", id: "pay_1", customer: "cus_1", status: "CONFIRMED", dueDate: "2026-11-26", value: 129.9 },
  { object: "payment", id: "pay_2", customer: "cus_2", status: "OVERDUE", dueDate: "2026-12-01", value: 1250 },
];

function listApi() {
  const api = fixture((req) => {
    const path = new URL(req.url).pathname;
    if (path === "/v3/payments")
      return Response.json({ object: "list", totalCount: payments.length, hasMore: false, data: payments });
    if (path === "/v3/customers")
      return Response.json({
        object: "list",
        totalCount: 1,
        hasMore: false,
        data: [{ id: "cus_1", name: "Ana Souza", cpfCnpj: "12345678900", email: "ana@example.com" }],
      });
    return Response.json({ path });
  });
  close = () => api.close();
  return api;
}

test("payments list prints a table with symbol, date and currency without colors", async () => {
  const api = listApi();
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(api.vars, ["payments", "list"]);
  expect(result.code).toBe(0);
  expect(result.stdout).toContain("Customer");
  expect(result.stdout).toContain("✓ CONFIRMED");
  expect(result.stdout).toContain("✗ OVERDUE");
  expect(result.stdout).toContain("26/11/2026");
  expect(result.stdout).toContain("R$ 129,90");
  expect(result.stdout).toContain("R$ 1.250,00");
  expect(result.stdout).not.toContain("{");
  expect(result.stdout).not.toContain("\u001b");
});

test("--json keeps the original payload", async () => {
  const api = listApi();
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(api.vars, ["payments", "list", "--json"]);
  expect(result.code).toBe(0);
  const envelope = JSON.parse(result.stdout);
  expect(envelope.data.data[0]).toEqual(payments[0]);
  expect(envelope.data.data[1].dueDate).toBe("2026-12-01");
});

test("customers list masks the document and keeps the e-mail", async () => {
  const api = listApi();
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(api.vars, ["customers", "list"]);
  expect(result.code).toBe(0);
  expect(result.stdout).toContain("Ana Souza");
  expect(result.stdout).toContain("***.***.***-00");
  expect(result.stdout).toContain("ana@example.com");
  expect(result.stdout).not.toContain("12345678900");
});

test("a narrow terminal cuts the columns with an ellipsis", async () => {
  const api = fixture(() =>
    Response.json({
      object: "list",
      hasMore: false,
      data: [{ id: "pay_1", customer: "cus_000000000000000000000000000000000000000000000000000000000000", status: "PENDING", dueDate: "2026-11-26", value: 10 }],
    }),
  );
  close = () => api.close();
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(api.vars, ["payments", "list"], 60);
  expect(result.code).toBe(0);
  for (const line of result.stdout.trimEnd().split("\n")) expect(line.length).toBeLessThanOrEqual(60);
  expect(result.stdout).toContain("…");
});

const fees = {
  payment: {
    pix: { percentageFee: 0.99, fixedFeeValue: 0.49 },
    bankSlip: { defaultValue: 6.96 },
    creditCard: { oneInstallmentPercentage: 2.99, upToSixInstallmentsPercentage: 3.29, operationValue: 0.35 },
    debitCard: { defaultPercentage: 1.89, operationValue: 0.35 },
  },
  transfer: { ted: { feeValue: 5 }, pix: { feeValue: 5 } },
  notification: { messagingFeeValue: 0.99, phoneCallFeeValue: 0.55, whatsAppFeeValue: 0.55 },
};

function accountApi(options: { fees?: () => Response; failAll?: boolean } = {}) {
  const api = fixture((req) => {
    if (options.failAll) return Response.json({ errors: [{ description: "Indisponível" }] }, { status: 503 });
    const path = new URL(req.url).pathname;
    if (path.startsWith("/v3/myAccount/commercialInfo"))
      return Response.json({
        name: "Luiz Eduardo",
        companyName: "Promovaweb Ltda",
        cpfCnpj: "66625514000140",
        personType: "JURIDICA",
        email: "financeiro@promovaweb.com",
        mobilePhone: "47999998888",
        address: "Av. Rolf Wiest",
        addressNumber: "659",
        province: "Bom Retiro",
        city: { name: "Joinville", state: "SC" },
        postalCode: "89223005",
      });
    if (path === "/v3/finance/balance") return Response.json({ balance: 5210.96 });
    if (path.startsWith("/v3/myAccount/status"))
      return Response.json({
        id: "a910f50b-8745-4bc6-89fe-f1931c6a2e05",
        commercialInfo: "APPROVED",
        bankAccountInfo: "APPROVED",
        documentation: "PENDING",
        general: "APPROVED",
      });
    if (path.startsWith("/v3/wallets")) return Response.json({ data: [{ id: "wal_123" }] });
    if (path.startsWith("/v3/myAccount/fees")) return options.fees ? options.fees() : Response.json(fees);
    return Response.json({ path });
  });
  close = () => api.close();
  return api;
}

test("account info prints the five sections with the four approval states", async () => {
  const api = accountApi();
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(api.vars, ["account", "info"]);
  expect(result.code).toBe(0);
  expect(result.stdout).toContain("Account");
  expect(result.stdout).toContain("Promovaweb Ltda");
  expect(result.stdout).toContain("66.625.514/0001-40");
  expect(result.stdout).toContain("(47) 99999-8888");
  expect(result.stdout).toContain("Joinville/SC");
  expect(result.stdout).toContain("CEP 89223-005");
  expect(result.stdout).toContain("Balance");
  expect(result.stdout).toContain("R$ 5.210,96");
  expect(result.stdout).toContain("3/4 · 75%");
  expect(result.stdout).toContain("Commercial info");
  expect(result.stdout).toContain("Documentation");
  expect(result.stdout).toContain("! PENDING");
  expect(result.stdout).toContain("wal_123");
  expect(result.stdout).toContain("Fees");
  expect(result.stdout).toContain("0,99% + R$ 0,49");
  expect(result.stdout).toContain("Credit card · 1x");
  expect(result.stdout).toContain("R$ 6,96");
  expect(result.stdout).not.toContain("a910f50b");
  expect(result.stdout).not.toContain("{");
  expect(result.stdout).not.toContain("null");
});

test("account info exits 0 with a partial failure and names the failed section", async () => {
  const api = accountApi({ fees: () => Response.json({ errors: [{ description: "Taxas indisponíveis" }] }, { status: 503 }) });
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(api.vars, ["account", "info"]);
  expect(result.code).toBe(0);
  expect(result.stdout).toContain("R$ 5.210,96");
  expect(result.stdout).toContain("✗");
  expect(result.stdout).toContain("1 of 5 sections failed");
});

test("account info fails when every section fails", async () => {
  const api = accountApi({ failAll: true });
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(api.vars, ["account", "info"]);
  expect(result.code).not.toBe(0);
  expect(result.code).toBe(14);
});

test("a dry-run plan reads as sections, not as JSON", async () => {
  const api = listApi();
  await addAccount("demo", key, { noVerify: true });
  const result = await cli(api.vars, [
    "payments",
    "create",
    "--customer",
    "cus_1",
    "--billing-type",
    "BOLETO",
    "--value",
    "129.90",
    "--due-date",
    "2026-12-01",
    "--dry-run",
  ]);
  expect(result.code).toBe(0);
  expect(result.stdout).toContain("Method");
  expect(result.stdout).toContain("POST");
  expect(result.stdout).toContain("Body");
  expect(result.stdout).toContain("R$ 129,90");
  expect(result.stdout).not.toContain('"customer"');
});
