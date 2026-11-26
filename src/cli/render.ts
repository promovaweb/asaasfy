/**
 * Text rendering for Asaas payloads.
 *
 * Listings become aligned tables whose columns come from the catalog group
 * (`payments`, `customers`, `transfers` and so on) and objects become labeled
 * key/value blocks, with nested objects in their own section. Currency uses
 * Brazilian formatting (`R$ 129,90`), civil dates become `26/11/2026` without
 * time-zone conversion and columns shrink with an ellipsis to the terminal
 * width. Nothing here touches the `--json` payload: it only builds `text`.
 */
import { color } from "./format.ts";

/** Terminal width used to lay tables out, falling back to 100 columns. */
export function terminalWidth(): number {
  const fromTerminal = process.stdout.isTTY ? process.stdout.columns : undefined;
  const fromEnv = Number(process.env.COLUMNS);
  const columns = fromTerminal ?? (Number.isSafeInteger(fromEnv) ? fromEnv : undefined);
  if (columns === undefined || !Number.isFinite(columns) || columns < 40) return 100;
  return Math.min(Math.floor(columns), 200);
}

/** Formats a number as Brazilian currency, e.g. `R$ 1.234,50`. */
export function formatMoney(value: number): string {
  const cents = Math.round(Math.abs(value) * 100);
  const integer = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${value < 0 ? "-" : ""}R$ ${integer},${String(cents % 100).padStart(2, "0")}`;
}

/** Formats a number as a percentage with a comma, e.g. `2,99%`. */
export function formatPercent(value: number): string {
  const text = Number.isInteger(value) ? String(value) : value.toFixed(2).replace(".", ",");
  return `${text}%`;
}

/**
 * Rewrites an ISO 8601 date, with or without time, as `26/11/2026` without
 * shifting the calendar day. The clock keeps its own zone label (`UTC` for
 * `Z`), so nothing is converted. Any other shape is returned untouched.
 */
export function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/.exec(value);
  if (!match) return value;
  const [, year, month, day, time, seconds, zone] = match;
  const clock = time ? ` ${time}${seconds && seconds !== "00" ? `:${seconds}` : ""}` : "";
  const suffix = zone === "Z" ? " UTC" : zone ? ` ${zone}` : "";
  return `${day}/${month}/${year}${clock}${suffix}`;
}

/** Punctuates a CPF or CNPJ stored as digits. */
export function formatDocument(value: unknown): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length === 11) return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
  if (digits.length === 14) return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  return String(value ?? "");
}

/** Hides all but the last two digits of a CPF or CNPJ. */
export function maskDocument(value: unknown): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return "—";
  if (digits.length === 11) return `***.***.***-${digits.slice(-2)}`;
  if (digits.length === 14) return `**.***.***/****-${digits.slice(-2)}`;
  if (digits.length <= 2) return "*".repeat(digits.length);
  return `${"*".repeat(digits.length - 2)}${digits.slice(-2)}`;
}

const LABELS: Record<string, string> = {
  id: "ID",
  url: "URL",
  cpfcnpj: "CPF/CNPJ",
  pix: "Pix",
  pixqr: "Pix QR",
  qr: "QR",
  api: "API",
  ted: "TED",
  ibge: "IBGE",
  cep: "CEP",
  ccv: "CCV",
};

/** Turns an API field name into a short human label (`dueDate` → `Due date`). */
export function label(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return key;
  const acronym = LABELS[words.join("").toLowerCase()];
  if (acronym) return acronym;
  return words
    .map((word, index) => {
      const known = LABELS[word.toLowerCase()];
      if (known) return known;
      return index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word.toLowerCase();
    })
    .join(" ");
}

const MONEY_FIELDS = new Set([
  "balance",
  "value",
  "netValue",
  "originalValue",
  "paymentValue",
  "installmentValue",
  "interestValue",
  "feeValue",
  "defaultValue",
  "discountValue",
  "operationValue",
  "fixedFeeValue",
  "fixedFeeValueWithDiscount",
  "minimumFeeValue",
  "maximumFeeValue",
  "transferFee",
  "incomeValue",
  "monthlyFeeValue",
  "messagingFeeValue",
  "phoneCallFeeValue",
  "whatsAppFeeValue",
  "legalPersonFeeValue",
  "naturalPersonFeeValue",
]);

function isPercentField(key: string, parent?: string): boolean {
  return (
    key === "percentage" ||
    key === "percentageFee" ||
    key === "defaultPercentage" ||
    /Percentage$/.test(key) ||
    ((parent === "fine" || parent === "interest") && key === "value")
  );
}

function isMoneyField(key: string, parent?: string): boolean {
  if (isPercentField(key, parent)) return false;
  return MONEY_FIELDS.has(key) || /Value$/.test(key);
}

/**
 * Formats a scalar by the meaning of its field: currency, percentage,
 * civilian date or boolean. `null`, `undefined` and empty strings become an
 * empty string so callers decide whether to show a placeholder.
 */
export function formatField(key: string, value: unknown, parent?: string): string {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (typeof value === "number") {
    if (isPercentField(key, parent)) return formatPercent(value);
    if (isMoneyField(key, parent)) return formatMoney(value);
    return String(value);
  }
  if (typeof value === "string") {
    if (value.trim() === "") return "";
    const numeric = Number(value);
    if (isPercentField(key, parent) && Number.isFinite(numeric)) return formatPercent(numeric);
    if (isMoneyField(key, parent) && Number.isFinite(numeric)) return formatMoney(numeric);
    return formatDate(value);
  }
  return "";
}

/** Cell with optional paint applied after truncation and alignment. */
type Cell = string | { text: string; paint?: (value: string) => string };

/** One column of a text listing. */
export interface ListColumn {
  title: string;
  value: (row: Record<string, unknown>) => Cell;
  align?: "left" | "right";
}

/** Options shared by list and object rendering. */
export interface RenderOptions {
  /** Catalog group used to choose the listing columns. */
  group?: string;
  /** Named column set, used by commands that are not API groups. */
  columns?: string;
  /** Overrides the terminal width, used by tests. */
  width?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function field(title: string, key: string, align?: "left" | "right"): ListColumn {
  return {
    title,
    align,
    value: (row) => formatField(key, row[key]) || "—",
  };
}

function documentColumn(title: string, key: string): ListColumn {
  return { title, value: (row) => maskDocument(row[key]) };
}

function moneyColumn(title: string, key: string): ListColumn {
  return {
    title,
    align: "right",
    value: (row) => {
      const value = row[key];
      const number = typeof value === "number" ? value : Number(value);
      if (value === null || value === undefined || value === "" || !Number.isFinite(number)) return "—";
      return formatMoney(number);
    },
  };
}

const OK_STATUS = new Set([
  "ACTIVE",
  "APPROVED",
  "AUTHORIZED",
  "CONFIRMED",
  "DONE",
  "ENABLED",
  "PAID",
  "RECEIVED",
  "RECEIVED_IN_CASH",
]);
const BAD_STATUS = new Set([
  "CANCELED",
  "CANCELLED",
  "CHARGEBACK",
  "DELETED",
  "DENIED",
  "DISABLED",
  "EXPIRED",
  "FAILED",
  "INACTIVE",
  "OVERDUE",
  "REFUNDED",
  "REJECTED",
]);

/** Paints a status with a symbol that also survives without colors. */
export function statusCell(value: unknown): Cell {
  if (typeof value !== "string" || !value) return "—";
  if (OK_STATUS.has(value)) return { text: `✓ ${value}`, paint: color.ok };
  if (BAD_STATUS.has(value)) return { text: `✗ ${value}`, paint: color.error };
  return { text: `! ${value}`, paint: color.warn };
}

function statusColumn(title = "Status", key = "status"): ListColumn {
  return { title, value: (row) => statusCell(row[key]) };
}

function flagColumn(title: string, key: string, on: string, off: string): ListColumn {
  return {
    title,
    value: (row) => {
      const value = row[key];
      if (typeof value !== "boolean") return "—";
      return value
        ? { text: `✓ ${on}`, paint: color.ok }
        : { text: `✗ ${off}`, paint: color.error };
    },
  };
}

function transferDestination(row: Record<string, unknown>): string {
  const account = isRecord(row.bankAccount) ? row.bankAccount : {};
  const pix = typeof account.pixAddressKey === "string" ? account.pixAddressKey : "";
  if (pix) return pix;
  const bank = isRecord(account.bank) && typeof account.bank.name === "string" ? account.bank.name : "";
  const owner = [account.accountName, bank].filter((item): item is string => Boolean(item)).join(" · ");
  if (owner) return owner;
  return formatField("description", row.description) || "—";
}

/** Column sets keyed by catalog group plus the few ad-hoc listings. */
const COLUMNS: Record<string, ListColumn[]> = {
  payments: [
    field("ID", "id"),
    field("Customer", "customer"),
    statusColumn(),
    field("Due date", "dueDate"),
    moneyColumn("Value", "value"),
  ],
  "lean-payments": [
    field("ID", "id"),
    field("Customer", "customer"),
    statusColumn(),
    field("Due date", "dueDate"),
    moneyColumn("Value", "value"),
  ],
  customers: [
    field("Name", "name"),
    field("ID", "id"),
    documentColumn("Document", "cpfCnpj"),
    field("Email", "email"),
  ],
  transfers: [
    field("ID", "id"),
    field("Date", "dateCreated"),
    statusColumn(),
    { title: "Destination", value: transferDestination },
    moneyColumn("Value", "value"),
  ],
  subscriptions: [
    field("ID", "id"),
    field("Customer", "customer"),
    statusColumn(),
    field("Next due", "nextDueDate"),
    moneyColumn("Value", "value"),
  ],
  installments: [
    field("ID", "id"),
    field("Customer", "customer"),
    statusColumn(),
    field("Installments", "installmentCount"),
    moneyColumn("Value", "value"),
  ],
  "payment-links": [
    field("ID", "id"),
    field("Name", "name"),
    moneyColumn("Value", "value"),
    field("Billing", "billingType"),
    flagColumn("Active", "active", "active", "inactive"),
  ],
  pix: [
    field("Key", "key"),
    field("Type", "type"),
    statusColumn(),
    field("ID", "id"),
    field("Created", "dateCreated"),
  ],
  webhooks: [
    field("Name", "name"),
    field("ID", "id"),
    field("URL", "url"),
    flagColumn("Enabled", "enabled", "enabled", "disabled"),
    field("Send type", "sendType"),
  ],
  subaccounts: [
    field("ID", "id"),
    field("Name", "name"),
    field("Email", "email"),
    documentColumn("Document", "cpfCnpj"),
    field("Wallet", "walletId"),
  ],
  operations: [
    field("ID", "id"),
    field("Group", "group"),
    field("Command", "command"),
    field("Method", "method"),
    field("Path", "path"),
    {
      title: "Confirm",
      value: (row) => (row.confirm === true ? "✓ required" : "—"),
    },
  ],
};

function defaultColumns(rows: Array<Record<string, unknown>>): ListColumn[] {
  const present = (key: string) =>
    rows.some((row) => row[key] !== undefined && row[key] !== null && row[key] !== "");
  const name = ["name", "description", "title", "customer", "key", "subject"].find(present);
  const date = ["dueDate", "dateCreated", "paymentDate", "effectiveDate", "nextDueDate", "scheduleDate", "date"].find(present);
  const columns: ListColumn[] = [];
  if (present("id")) columns.push(field("ID", "id"));
  if (name) columns.push(field(label(name), name));
  if (present("status")) columns.push(statusColumn());
  if (present("value")) columns.push(moneyColumn("Value", "value"));
  if (date) columns.push(field(label(date), date));
  if (columns.length) return columns;
  const first = rows[0] ?? {};
  return Object.keys(first)
    .filter((key) => !isRecord(first[key]) && !Array.isArray(first[key]))
    .slice(0, 5)
    .map((key) => field(label(key), key));
}

function columnsFor(kind: string | undefined, rows: Array<Record<string, unknown>>): ListColumn[] {
  const known = kind ? COLUMNS[kind] : undefined;
  return known ?? defaultColumns(rows);
}

/** Cuts a plain cell to the column width, ending with an ellipsis. */
export function truncate(value: string, width: number): string {
  if (width <= 0) return "";
  if (value.length <= width) return value;
  return `${value.slice(0, Math.max(0, width - 1)).trimEnd()}…`;
}

function fitWidths(headers: string[], rows: string[][], width: number, preferred = 36): number[] {
  const gap = 1;
  const widths = headers.map((title, index) =>
    Math.min(preferred, Math.max(title.length, ...rows.map((row) => (row[index] ?? "").length))),
  );
  const minimum = headers.map((title, index) =>
    Math.min(widths[index] ?? 0, Math.max(4, Math.min(title.length, 8))),
  );
  const total = () => widths.reduce((sum, value) => sum + value, 0) + gap * (widths.length - 1);
  while (total() > width) {
    let widest = -1;
    widths.forEach((value, index) => {
      if (value > (minimum[index] ?? 0) && (widest < 0 || value > (widths[widest] ?? 0))) widest = index;
    });
    if (widest < 0) break;
    widths[widest] = (widths[widest] ?? 0) - 1;
  }
  return widths;
}

function renderRow(cells: Cell[], widths: number[], aligns: Array<"left" | "right" | undefined>): string {
  return cells
    .map((cell, index) => {
      const spec = typeof cell === "string" ? { text: cell } : cell;
      const width = widths[index] ?? 0;
      const text = truncate(spec.text, width);
      const last = index === cells.length - 1;
      const padding = " ".repeat(Math.max(0, width - text.length));
      const alignRight = aligns[index] === "right";
      const body = alignRight ? padding + text : last ? text : text + padding;
      return spec.paint ? spec.paint(body) : body;
    })
    .join(" ")
    .trimEnd();
}

/** Renders objects as an aligned table with an optional left indent. */
export function renderList(
  rows: Array<Record<string, unknown>>,
  columns: ListColumn[],
  options: RenderOptions = {},
): string {
  if (!rows.length) return "(empty)";
  const width = options.width ?? terminalWidth();
  const cells = rows.map((row) => columns.map((column) => column.value(row)));
  const texts = cells.map((row) => row.map((cell) => (typeof cell === "string" ? cell : cell.text)));
  const widths = fitWidths(
    columns.map((column) => column.title),
    texts,
    width,
  );
  const header = renderRow(
    columns.map((column) => ({ text: column.title, paint: color.strong })),
    widths,
    columns.map((column) => column.align),
  );
  return [header, ...cells.map((row) => renderRow(row, widths, columns.map((column) => column.align)))].join("\n");
}

function keyValueTable(rows: Array<[string, string]>, indent: number): string {
  const width = Math.max(...rows.map(([key]) => key.length));
  const pad = " ".repeat(indent);
  return rows
    .map(([key, value]) => `${pad}${color.strong(key.padEnd(width))}  ${value}`)
    .join("\n");
}

function renderSections(record: Record<string, unknown>, depth: number, parent?: string): string[] {
  const out: string[] = [];
  let rows: Array<[string, string]> = [];
  const flush = () => {
    if (!rows.length) return;
    out.push(keyValueTable(rows, 2 + depth * 2));
    rows = [];
  };
  for (const [key, value] of Object.entries(record)) {
    if (value === null || value === undefined || value === "") continue;
    if (Array.isArray(value)) {
      if (!value.length) continue;
      const scalars = value.filter((item) => !isRecord(item) && !Array.isArray(item));
      if (scalars.length === value.length) {
        rows.push([label(key), scalars.map((item) => formatField(key, item)).filter(Boolean).join(", ")]);
        continue;
      }
      flush();
      value.forEach((item, index) => {
        if (!isRecord(item)) return;
        const nested = renderSections(item, depth + 1, key);
        if (!nested.length) return;
        out.push([indent(section(`${label(key)} ${index + 1}`), 2 + depth * 2), ...nested].join("\n"));
      });
      continue;
    }
    if (isRecord(value)) {
      const nested = renderSections(value, depth + 1, key);
      if (!nested.length) continue;
      flush();
      out.push([indent(section(label(key)), 2 + depth * 2), ...nested].join("\n"));
    } else {
      rows.push([label(key), formatField(key, value, parent)]);
    }
  }
  flush();
  return out;
}

function indent(text: string, spaces: number): string {
  const pad = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => (line.length ? pad + line : line))
    .join("\n");
}

function section(title: string): string {
  return color.title(title);
}

/**
 * Renders one API object: shallow fields as key/value rows, nested objects
 * and lists of objects as their own titled sections. Values are always
 * scalars, never JSON inside a cell.
 */
export function renderObject(data: unknown): string {
  if (!isRecord(data)) return formatField("", data);
  return renderSections(data, 0).join("\n\n");
}

interface ListShape {
  items: unknown[];
}

function listShape(data: unknown): ListShape | undefined {
  if (Array.isArray(data)) return { items: data };
  if (isRecord(data) && Array.isArray(data.data)) return { items: data.data };
  return undefined;
}

/**
 * Renders any payload: listings as a table, objects as sections and an empty
 * listing as `(empty)`. Returns the text that goes to stdout.
 */
export function renderResult(data: unknown, options: RenderOptions = {}): string {
  const shape = listShape(data);
  if (!shape) return renderObject(data);
  if (!shape.items.length) return "(empty)";
  if (shape.items.every((item) => !isRecord(item))) {
    return shape.items.map((item) => formatField("", item)).filter(Boolean).join("\n");
  }
  const rows = shape.items.filter(isRecord);
  return renderList(rows, columnsFor(options.columns ?? options.group, rows), options);
}
