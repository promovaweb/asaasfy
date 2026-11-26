/** Shared account context, bordered panels and selection controls for Asaas screens. */
import {
  BoxRenderable,
  TextAttributes,
  ScrollBoxRenderable,
  TextRenderable,
  type ColorInput,
} from "@opentui/core";
import { formatField } from "../cli/render.ts";
import { resolveAccount } from "../asaas/accounts.ts";
import { paths } from "../config/paths.ts";
import { clickable } from "./pointer.ts";
import type { ScreenContext, ScreenAction } from "./screen.ts";

/** Only public connection metadata crosses into renderables. */
export function connection(ctx: ScreenContext) {
  const { name, environment } = resolveAccount(ctx.accountName);
  return { name, environment };
}

/** Files whose changes invalidate the displayed account. */
export const accountFiles = () => [
  paths.settings(),
  paths.credentials(),
  paths.masterKey(),
];

/** Common action for restarting the active screen's load. */
export const reload: ScreenAction = {
  keys: ["r"],
  description: "reload",
  run: (ctx) => ctx.refresh(),
};

/** Build a scrollable, bordered content area. */
export function section(ctx: ScreenContext, title: string) {
  return new ScrollBoxRenderable(ctx.renderer, {
    title: " " + title + " ",
    border: true,
    borderStyle: "rounded",
    borderColor: ctx.theme.borderActive,
    paddingX: 1,
    flexGrow: 1,
    minHeight: 0,
    minWidth: 0,
    scrollX: false,
  });
}

/** Create a text row in the terminal palette. */
export function line(
  ctx: ScreenContext,
  content: string,
  fg: ColorInput = ctx.theme.text,
) {
  return new TextRenderable(ctx.renderer, { content, fg, flexShrink: 0 });
}

/** Remove previous children when a panel changes state. */
export function clear(box: BoxRenderable) {
  for (const child of box.getChildren()) child.destroyRecursively();
}

export interface Column {
  title: string;
  weight?: number;
  width?: number;
  align?: "left" | "right";
}

type Cell = string | { text: string; color: ColorInput };

/** Render aligned column headers and rows with terminal-cell-aware truncation. */
export function choices(
  ctx: ScreenContext,
  box: ScrollBoxRenderable,
  columns: Column[],
  items: { cells: Cell[]; group?: string }[],
  initial: number,
  change: (index: number) => void,
  open?: () => void,
) {
  let index = Math.min(initial, items.length - 1);
  const rows: BoxRenderable[] = [];
  function row(cells: Cell[], header = false) {
    const node = new BoxRenderable(ctx.renderer, {
      height: 1,
      width: "100%",
      flexDirection: "row",
      flexShrink: 0,
    });
    node.add(
      new TextRenderable(ctx.renderer, {
        content: "  ",
        width: 2,
        height: 1,
        flexShrink: 0,
        fg: ctx.theme.keyText,
      }),
    );
    columns.forEach((column, i) => {
      const data = cells[i] ?? "";
      const text = (typeof data === "string" ? data : data.text)
        .replace(/\s+/g, " ")
        .trim();
      const slot = new BoxRenderable(ctx.renderer, {
        flexBasis: column.width ?? 0,
        flexGrow: column.width ? 0 : (column.weight ?? 1),
        flexShrink: column.width ? 0 : 1,
        minWidth: 0,
        paddingRight: 1,
        flexDirection: "row",
        justifyContent: column.align === "right" ? "flex-end" : "flex-start",
      });
      const cell = new TextRenderable(ctx.renderer, {
        content: text,
        height: 1,
        minWidth: 0,
        flexShrink: 1,
        truncate: true,
        wrapMode: "none",
        fg: header
          ? ctx.theme.textDim
          : typeof data === "string"
            ? ctx.theme.text
            : data.color,
        attributes: header ? TextAttributes.BOLD : TextAttributes.NONE,
      });
      slot.add(cell);
      node.add(slot);
    });
    box.add(node);
    return node;
  }
  row(
    columns.map((c) => c.title),
    true,
  );
  function paint(i: number) {
    const node = rows[i];
    if (!node) return;
    const selected = i === index;
    node.backgroundColor = selected ? ctx.theme.accent : ctx.theme.background;
    const [marker, ...slots] = node.getChildren();
    (marker as TextRenderable).content = selected ? "▌ " : "  ";
    slots.forEach((slot, col) => {
      const cell = slot.getChildren()[0] as TextRenderable;
      const data = items[i]!.cells[col];
      cell.fg =
        typeof data === "object"
          ? data.color
          : selected
            ? ctx.theme.keyText
            : ctx.theme.text;
      cell.attributes = selected ? TextAttributes.BOLD : TextAttributes.NONE;
    });
  }
  function select(i: number) {
    if (!rows[i]) return;
    const previous = index;
    index = i;
    paint(previous);
    paint(i);
    box.scrollChildIntoView(rows[i]!);
    change(i);
  }
  const counts = new Map<string, number>();
  for (const item of items)
    if (item.group) counts.set(item.group, (counts.get(item.group) ?? 0) + 1);
  items.forEach((item, i) => {
    if (item.group && item.group !== items[i - 1]?.group) {
      const heading = line(
        ctx,
        item.group + " · " + counts.get(item.group),
        ctx.theme.accentSecondary,
      );
      heading.attributes = TextAttributes.BOLD;
      box.add(heading);
    }
    const node = row(item.cells);
    rows.push(node);
    clickable(ctx.renderer, node, {
      onClick: () => {
        node.focus();
        select(i);
        open?.();
      },
      onActivate: () => {
        select(i);
        open?.();
      },
      onFocus: () => select(i),
    });
    paint(i);
  });
  return (delta: number) => {
    const i = Math.max(0, Math.min(items.length - 1, index + delta));
    rows[i]?.focus();
    select(i);
  };
}

/** Place a selection detail beside its list when at least 120 columns are available. */
export function withDetail(
  ctx: ScreenContext,
  list: ScrollBoxRenderable,
  title: string,
) {
  if (ctx.layout() !== "wide") return { root: list, detail: undefined };
  const root = new BoxRenderable(ctx.renderer, {
    flexDirection: "row",
    flexGrow: 1,
    minHeight: 0,
    gap: 2,
  });
  const detail = section(ctx, title);
  list.width = "62%";
  list.flexGrow = 0;
  list.flexShrink = 0;
  detail.flexBasis = 0;
  detail.borderColor = ctx.theme.border;
  root.add(list);
  root.add(detail);
  return { root, detail };
}

/** Replace a detail panel with labeled public values. */
export function describeRows(
  ctx: ScreenContext,
  detail: ScrollBoxRenderable | undefined,
  fields: [string, unknown][],
) {
  if (!detail) return;
  clear(detail);
  if (!fields.length)
    detail.add(line(ctx, "○ No selection", ctx.theme.textDim));
  for (const [field, value] of fields) {
    detail.add(line(ctx, field, ctx.theme.textDim));
    detail.add(line(ctx, String(value ?? "—")));
  }
}

/** Pair conventional arrow and vi navigation with accessible action hints. */
export function movement(move: (delta: number) => void): ScreenAction[] {
  return [
    {
      keys: ["down", "j"],
      label: "↓",
      description: "next",
      hidden: true,
      run: () => move(1),
    },
    {
      keys: ["up", "k"],
      label: "↑",
      description: "previous",
      hidden: true,
      run: () => move(-1),
    },
  ];
}

function displayValue(value: unknown, key = "", parent = ""): unknown {
  if (Array.isArray(value))
    return value.map((item) => displayValue(item, key, parent));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([field, item]) => [
        field,
        displayValue(item, field, key),
      ]),
    );
  }
  if (typeof value === "number" || typeof value === "string") {
    const formatted = formatField(key, value, parent);
    if (formatted && formatted !== String(value)) return formatted;
  }
  return value;
}

/** Localize dates and financial values in the Explorer's read-only request and response views. */
export function display(value: unknown): string {
  const formatted = displayValue(value);
  return typeof formatted === "string"
    ? formatted
    : (JSON.stringify(formatted, null, 2) ?? "—");
}
