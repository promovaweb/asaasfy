/** Text rendering of Asaas payloads: currency, dates, lists and sections. */
import { describe, expect, test } from "bun:test";
import {
  formatDate,
  formatDocument,
  formatField,
  formatMoney,
  formatPercent,
  maskDocument,
  renderList,
  renderObject,
  renderResult,
  truncate,
  type ListColumn,
} from "../../src/cli/render.ts";

describe("scalars", () => {
  test("formats currency in Brazilian style", () => {
    expect(formatMoney(129.9)).toBe("R$ 129,90");
    expect(formatMoney(1250)).toBe("R$ 1.250,00");
    expect(formatMoney(-12.3)).toBe("-R$ 12,30");
    expect(formatMoney(0)).toBe("R$ 0,00");
  });

  test("formats percentages with a comma", () => {
    expect(formatPercent(2.99)).toBe("2,99%");
    expect(formatPercent(3)).toBe("3%");
  });

  test("rewrites dates without moving the calendar day", () => {
    expect(formatDate("2026-11-26")).toBe("26/11/2026");
    expect(formatDate("2026-11-26 10:30:00")).toBe("26/11/2026 10:30");
    expect(formatDate("2026-11-26T10:30:00Z")).toBe("26/11/2026 10:30 UTC");
    expect(formatDate("2026-11-26T10:30:15Z")).toBe("26/11/2026 10:30:15 UTC");
    expect(formatDate("2026-11-26T10:30:00-03:00")).toBe("26/11/2026 10:30 -03:00");
    expect(formatDate("not a date")).toBe("not a date");
  });

  test("punctuates and masks documents", () => {
    expect(formatDocument("12345678900")).toBe("123.456.789-00");
    expect(formatDocument("12345678000199")).toBe("12.345.678/0001-99");
    expect(maskDocument("12345678900")).toBe("***.***.***-00");
    expect(maskDocument("12345678000199")).toBe("**.***.***/****-99");
    expect(maskDocument("")).toBe("—");
  });

  test("reads the meaning of the field before formatting", () => {
    expect(formatField("value", 129.9)).toBe("R$ 129,90");
    expect(formatField("netValue", "1250.00")).toBe("R$ 1.250,00");
    expect(formatField("oneInstallmentPercentage", 2.99)).toBe("2,99%");
    expect(formatField("value", 1, "fine")).toBe("1%");
    expect(formatField("value", 2, "interest")).toBe("2%");
    expect(formatField("dueDate", "2026-12-01")).toBe("01/12/2026");
    expect(formatField("deleted", false)).toBe("no");
    expect(formatField("description", "")).toBe("");
    expect(formatField("description", null)).toBe("");
  });
});

describe("lists", () => {
  const rows = [
    { id: "pay_1", customer: "cus_1", status: "CONFIRMED", dueDate: "2026-11-26", value: 129.9 },
    { id: "pay_2", customer: "cus_2", status: "OVERDUE", dueDate: "2026-12-01", value: 1250 },
  ];

  test("pays attention to the catalog group", () => {
    const text = renderResult({ object: "list", data: rows }, { group: "payments" });
    const [header, first] = text.split("\n");
    expect(header).toContain("Customer");
    expect(header).toContain("Due date");
    expect(header).toContain("Value");
    expect(first).toContain("pay_1");
    expect(first).toContain("✓ CONFIRMED");
    expect(first).toContain("26/11/2026");
    expect(first).toContain("R$ 129,90");
    expect(text).toContain("✗ OVERDUE");
    expect(text).not.toContain("null");
    expect(text).not.toContain("{");
  });

  test("masks the document in the customer listing", () => {
    const text = renderResult(
      { object: "list", data: [{ id: "cus_1", name: "Ana", cpfCnpj: "12345678900", email: "ana@example.com" }] },
      { group: "customers" },
    );
    expect(text).toContain("***.***.***-00");
    expect(text).not.toContain("12345678900");
  });

  test("renders a group without a rule with the generic columns", () => {
    const text = renderResult([{ id: "x1", description: "Cobrança avulsa", status: "ACTIVE", value: 10, dateCreated: "2026-01-02" }]);
    expect(text).toContain("ID");
    expect(text).toContain("Cobrança avulsa");
    expect(text).toContain("R$ 10,00");
    expect(text).toContain("02/01/2026");
  });

  test("shrinks the columns to the terminal width with an ellipsis", () => {
    const long: ListColumn[] = [
      { title: "First", value: () => "a".repeat(80) },
      { title: "Second", value: () => "b".repeat(80) },
    ];
    const text = renderList([{}], long, { width: 60 });
    for (const line of text.split("\n")) expect(line.length).toBeLessThanOrEqual(60);
    expect(text).toContain("…");
  });

  test("reports an empty listing", () => {
    expect(renderResult({ object: "list", data: [] })).toBe("(empty)");
  });

  test("prints primitive collections one per line", () => {
    expect(renderResult(["A", "B"])).toBe("A\nB");
  });
});

describe("objects", () => {
  const payment = {
    id: "pay_1",
    customer: "cus_1",
    status: "CONFIRMED",
    dueDate: "2026-11-26",
    value: 129.9,
    netValue: 127.14,
    description: null,
    creditCard: { creditCardBrand: "VISA", creditCardNumber: "4242" },
    split: [{ walletId: "wal_1", fixedValue: 10 }],
    fine: { value: 2 },
    deleted: false,
  };

  test("flattens keys and gives nested objects their own section", () => {
    const text = renderObject(payment);
    expect(text).toContain("Due date");
    expect(text).toContain("R$ 129,90");
    expect(text).toContain("Credit card");
    expect(text).toContain("Credit card brand");
    expect(text).toContain("Split 1");
    expect(text).toContain("Wallet ID");
    expect(text).toContain("2%");
    expect(text).not.toContain("{");
    expect(text).not.toContain("[");
    expect(text).not.toContain("null");
    expect(text).not.toContain("description");
  });

  test("keeps the request plan readable instead of raw JSON", () => {
    const plan = {
      account: "demo",
      environment: "sandbox",
      method: "POST",
      url: "https://api-sandbox.asaas.com/v3/payments",
      query: {},
      body: { customer: "cus_1", value: 129.9 },
    };
    const text = renderObject(plan);
    expect(text).toContain("Method");
    expect(text).toContain("POST");
    expect(text).toContain("Body");
    expect(text).toContain("R$ 129,90");
  });

  test("truncate keeps short text and cuts long text once", () => {
    expect(truncate("short", 10)).toBe("short");
    expect(truncate("abcdefghij", 5)).toBe("abcd…");
    expect(truncate("abcdefghij", 1)).toBe("…");
  });
});
