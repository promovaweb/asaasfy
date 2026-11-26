/** Browse paginated Asaas collections with shared filtering, selection and totals. */
import { formatMoney, formatDate } from "../cli/render.ts";
import { paymentCustomers } from "./payment-data.ts";
import { describeOperation } from "../asaas/catalog.ts";
import { executeOperation } from "../asaas/execute.ts";
import {
  accountFiles,
  choices,
  connection,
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
  let names = new Map<string, string>();
  let fields: [string, unknown][] = [];
  function open(ctx: ScreenContext) {
    if (!payments || detail || !ready || !fields.length) return;
    move(0);
    void ctx.choose({
      title: "Payment details",
      detail: fields
        .map(([label, value]) => label + "  " + (value ?? "—"))
        .join("\n"),
      items: ["Close"],
    });
  }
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
              String(row.description ?? "").trim() ||
                String(row.billingType ?? "—"),
              names.get(String(row.customer)) ?? "—",
              formatDate(String(row.dueDate ?? "—")),
              typeof row.value === "number" ? formatMoney(row.value) : "—",
              typeof row.netValue === "number"
                ? formatMoney(row.netValue)
                : "—",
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
      .filter(
        ({ cells, row }) =>
          String(row.id).toLowerCase().includes(filter.toLowerCase()) ||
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
      fields = row
        ? [
            ["Customer", names.get(String(row.customer)) ?? row.customer],
            [
              "Amount",
              typeof row.value === "number" ? formatMoney(row.value) : "—",
            ],
            [
              "Net",
              typeof row.netValue === "number"
                ? formatMoney(row.netValue)
                : "—",
            ],
            ["Due date", formatDate(String(row.dueDate ?? "—"))],
            ["Billing method", row.billingType],
            ["Invoice URL", row.invoiceUrl],
            ["ID", row.id],
          ]
        : [];
      describeRows(ctx, detail, fields);
    }
    const amountColumn = ctx.renderer.width < 80 ? { width: 9 } : { weight: 18 };
    const columns = payments
      ? [
          { title: "Description", weight: 24 },
          { title: "Customer", weight: 22 },
          { title: "Due date", width: 11 },
          { title: "Amount", ...amountColumn, align: "right" as const },
          { title: "Net", ...amountColumn, align: "right" as const },
          { title: "Status", weight: 22 },
        ]
      : [
          { title: "Name", weight: 28 },
          { title: "ID", weight: 19 },
          { title: "Email", weight: 31 },
          { title: "Status", weight: 22 },
        ];
    const initial = Math.min(selected, items.length - 1);
    move = choices(
      ctx,
      box,
      columns,
      items,
      initial,
      select,
      payments ? () => open(ctx) : undefined,
    );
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
        ? "Total " +
            formatMoney(items.reduce((sum, item) => sum + item.value, 0))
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
      {
        keys: ["return", "enter"],
        label: "Enter",
        description: "details",
        hidden: true,
        run: open,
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
        const account = connection(ctx).name;
        const result = (await executeOperation(
          describeOperation(payments ? "listar-cobrancas" : "listar-clientes"),
          { account, all: true },
        )) as { data: Record<string, unknown>[] };
        if (current !== generation) return;
        const customers = payments
          ? await paymentCustomers(
              ctx,
              account,
              result.data,
              () => current === generation,
            )
          : new Map<string, string>();
        if (current !== generation) return;
        names = customers;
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
