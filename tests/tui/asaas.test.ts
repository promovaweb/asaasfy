/** Exercise the Asaas screens through the production shell and a loopback API. */
import { expect, test } from "bun:test";
import {
  createTestRenderer,
  type TestRendererSetup,
} from "@opentui/core/testing";
import { PasteEvent } from "@opentui/core";
import { addAccount, listAccounts } from "../../src/asaas/accounts.ts";
import { manifest } from "../../src/app/manifest.ts";
import { mountTui } from "../../src/tui/index.ts";
import { iconSets } from "../../src/tui/icons.ts";
import { fixture, key } from "../asaas/fixture.ts";

import { localResponse, otherKey } from "./local-api.ts";
const sizes = [
  [60, 16],
  [64, 20],
  [80, 24],
  [100, 30],
  [120, 32],
  [130, 32],
  [130, 40],
  [200, 60],
] as const;

async function session(
  tab: string,
  accounts: number,
  width: number,
  height: number,
  run: (setup: TestRendererSetup, calls: string[]) => Promise<void>,
  respond: typeof localResponse = localResponse,
) {
  const calls: string[] = [];
  const vault = fixture((req) => respond(req, calls));
  let setup: TestRendererSetup | undefined, closed: Promise<void> | undefined;
  try {
    if (accounts) await addAccount("alpha", key, { label: "Finance" });
    if (accounts > 1) await addAccount("beta", otherKey);
    setup = await createTestRenderer({ width, height });
    closed = mountTui(setup.renderer, {
      initialTab: tab,
      icons: iconSets.unicode,
      motion: false,
    });
    await setup.renderOnce();
    await run(setup, calls);
  } finally {
    setup?.renderer.destroy();
    await closed;
    vault.close();
  }
}

async function frame(s: TestRendererSetup, value: string) {
  for (let i = 0; i < 100; i++) {
    await s.renderOnce();
    if (s.captureCharFrame().includes(value)) return s.captureCharFrame();
    await Bun.sleep(10);
  }
  throw Error("Missing " + value + "\n" + s.captureCharFrame());
}

function paste(s: TestRendererSetup, value: string) {
  s.renderer.keyInput.emit(
    "paste",
    new PasteEvent(new TextEncoder().encode(value)),
  );
}

for (const [width, height] of sizes)
  for (const [tab, accounts, marker] of [
    ["home", 0, "○ Locked"],
    ["home", 1, "R$ 12"],
    ["accounts", 1, "Finance"],
    ["account", 1, "Sample business"],
    ["explorer", 1, "Operation"],
    ["payments", 1, "Invoice one"],
    ["customers", 1, "✓ ACTIVE"],
  ] as const) {
    test(`${tab} with ${accounts} accounts at ${width}x${height}`, async () => {
      await session(tab, accounts, width, height, async (s) => {
        if (tab === "home" && accounts) {
          await frame(s, "2 total");
          await frame(s, "1 total");
          if (height >= 20) await frame(s, "sandbox · pending");
          if (width >= 100 && height >= 26) {
            await frame(s, "3/4 · 75%");
            await frame(s, "All payments");
          }
        }
        if (tab === "payments") await frame(s, "20/11/2026");
        if (tab === "home" && accounts && height >= 32) {
          await frame(s, "Sale deposit");
          await frame(s, "Ada Silva");
        }
        const rendered = await frame(
          s,
          tab === "payments" ? "20/11/2026" : marker,
        );
        if (tab === "payments") {
          expect(rendered).toContain("R$ 10,00");
          expect(rendered).toContain("R$ 9,25");
        }
        if (tab === "account") {
          const lines = rendered.split("\n");
          const identity = lines.find((row) => row.includes(" Identity "))!;
          expect(identity.includes(" Status ")).toBe(width >= 120);
          expect(
            lines.find((row) => row.includes("Name      Sample business")),
          ).toBeDefined();
          if (width >= 120) {
            expect(lines.find((row) => row.includes(" Balance "))).toContain(
              " Wallet ID ",
            );
            expect(rendered).toContain("2,99% + R$ 0,30");
          }
        }
        expect(rendered).not.toMatch(/excluded-status-id|\bnull\b/);
        for (const row of rendered.split("\n"))
          expect(Bun.stringWidth(row)).toBeLessThanOrEqual(width);
        expect(rendered).toContain("v" + manifest.version);
        expect(rendered).not.toContain(key);
        expect(rendered).toContain("help");
        expect(rendered).toContain("quit");
        if (tab === "home")
          for (const label of [
            "Payments",
            "Customers",
            "Pix",
            "Explorer",
            "Sync",
          ])
            expect(rendered).toContain(label);
        expect(
          rendered
            .replace("v" + manifest.version, "v<VERSION>")
            .replace(
              /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/,
              "2000-01-01T00:00:00.000Z",
            )
            .split("\n")
            .map((s) => s.trimEnd())
            .join("\n")
            .trimEnd(),
        ).toMatchSnapshot();
        if (tab === "payments" && width < 120) {
          s.mockInput.pressEnter();
          const dialog = await frame(s, "Payment details");
          expect(dialog).toContain("Ada Silva");
          expect(
            dialog
              .replace("v" + manifest.version, "v<VERSION>")
              .split("\n")
              .map((row) => row.trimEnd())
              .join("\n")
              .trimEnd(),
          ).toMatchSnapshot("detail");
        }
      });
    });
  }

test("switch account updates live totals without changing the default", async () => {
  await session("home", 2, 100, 30, async (s) => {
    await frame(s, "R$ 12");
    s.mockInput.pressKey("c");
    await frame(s, "Switch account");
    s.mockInput.pressArrow("down");
    s.mockInput.pressEnter();
    const result = await frame(s, "R$ 24");
    expect(result).toContain("beta · PRODUCTION");
    expect(listAccounts().find((a) => a.default)?.name).toBe("alpha");
  });
});

test("add verifies a masked credential and reveal lasts only until dismissal", async () => {
  await session("accounts", 0, 100, 30, async (s, calls) => {
    s.mockInput.pressKey("a");
    await frame(s, "Account name");
    paste(s, "demo");
    s.mockInput.pressEnter();
    await frame(s, "Environment");
    s.mockInput.pressEnter();
    await frame(s, "Label (optional)");
    paste(s, "Store");
    s.mockInput.pressEnter();
    await frame(s, "API key");
    paste(s, key);
    expect(await frame(s, "••••")).not.toContain(key);
    s.mockInput.pressEnter();
    expect(await frame(s, "◆ sandbox")).not.toContain(key);
    expect(calls).toEqual(["GET /v3/myAccount/commercialInfo"]);
    s.mockInput.pressKey("v");
    await frame(s, key);
    s.mockInput.pressEnter();
    await s.renderOnce();
    expect(s.captureCharFrame()).not.toContain(key);
    s.mockInput.pressKey("d");
    await frame(s, "Remove account");
    s.mockInput.pressKey("n");
    expect(listAccounts()).toHaveLength(1);
  });
});

test("payments filter totals and customers share the same active account", async () => {
  await session("payments", 1, 100, 30, async (s) => {
    await frame(s, "Total R$ 35,00");
    s.mockInput.pressKey("j");
    expect(await frame(s, "▌ BOLETO")).toContain("! OVERDUE");
    s.mockInput.pressKey("/");
    await frame(s, "Filter payments");
    paste(s, "RECEIVED");
    s.mockInput.pressEnter();
    expect(await frame(s, "Total R$ 10,00")).not.toContain("BOLETO");
    s.mockInput.pressKey("4");
    expect(await frame(s, "Sample customer")).toContain("✓ ACTIVE");
  });
});

test("explorer reviews, cancels and confirms a scoped request before showing its result", async () => {
  await session("explorer", 1, 100, 30, async (s, calls) => {
    s.mockInput.pressKey("/");
    await frame(s, "Filter catalog");
    paste(s, "remover-cliente");
    s.mockInput.pressEnter();
    await frame(s, "/v3/customers/{id}");
    for (const accept of [false, true]) {
      s.mockInput.pressKey("x");
      await frame(s, "id");
      paste(s, "fixture-id");
      s.mockInput.pressEnter();
      expect(await frame(s, " Plan ")).toContain(
        "All writes require confirmation",
      );
      expect(calls.filter((c) => c.startsWith("DELETE"))).toHaveLength(0);
      s.mockInput.pressKey("x");
      await frame(s, "Confirm operation");
      s.mockInput.pressKey(accept ? "y" : "n");
      if (!accept) await frame(s, "Canceled");
    }
    await frame(s, "Sending request");
    expect(await frame(s, "✓ Completed")).toContain("Sample business");
    expect(calls.filter((c) => c.startsWith("DELETE"))).toEqual([
      "DELETE /v3/customers/fixture-id",
    ]);
  });
});

test("wide selection updates public details for keyboard and mouse", async () => {
  await session("payments", 1, 130, 40, async (s) => {
    expect(await frame(s, "Invoice URL")).toContain("Payment details");
    await frame(s, "https://example.test/invoices/p1");
    s.mockInput.pressKey("j");
    expect(await frame(s, "https://example.test/invoices/p2")).toContain(
      "BOLETO",
    );
    const rows = s.captureCharFrame().split("\n"),
      y = rows.findIndex((row) => row.includes("Invoice one"));
    await s.mockMouse.click(rows[y]!.indexOf("Invoice one"), y);
    expect(await frame(s, "https://example.test/invoices/p1")).toContain(
      "20/11/2026",
    );
  });
  await session("accounts", 2, 130, 40, async (s) => {
    await frame(s, "Account details");
    s.mockInput.pressKey("j");
    const rendered = await frame(s, "○ available");
    expect(rendered).toContain("production");
    expect(rendered).not.toContain(otherKey);
  });
});

test("account displays only the four approval states, formatted identity and published rates", async () => {
  await session("account", 1, 130, 60, async (s) => {
    const result = await frame(s, "Free transfers / month");
    for (const value of [
      "12.345.678/0001-90",
      "(11) 98765-4321",
      "Main St, 10, Santos/SP, 11000-000",
      "3/4 · 75%",
      "Credit card (1x)",
      "Credit card (2–6x)",
      "2,99% + R$ 0,30",
      "Debit card",
      "sample-wallet",
    ])
      expect(result).toContain(value);
    expect(result).not.toMatch(/excluded-status-id|\bnull\b|\[redacted\]/);
  });
});

test("a failed fees request preserves identity, balance and approval status", async () => {
  await session(
    "account",
    1,
    130,
    60,
    async (s) => {
      const result = await frame(s, "Fees not available");
      expect(result.indexOf(" Fees ")).toBeLessThan(
        result.indexOf("Fees not available"),
      );
      expect(result).toContain("Sample business");
      expect(result).toContain("3/4 · 75%");
      expect(result).toContain("R$ 12,00");
    },
    (req, calls) =>
      new URL(req.url).pathname.includes("/fees")
        ? Promise.resolve(
            Response.json(
              { errors: [{ description: "Fees not available" }] },
              { status: 403 },
            ),
          )
        : localResponse(req, calls),
  );
});

for (const tab of ["accounts", "payments"]) {
  test(tab + " restores the selected row after compact detail", async () => {
    await session(tab, 2, 80, 24, async (s) => {
      await frame(s, tab === "payments" ? "9,25" : "Finance");
      s.mockInput.pressKey("j");
      const row = s.renderer.currentFocusedRenderable;
      expect(row).toBeTruthy();
      s.mockInput.pressEnter();
      await frame(s, tab === "payments" ? "Lia Lima" : "Added at");
      await frame(s, "Close");
      s.mockInput.pressTab();
      s.mockInput.pressTab({ shift: true });
      s.mockInput.pressEscape();
      await frame(s, tab === "payments" ? "Total R$" : "Masked key");
      await Bun.sleep(65);
      await s.renderOnce();
      expect(s.renderer.currentFocusedRenderable).toBe(row);
      expect(s.captureCharFrame()).not.toContain("Close");
    });
  });
}

test("payment names are cached for the session and scoped to the selected account", async () => {
  await session(
    "payments",
    2,
    100,
    30,
    async (s, calls) => {
      await frame(s, "Ada Silva");
      s.mockInput.pressKey("r");
      await frame(s, "Ada Silva");
      expect(
        calls.filter((call) => call === "GET /v3/customers/c1"),
      ).toHaveLength(1);
      s.mockInput.pressKey("c");
      await frame(s, "Switch account");
      s.mockInput.pressArrow("down");
      s.mockInput.pressEnter();
      await frame(s, "Beta customer");
      expect(
        calls.filter((call) => call === "GET /v3/customers/c1"),
      ).toHaveLength(2);
    },
    (req, calls) => {
      if (
        req.headers.get("access_token") === otherKey &&
        new URL(req.url).pathname === "/v3/customers/c1"
      ) {
        calls.push("GET /v3/customers/c1");
        return Promise.resolve(Response.json({ name: "Beta customer" }));
      }
      return localResponse(req, calls);
    },
  );
});

test("tall Home requests bounded recent pages and shows the last visible row", async () => {
  await session(
    "home",
    1,
    120,
    32,
    async (s) => {
      const rendered = await frame(s, "Entry 6");
      expect(rendered).toContain("Latest payments");
      expect(rendered).not.toContain("Entry 7");
      expect(rendered).toContain("quit");
    },
    (req, calls) => {
      const url = new URL(req.url);
      if (url.pathname === "/v3/financialTransactions") {
        expect(url.searchParams.get("limit")).toBe("6");
        expect(url.searchParams.get("order")).toBe("desc");
        return Promise.resolve(
          Response.json({
            data: Array.from({ length: 8 }, (_, i) => ({
              date: "2026-11-21",
              description: "Entry " + (i + 1),
              value: 10,
            })),
          }),
        );
      }
      return localResponse(req, calls);
    },
  );
});

test("Explorer localizes display values without modifying the queued request", async () => {
  const { display } = await import("../../src/tui/domain.ts");
  const request = { body: { value: 1234.56, dueDate: "2026-11-26", fine: { value: 2.99 } } };
  const shown = JSON.parse(display(request));
  expect(shown.body).toEqual({ value: "R$ 1.234,56", dueDate: "26/11/2026", fine: { value: "2,99%" } });
  expect(request.body.value).toBe(1234.56);
});
