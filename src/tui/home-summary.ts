/** Account health and payment distribution below the Home module grid. */
import { BoxRenderable, TextAttributes } from "@opentui/core";
import { clear, line, section } from "./domain.ts";
import type { ScreenContext } from "./screen.ts";

export const paymentStates = [
  "PENDING",
  "RECEIVED",
  "CONFIRMED",
  "OVERDUE",
  "REFUNDED",
] as const;
export type PaymentAmount = { quantity: number; value: number };

/** Consistent currency display for balance, groups and unfiltered totals. */
export function brl(value: number) {
  return (
    "BRL " +
    value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

/** Mount two coordinated panels. Updating one section preserves the other. */
export function homeSummary(ctx: ScreenContext, name: string) {
  const root = new BoxRenderable(ctx.renderer, {
    flexDirection: "row",
    gap: 2,
    minHeight: 0,
    flexGrow: 1,
  });
  const health = section(ctx, "Account health · " + name);
  health.width = "40%";
  health.flexGrow = 0;
  health.flexShrink = 0;
  const finance = section(ctx, "Payments by status");
  finance.flexBasis = 0;
  root.add(health);
  root.add(finance);
  const balance = line(ctx, "… Loading balance", ctx.theme.accent);
  balance.attributes = TextAttributes.BOLD;
  health.add(balance);
  const approvals = new BoxRenderable(ctx.renderer, {
    flexDirection: "column",
    flexShrink: 0,
  });
  health.add(approvals);
  approvals.add(line(ctx, "… Loading approvals"));
  finance.add(line(ctx, "… Loading payments"));
  return {
    root,
    balance,
    approvals,
    finance,
    showApprovals(data: Record<string, unknown>) {
      clear(approvals);
      const fields = [
        ["Documents", "documentation"],
        ["Commercial", "commercialInfo"],
        ["Bank account", "bankAccountInfo"],
        ["General", "general"],
      ] as const;
      const approved = fields.filter(
        ([, key]) => data[key] === "APPROVED",
      ).length;
      approvals.add(
        line(
          ctx,
          "Approval  " +
            "━".repeat(approved * 2) +
            "─".repeat((4 - approved) * 2) +
            "  " +
            approved +
            "/4 · " +
            approved * 25 +
            "%",
          ctx.theme.accent,
        ),
      );
      for (const [label, key] of fields) {
        const value = String(data[key] ?? "UNKNOWN");
        const ok = value === "APPROVED",
          rejected = value === "REJECTED";
        approvals.add(
          line(
            ctx,
            label.padEnd(13) + (ok ? "✓ " : rejected ? "✗ " : "! ") + value,
            ok ? ctx.theme.ok : rejected ? ctx.theme.error : ctx.theme.warn,
          ),
        );
      }
    },
    showPayments(
      groups: (PaymentAmount | undefined)[],
      total: PaymentAmount | undefined,
    ) {
      clear(finance);
      const maximum = Math.max(1, ...groups.map((row) => row?.quantity ?? 0));
      finance.add(
        line(
          ctx,
          "STATUS      DISTRIBUTION     COUNT       AMOUNT",
          ctx.theme.textDim,
        ),
      );
      paymentStates.forEach((status, i) => {
        const row = groups[i];
        const length = row?.quantity
          ? Math.max(1, Math.round((12 * row.quantity) / maximum))
          : 0;
        const color =
          status === "OVERDUE"
            ? ctx.theme.error
            : status === "PENDING" || status === "REFUNDED"
              ? ctx.theme.warn
              : ctx.theme.ok;
        const text =
          status.padEnd(12) +
          "━".repeat(length).padEnd(14) +
          String(row?.quantity ?? "—").padStart(5) +
          "   " +
          (row ? brl(row.value) : "✗ unavailable");
        finance.add(line(ctx, text, color));
      });
      const totals = line(
        ctx,
        total
          ? "All payments   " + total.quantity + "   " + brl(total.value)
          : "✗ Payment total unavailable",
        ctx.theme.textStrong,
      );
      totals.attributes = TextAttributes.BOLD;
      finance.add(totals);
    },
  };
}
