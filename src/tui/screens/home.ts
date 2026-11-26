/** Responsive module menu with live summaries from the selected Asaas account. */
import { formatMoney, formatDate } from "../../cli/render.ts";
import { BoxRenderable, TextRenderable, t } from "@opentui/core";
import { listAccounts } from "../../asaas/accounts.ts";
import { catalog, describeOperation } from "../../asaas/catalog.ts";
import { executeOperation } from "../../asaas/execute.ts";
import { accountFiles, clear, connection, line, reload } from "../domain.ts";
import {
  homeSummary,
  paymentStates,
  type PaymentAmount,
} from "../home-summary.ts";
import { recentActivity } from "../recent-activity.ts";
import { clickable } from "../pointer.ts";
import { shortcutBadge } from "../icons.ts";
import type { Screen, ScreenContext } from "../screen.ts";

export const modules = [
  ["account", "Account", "overview"],
  ["accounts", "Accounts", "vault"],
  ["payments", "Payments", "list"],
  ["customers", "Customers", "list"],
  ["pix", "Pix", "terminal"],
  ["explorer", "Explorer", "docs"],
  ["sync", "Sync", "refresh"],
] as const;

/** Open a module, including the Pix and catalog synchronization views. */
export function openModule(ctx: ScreenContext, index: number) {
  const module = modules[index];
  if (!module) return;
  if (module[0] !== "accounts") {
    try {
      connection(ctx);
    } catch {
      ctx.notify("Add or select an account first.", "warn");
      return;
    }
  }
  if (module[0] === "pix" || module[0] === "sync") {
    ctx.catalogFilter = module[0] === "pix" ? "pix" : "";
    if (module[0] === "sync") ctx.catalogFilter = "@sync";
    ctx.goTo("explorer");
  } else ctx.goTo(module[0]);
}

/** Build a live module grid with no network work before an account exists. */
export function createHome(): Screen {
  let generation = 0,
    index = 1,
    columns = 3;
  let available = false;
  let cards: BoxRenderable[] = [],
    summaries: TextRenderable[] = [];
  let secondary: TextRenderable[] = [];
  let activity: ReturnType<typeof recentActivity>;
  let dashboard: ReturnType<typeof homeSummary> | undefined;
  let next: TextRenderable;
  const select = (ctx: ScreenContext, i: number) => {
    if (!available && i !== 1) return;
    index = i;
    cards.forEach((card, n) => {
      card.borderColor = n === i ? ctx.theme.borderActive : ctx.theme.border;
      card.backgroundColor =
        n === i ? ctx.theme.surfaceHigh : ctx.theme.surface;
      (card.getChildren()[0] as TextRenderable).fg =
        n === i
          ? ctx.theme.accent
          : available || n === 1
            ? ctx.theme.text
            : ctx.theme.textDim;
    });
  };
  return {
    id: "home",
    title: "Home",
    icon: "overview",
    description: "Account dashboard and module menu",
    watch: accountFiles,
    actions: [
      reload,
      {
        keys: ["return", "enter"],
        label: "Enter",
        description: "open",
        run: (ctx) => openModule(ctx, index),
      },
    ],
    onKey(key, ctx) {
      const delta = (
        {
          h: -1,
          left: -1,
          l: 1,
          right: 1,
          j: columns,
          down: columns,
          k: -columns,
          up: -columns,
        } as Record<string, number>
      )[key];
      if (!delta) return false;
      const target = Math.max(0, Math.min(cards.length - 1, index + delta));
      select(ctx, target);
      if (available) cards[target]?.focus();
      return true;
    },
    mount(ctx) {
      cards = [];
      secondary = [];
      dashboard = undefined;
      summaries = [];
      try {
        connection(ctx);
        available = true;
      } catch {
        available = false;
        index = 1;
      }
      const root = new BoxRenderable(ctx.renderer, {
        flexGrow: 1,
        flexDirection: "column",
        minHeight: 0,
      });
      next = line(
        ctx,
        available ? "→ Review active account" : "→ Add your first account",
        ctx.theme.accent,
      );
      clickable(ctx.renderer, next, {
        onClick: () => openModule(ctx, available ? 0 : 1),
      });
      root.add(next);
      columns = ctx.renderer.width >= 100 ? 4 : 3;
      let row: BoxRenderable;
      modules.forEach(([id, title, icon], i) => {
        if (i % columns === 0) {
          row = new BoxRenderable(ctx.renderer, {
            flexDirection: "row",
            gap: 1,
            flexShrink: 0,
            height: ctx.renderer.height < 20 ? 4 : 5,
          });
          root.add(row);
        }
        const card = new BoxRenderable(ctx.renderer, {
          width: (Math.floor(98 / columns) + "%") as `${number}%`,
          border: true,
          borderStyle: "rounded",
          paddingX: ctx.renderer.width >= 80 ? 1 : 0,
        });
        const caption = new TextRenderable(ctx.renderer, {
          content: t`${shortcutBadge(String(i + 1), ctx.theme)} ${ctx.icons[icon]} ${title}`,
          wrapMode: "none",
        });
        card.add(caption);
        const summary = line(ctx, "", ctx.theme.textDim);
        card.add(summary);
        const metric = line(ctx, "", ctx.theme.text);
        metric.wrapMode = "none";
        metric.truncate = true;
        metric.height = 1;
        metric.visible = ctx.renderer.height >= 20;
        card.add(metric);
        secondary.push(metric);
        if (available || id === "accounts")
          clickable(ctx.renderer, card, {
            onClick: () => openModule(ctx, i),
            onFocus: () => select(ctx, i),
          });
        cards.push(card);
        summaries.push(summary);
        row.add(card);
      });
      if (available && ctx.renderer.width >= 100 && ctx.renderer.height >= 26) {
        dashboard = homeSummary(ctx, connection(ctx).name);
        root.add(dashboard.root);
      }
      activity = available ? recentActivity(ctx) : undefined;
      if (activity) root.add(activity.root);
      select(ctx, index);
      return root;
    },
    async onEnter(ctx) {
      const current = ++generation;
      let count = 0;
      try {
        count = listAccounts().length;
      } catch {
        next.content = "✗ Check vault access";
      }
      if (!available && count) {
        next.content = "→ Select an account";
        clickable(ctx.renderer, next, { onClick: () => ctx.goTo("accounts") });
      }
      const values = [
        available ? "… Balance" : "○ Locked",
        count + " saved",
        "… Payments",
        "… Customers",
        catalog.operations.filter((op) => op.group.startsWith("pix")).length +
          " operations",
        catalog.operations.length + " operations",
        formatDate(catalog.syncedAt.slice(0, 10)),
      ];
      summaries.forEach((node, i) => {
        node.content = available || i === 1 ? values[i]! : "○ Locked";
      });
      if (!available) return;
      const { name, environment } = connection(ctx);
      const pixGroups = catalog.groups.filter((g) =>
        g.slug.startsWith("pix"),
      ).length;
      const metrics = [
        environment,
        "Active: " + name,
        "… Overdue",
        "… Latest",
        pixGroups + " groups",
        catalog.groups.length + " groups",
        "API " + catalog.apiVersion,
      ];
      secondary.forEach((node, i) => {
        node.content = metrics[i]!;
      });
      async function load(id: string, query: Record<string, unknown> = {}) {
        try {
          return (await executeOperation(describeOperation(id), {
            account: name,
            query,
          })) as Record<string, unknown>;
        } catch {
          return undefined;
        }
      }
      async function stats(
        status?: string,
      ): Promise<PaymentAmount | undefined> {
        const row = await load(
          "estatisticas-de-cobrancas",
          status ? { status } : {},
        );
        return typeof row?.quantity === "number" &&
          typeof row.value === "number"
          ? { quantity: row.quantity, value: row.value }
          : undefined;
      }
      await Promise.all([
        activity?.load(name, () => generation === current),
        load("recuperar-saldo-da-conta").then((row) => {
          if (current !== generation) return;
          const text =
            typeof row?.balance === "number"
              ? formatMoney(row.balance)
              : "✗ Balance unavailable";
          summaries[0]!.content = text;
          if (dashboard) dashboard.balance.content = "Balance   " + text;
        }),
        load("consultar-situacao-cadastral-da-conta").then((row) => {
          if (current !== generation) return;
          secondary[0]!.content =
            environment +
            " · " +
            String(row?.general ?? "unknown").toLowerCase();
          if (row) dashboard?.showApprovals(row);
          else if (dashboard) {
            clear(dashboard.approvals);
            dashboard.approvals.add(
              line(ctx, "✗ Approvals unavailable", ctx.theme.error),
            );
          }
        }),
        load("listar-clientes", { limit: 1 }).then((row) => {
          if (current !== generation) return;
          summaries[3]!.content = row
            ? String(row.totalCount ?? "—") + " total"
            : "✗ Load failed";
          secondary[3]!.content =
            Array.isArray(row?.data) && row.data.length
              ? String(row.data[0]?.name ?? "Unnamed customer")
              : "○ No recent customer";
        }),
        (async () => {
          const states = dashboard ? [...paymentStates] : ["OVERDUE"];
          const [total, ...groups] = await Promise.all([
            stats(),
            ...states.map(stats),
          ]);
          if (current !== generation) return;
          summaries[2]!.content = total
            ? total.quantity + " total"
            : "✗ Total unavailable";
          const overdue = groups[states.indexOf("OVERDUE")];
          secondary[2]!.content = overdue
            ? overdue.quantity + " overdue"
            : "✗ Overdue unavailable";
          dashboard?.showPayments(groups, total);
        })(),
      ]);
    },
    onLeave() {
      generation++;
    },
  };
}
