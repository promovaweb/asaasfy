/** Browse paginated Asaas collections with shared filtering, selection and totals. */
import { describeOperation } from "../asaas/catalog.ts";
import { executeOperation } from "../asaas/execute.ts";
import {
  accountFiles,
  choices,
  withDetail,
  describeRows,
  clear,
  line,
  movement,
  reload,
  section,
} from "./domain.ts";
import type { Screen, ScreenContext } from "./screen.ts";

/** Build an independent collection view with stale-response protection. */
export function createRecords(id: "payments" | "customers"): Screen {
  const payments = id === "payments";
  const title = payments ? "Payments" : "Customers";
  let filter = "",
    generation = 0,
    selected = 0;
  let rows: Record<string, unknown>[] = [];
  let ready = false;
  let detail: ReturnType<typeof section> | undefined;
  let box: ReturnType<typeof section>;
  let move = (_delta: number) => {};
  function render(ctx: ScreenContext) {
    clear(box);
    const items = rows
      .map((row) => {
        const status = String(
          row.status ??
            (payments ? "UNKNOWN" : row.deleted ? "INACTIVE" : "ACTIVE"),
        );
        const ok = [
          "ACTIVE",
          "RECEIVED",
          "CONFIRMED",
          "RECEIVED_IN_CASH",
        ].includes(status);
        const failed = ["REFUNDED", "INACTIVE"].includes(status);
        const badge = {
          text: (ok ? "✓ " : failed ? "✗ " : "! ") + status,
          color: ok
            ? ctx.theme.ok
            : failed || status === "OVERDUE"
              ? ctx.theme.error
              : ctx.theme.warn,
        };
        const value = Number(row.value ?? 0);
        const cells = payments
          ? [
              String(row.description ?? row.customer ?? "—"),
              String(row.id),
              value.toFixed(2),
              badge,
            ]
          : [
              String(row.name ?? "—"),
              String(row.id),
              String(row.email ?? "—"),
              badge,
            ];
        return { row, cells, value };
      })
      .filter(({ cells }) =>
        cells.some((cell) =>
          (typeof cell === "string" ? cell : cell.text)
            .toLowerCase()
            .includes(filter.toLowerCase()),
        ),
      );
    box.title =
      " " +
      title +
      " · " +
      items.length +
      "/" +
      rows.length +
      (filter ? " · /" + filter : "") +
      " ";
    function select(i: number) {
      selected = Math.max(0, i);
      const row = items[i]?.row;
      describeRows(
        ctx,
        detail,
        row
          ? [
              ["Customer", row.customer],
              ["Amount", "BRL " + Number(row.value).toFixed(2)],
              ["Due date", row.dueDate],
              ["Billing method", row.billingType],
              ["Invoice URL", row.invoiceUrl],
            ]
          : [],
      );
    }
    const columns = payments
      ? [
          { title: "Description", weight: 35 },
          { title: "ID", weight: 19 },
          { title: "BRL", weight: 19, align: "right" as const },
          { title: "Status", weight: 27 },
        ]
      : [
          { title: "Name", weight: 28 },
          { title: "ID", weight: 19 },
          { title: "Email", weight: 31 },
          { title: "Status", weight: 22 },
        ];
    const initial = Math.min(selected, items.length - 1);
    move = choices(ctx, box, columns, items, initial, select);
    select(initial);
    if (!items.length)
      box.add(
        line(
          ctx,
          filter
            ? "○ No matches. Change the filter."
            : "○ No " + id + " for this account.",
        ),
      );

    ctx.status(
      payments
        ? "Total BRL " +
            items.reduce((sum, item) => sum + item.value, 0).toFixed(2)
        : items.length + (items.length === 1 ? " customer" : " customers"),
    );
  }
  return {
    id,
    title,
    description: "Filter " + id + " and inspect totals",
    icon: "list",
    watch: accountFiles,
    actions: [
      {
        keys: ["/"],
        description: "filter",
        run: async (ctx) => {
          const value = await ctx.prompt({
            title: "Filter " + id,
            label: payments ? "Status, description or ID" : "Name, email or ID",
            initial: filter,
          });
          if (value !== undefined) {
            filter = value;
            selected = 0;
            if (ready) render(ctx);
          }
        },
      },
      reload,
      ...movement((d) => move(d)),
    ],
    mount(ctx) {
      box = section(ctx, title);
      if (!payments) return box;
      const layout = withDetail(ctx, box, "Payment details");
      detail = layout.detail;
      return layout.root;
    },
    onLeave() {
      generation++;
      ready = false;
    },
    async onEnter(ctx) {
      const current = ++generation;
      ready = false;
      rows = [];
      move = () => {};
      clear(box);
      box.add(line(ctx, "… Loading " + id));
      try {
        const result = (await executeOperation(
          describeOperation(payments ? "listar-cobrancas" : "listar-clientes"),
          { account: ctx.accountName, all: true },
        )) as { data: Record<string, unknown>[] };
        if (current !== generation) return;
        rows = result.data;
        ready = true;
        render(ctx);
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
