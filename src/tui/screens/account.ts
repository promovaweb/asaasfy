/** Render commercial, balance, approval, wallet and fee information. */
import { accountInfo } from "../../asaas/accounts.ts";
import {
  accountFiles,
  clear,
  display,
  line,
  reload,
  section,
} from "../domain.ts";
import type { Screen } from "../screen.ts";

/** Build the active account dashboard. */
export function createAccount(): Screen {
  let box: ReturnType<typeof section>;
  let generation = 0;
  return {
    id: "account",
    title: "Account",
    description: "Commercial and financial overview",
    icon: "overview",
    actions: [reload],
    watch: accountFiles,
    mount(ctx) {
      box = section(ctx, "Account overview");
      return box;
    },
    onLeave() {
      generation++;
    },
    async onEnter(ctx) {
      const current = ++generation;
      clear(box);
      box.add(line(ctx, "… Loading account information"));
      try {
        const info = await accountInfo(ctx.accountName);
        if (current !== generation) return;
        clear(box);
        const statuses = Object.entries(info.status ?? {}).filter(
          ([key, v]) => key !== "object" && typeof v === "string",
        );
        const individual = statuses.filter(
          ([key]) => !["general", "status"].includes(key),
        );
        const states = (individual.length ? individual : statuses).map(
          ([, value]) => value,
        );
        const approved = states.filter((v) => v === "APPROVED").length;
        const filled = states.length
          ? Math.floor((10 * approved) / states.length)
          : 0;
        const percent = states.length
          ? " · " + Math.floor((100 * approved) / states.length) + "%"
          : "";
        box.add(
          line(
            ctx,
            "Approvals  " +
              "━".repeat(filled) +
              "─".repeat(10 - filled) +
              "  " +
              approved +
              "/" +
              states.length +
              percent,
            ctx.theme.accent,
          ),
        );
        for (const status of new Set(states)) {
          const count = states.filter((v) => v === status).length;
          const ok = status === "APPROVED";
          box.add(
            line(
              ctx,
              (ok ? "✓ " : "! ") +
                status +
                "  " +
                "━".repeat(count) +
                " " +
                count,
              ok ? ctx.theme.ok : ctx.theme.warn,
            ),
          );
        }
        for (const [label, value] of [
          ["Balance", info.balance],
          ["Commercial information", info.commercialInfo],
          ["Approval status", info.status],
          ["Wallet ID", info.walletId],
          ["Fees", info.fees],
        ] as const) {
          box.add(line(ctx, label, ctx.theme.accentSecondary));
          if (
            value != null &&
            typeof value === "object" &&
            Object.keys(value).length
          ) {
            for (const [field, item] of Object.entries(value)) {
              if (field === "object") continue;
              box.add(line(ctx, field.padEnd(20) + " " + display(item)));
            }
          } else
            box.add(
              line(
                ctx,
                value == null || display(value) === "{}"
                  ? "○ No data returned"
                  : display(value),
              ),
            );
        }
        ctx.status(info.name + " · " + info.environment);
      } catch (e) {
        if (current === generation) {
          clear(box);
          box.add(
            line(
              ctx,
              "✗ " + (e as Error).message + " Reload to retry.",
              ctx.theme.error,
            ),
          );
        }
      }
    },
  };
}
