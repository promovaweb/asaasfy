/** Search grouped catalog operations and review a dry run before sending a request. */
import { BoxRenderable } from "@opentui/core";
import {
  catalog,
  describeOperation,
  searchOperations,
  type Operation,
} from "../../asaas/catalog.ts";
import { executeOperation, type Inputs } from "../../asaas/execute.ts";
import {
  accountFiles,
  choices,
  clear,
  connection,
  display,
  line,
  movement,
  section,
} from "../domain.ts";
import type { Screen, ScreenContext } from "../screen.ts";

/** Build a catalog browser whose pending results belong to the selected operation. */
export function createExplorer(): Screen {
  let list: ReturnType<typeof section>, detail: ReturnType<typeof section>;
  let filter = "",
    index = 0,
    generation = 0,
    running = false;
  let operation: Operation | undefined;
  let pending: Inputs | undefined;
  let ticker: ReturnType<typeof setInterval> | undefined;
  let move = (_delta: number) => {};
  function describe(ctx: ScreenContext) {
    pending = undefined;
    clear(detail);
    detail.title = " Operation ";
    detail.borderColor = ctx.theme.border;
    if (!operation) {
      detail.add(line(ctx, "○ Select an operation"));
      return;
    }
    for (const value of [
      operation.method + " " + operation.path,
      operation.title,
      operation.summary,
      ...[
        ...operation.pathParams,
        ...operation.queryParams,
        ...(operation.requestBody?.fields ?? []),
      ].map((f) => f.name + " · " + f.type + (f.required ? " · required" : "")),
    ]) {
      if (value) detail.add(line(ctx, value));
    }
    detail.scrollTo(0);
  }
  function render(ctx: ScreenContext) {
    clear(list);
    const results = searchOperations(filter).sort((a, b) =>
      a.group.localeCompare(b.group),
    );
    list.title =
      " Catalog · " + results.length + "/" + catalog.operations.length + " ";
    index = Math.max(0, Math.min(index, results.length - 1));
    operation = results[index] && describeOperation(results[index]!.id);
    if (!results.length)
      list.add(line(ctx, "○ No matches. Change the filter."));
    move = choices(
      ctx,
      list,
      [
        { title: "Method", width: 7 },
        { title: "Action", weight: 51 },
        { title: "Access", width: 9 },
      ],
      results.map((op) => ({
        cells: [
          {
            text: op.method,
            color: op.method === "GET" ? ctx.theme.ok : ctx.theme.warn,
          },
          op.command,
          {
            text: op.method === "GET" ? "○ read" : "! write",
            color: op.method === "GET" ? ctx.theme.textDim : ctx.theme.warn,
          },
        ],
        group: op.group,
      })),
      index,
      (i) => {
        if (running || index === i) return;
        index = i;
        operation = describeOperation(results[i]!.id);
        describe(ctx);
      },
    );
    describe(ctx);
    ctx.status(filter ? "/" + filter : "Catalog");
  }
  async function execute(ctx: ScreenContext) {
    const op = operation;
    if (!op || running) return;
    const current = generation;
    const inputs: Inputs = pending ?? {
      account: connection(ctx).name,
      path: {},
    };
    running = true;
    try {
      if (!pending) {
        for (const field of op.pathParams) {
          const value = await ctx.prompt({
            title: op.command,
            label: field.name,
            validate: (v) => (v.trim() ? undefined : "Required"),
          });
          if (value === undefined) return;
          inputs.path![field.name] = value;
        }
        for (const part of ["query", "body"] as const) {
          if (part === "query" ? !op.queryParams.length : !op.requestBody)
            continue;
          const fields =
            part === "query" ? op.queryParams : op.requestBody!.fields;
          const value = await ctx.prompt({
            title: part === "query" ? "Query parameters" : "Request body",
            label:
              "JSON · " +
              fields
                .slice(0, 4)
                .map((f) => f.name)
                .join(", "),
            secret: part === "body",
            validate: (v) => {
              try {
                const parsed = JSON.parse(v || "{}");
                if (
                  part === "query" &&
                  (!parsed ||
                    typeof parsed !== "object" ||
                    Array.isArray(parsed))
                )
                  return "Enter a JSON object.";
              } catch {
                return "Enter valid JSON.";
              }
            },
          });
          if (value === undefined) return;
          if (value.trim()) inputs[part] = JSON.parse(value);
        }
        if (generation !== current) return;
        const plan = await executeOperation(op, { ...inputs, dryRun: true });
        if (generation !== current) return;
        clear(detail);
        detail.title = " Plan ";
        detail.borderColor = ctx.theme.warn;
        if (op.method !== "GET") detail.add(line(ctx, "All writes require confirmation before sending.", ctx.theme.warn));
        detail.add(line(ctx, display(plan)));
        pending = inputs;
        ctx.status("Review plan · execute again to send");
        return;
      }
      pending = undefined;
      const accepted =
        (!op.confirm && op.method === "GET") ||
        (await ctx.confirm({
          title: "Confirm operation",
          message: op.method + " " + op.path + " on " + inputs.account + "?",
          confirmLabel: "Execute",
          danger: true,
        }));
      if (generation !== current) return;
      if (!accepted) {
        describe(ctx);
        ctx.status("Canceled");
        return;
      }
      clear(detail);
      detail.title = " Progress ";
      detail.borderColor = ctx.theme.accent;
      const progress = line(ctx, "… Sending request · 0/1");
      detail.add(progress);
      const started = Date.now();
      ticker = setInterval(() => {
        progress.content =
          "… Sending request · 0/1 · " +
          Math.floor((Date.now() - started) / 1000) +
          " s";
      }, 1000);
      const result = await executeOperation(op, { ...inputs, confirm: true });
      if (generation !== current) return;
      clear(detail);
      detail.title = " Result ";
      detail.borderColor = ctx.theme.ok;
      detail.add(line(ctx, "✓ Completed · 1/1", ctx.theme.ok));
      detail.add(line(ctx, display(result)));
    } catch (e) {
      if (generation === current) {
        clear(detail);
        detail.title = " Result ";
        detail.borderColor = ctx.theme.error;
        detail.add(line(ctx, "✗ " + (e as Error).message, ctx.theme.error));
      }
    } finally {
      if (current === generation) {
        running = false;
        clearInterval(ticker);
        ticker = undefined;
      }
    }
  }
  return {
    id: "explorer",
    title: "Explorer",
    icon: "docs",
    description: "Browse and execute catalog operations",
    watch: accountFiles,
    actions: [
      {
        keys: ["/"],
        description: "filter",
        run: async (ctx) => {
          if (running) return;
          const v = await ctx.prompt({
            title: "Filter catalog",
            label: "Group, operation or route",
            initial: filter,
          });
          if (v !== undefined) {
            filter = v;
            index = 0;
            render(ctx);
          }
        },
      },
      { keys: ["x"], description: "execute", run: execute },
      ...movement((d) => {
        if (!running) move(d);
      }),
    ],
    mount(ctx) {
      const root = new BoxRenderable(ctx.renderer, {
        flexDirection: ctx.layout() === "compact" ? "column" : "row",
        flexGrow: 1,
        minHeight: 0,
      });
      list = section(ctx, "Catalog");
      detail = section(ctx, "Operation");
      if (ctx.layout() !== "compact") {
        list.width = "40%";
        list.flexShrink = 0;
        detail.flexBasis = 0;
        list.flexGrow = 0;
      } else {
        list.height = "50%";
        list.flexGrow = 0;
      }
      root.add(list);
      root.add(detail);
      return root;
    },
    onEnter(ctx) {
      if (ctx.catalogFilter !== undefined) {
        const sync = ctx.catalogFilter === "@sync";
        filter = sync ? "" : ctx.catalogFilter;
        ctx.catalogFilter = undefined;
        index = 0;
        render(ctx);
        if (sync) {
          clear(detail);
          detail.title = " Synchronization ";
          detail.add(
            line(
              ctx,
              [
                "Last sync: " + catalog.syncedAt,
                "API version: " + catalog.apiVersion,
                catalog.groups.length +
                  " groups · " +
                  catalog.operations.length +
                  " operations",
                "Source: " + catalog.source,
                "Check from the repository: bun run sync:asaas -- --check",
              ].join("\n"),
            ),
          );
        }
      } else render(ctx);
    },
    onLeave() {
      generation++;
      running = false;
      pending = undefined;
      clearInterval(ticker);
      ticker = undefined;
    },
  };
}
