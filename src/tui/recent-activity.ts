/** Show limited, independent payment and statement feeds below the Home summaries. */
import { formatMoney, formatDate } from "../cli/render.ts";
import { BoxRenderable } from "@opentui/core";
import { describeOperation } from "../asaas/catalog.ts";
import { executeOperation } from "../asaas/execute.ts";
import { clear, line } from "./domain.ts";
import { paymentCustomers } from "./payment-data.ts";
import type { ScreenContext } from "./screen.ts";

/** Return the page size that leaves space for the shell and dashboard. */
export function recentLimit(width: number, height: number) {
  const stacked = width < 100;
  // Include the shell, module grid, summary panels and feed borders.
  const rows = stacked ? Math.floor((height - 25) / 2) : height - 26;
  return rows < 5 ? 0 : Math.min(10, rows);
}

/** Mount activity panels only when at least five data rows fit. */
export function recentActivity(ctx: ScreenContext) {
  const stacked = ctx.renderer.width < 100;
  const limit = recentLimit(ctx.renderer.width, ctx.renderer.height);
  if (limit < 5) return;
  const root = new BoxRenderable(ctx.renderer, {
    flexDirection: stacked ? "column" : "row",
    gap: 1,
    flexShrink: 0,
    alignItems: "flex-start",
  });
  function panel(title: string) {
    const box = new BoxRenderable(ctx.renderer, {
      title: " " + title + " ",
      width: stacked ? "100%" : "49%",
      border: true,
      borderStyle: "rounded",
      borderColor: ctx.theme.border,
      paddingX: 1,
      flexShrink: 0,
    });
    root.add(box);
    box.add(line(ctx, "… Loading", ctx.theme.textDim));
    return box;
  }
  const payments = panel("Latest payments"),
    statement = panel("Recent statement");
  async function load(
    account: string,
    active: () => boolean,
    isPayment: boolean,
  ) {
    const box = isPayment ? payments : statement;
    try {
      const op = describeOperation(
        isPayment ? "listar-cobrancas" : "recuperar-extrato",
      );
      const response = (await executeOperation(op, {
        account,
        query: isPayment ? { limit } : { limit, order: "desc" },
      })) as { data: Record<string, unknown>[] };
      if (!active()) return;
      const rows = response.data.slice(0, limit);
      const names = isPayment
        ? await paymentCustomers(ctx, account, rows, active)
        : undefined;
      if (!active()) return;
      clear(box);
      if (!rows.length)
        box.add(line(ctx, "○ No recent activity", ctx.theme.textDim));
      for (const row of rows) {
        // gap keeps truncated text from touching the amount column.
        const item = new BoxRenderable(ctx.renderer, {
          flexDirection: "row",
          height: 1,
          gap: 1,
        });
        box.add(item);
        const fields = [
          [formatDate(String(row.dateCreated ?? row.date ?? row.dueDate ?? "—")), 11],
          [
            isPayment
              ? names?.get(String(row.customer))
              : (row.description ?? row.type),
            0,
          ],
          [typeof row.value === "number" ? formatMoney(row.value) : "—", 13],
          ...(isPayment ? [[row.status, 11]] : []),
        ] as const;
        for (const [value, width] of fields) {
          const cell = line(ctx, String(value ?? "—"));
          if (typeof width === "number" && width) cell.width = width;
          else {
            cell.flexBasis = 0;
            cell.flexGrow = 1;
          }
          cell.minWidth = 0;
          cell.wrapMode = "none";
          cell.truncate = true;
          item.add(cell);
        }
      }
    } catch {
      if (!active()) return;
      clear(box);
      box.add(line(ctx, "✗ Activity unavailable", ctx.theme.error));
    }
  }
  return {
    root,
    load: (account: string, active: () => boolean) =>
      Promise.all([load(account, active, true), load(account, active, false)]),
  };
}
