/** Selected account overview command. */
import { accountInfo } from "../../asaas/accounts.ts";
import { manifest } from "../../app/manifest.ts";
import { blocks, color, section, table } from "../format.ts";
import { formatDocument, formatMoney, formatPercent } from "../render.ts";
import type { Command } from "../registry.ts";

type Overview = Awaited<ReturnType<typeof accountInfo>>;
type Section = Record<string, unknown>;

function record(value: unknown): Section {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value))
    : {};
}

function text(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return "";
}

function phone(value: unknown): string {
  const digits = text(value).replace(/\D/g, "");
  if (digits.length === 11) return digits.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
  if (digits.length === 10) return digits.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
  return text(value);
}

function postalCode(value: unknown): string {
  const digits = text(value).replace(/\D/g, "");
  if (digits.length === 8) return `CEP ${digits.replace(/^(\d{5})(\d{3})$/, "$1-$2")}`;
  return text(value);
}

function address(info: Section): string {
  const city = record(info.city);
  return [
    text(info.address),
    text(info.addressNumber),
    text(info.complement),
    text(info.province),
    [text(city.name), text(city.state)].filter(Boolean).join("/"),
    postalCode(info.postalCode),
  ]
    .filter(Boolean)
    .join(", ");
}

function identityRows(info: Section): Array<[string, string]> {
  const rows: Array<[string, string]> = [];
  const company = text(info.companyName) || text(info.tradingName);
  const holder = text(info.name);
  if (company) rows.push(["Name", company]);
  if (holder && holder !== company) rows.push([company ? "Holder" : "Name", holder]);
  if (text(info.cpfCnpj)) rows.push(["Document", formatDocument(info.cpfCnpj)]);
  if (text(info.personType)) rows.push(["Type", text(info.personType)]);
  if (text(info.email)) rows.push(["Email", text(info.email)]);
  const contact = phone(info.mobilePhone) || phone(info.phone);
  if (contact) rows.push(["Phone", contact]);
  const line = address(info);
  if (line) rows.push(["Address", line]);
  if (text(info.site)) rows.push(["Site", text(info.site)]);
  return rows;
}

const APPROVALS = [
  ["Commercial info", "commercialInfo"],
  ["Bank account", "bankAccountInfo"],
  ["Documentation", "documentation"],
  ["General", "general"],
] as const;

function statusLines(status: Section): string[] {
  const approved = APPROVALS.filter(([, key]) => status[key] === "APPROVED").length;
  const meter = `${"█".repeat(approved)}${"░".repeat(APPROVALS.length - approved)}`;
  const lines = [`  ${color.title(meter)}  ${approved}/${APPROVALS.length} · ${approved * 25}%`];
  for (const [title, key] of APPROVALS) {
    const value = text(status[key]) || "UNKNOWN";
    const mark = value === "APPROVED" ? "✓" : value === "REJECTED" ? "✗" : "!";
    const paint = value === "APPROVED" ? color.ok : value === "REJECTED" ? color.error : color.warn;
    lines.push(`  ${title.padEnd(16)} ${paint(`${mark} ${value}`)}`);
  }
  return lines;
}

function rate(percentage: unknown, fixed: unknown): string {
  const parts: string[] = [];
  if (typeof percentage === "number") parts.push(formatPercent(percentage));
  if (typeof fixed === "number") parts.push(formatMoney(fixed));
  return parts.join(" + ");
}

function feeRows(fees: Section): Array<[string, string]> {
  const payment = record(fees.payment);
  const transfer = record(fees.transfer);
  const notification = record(fees.notification);
  const card = record(payment.creditCard);
  const debit = record(payment.debitCard);
  const pix = record(payment.pix);
  const money = (value: unknown) => (typeof value === "number" ? formatMoney(value) : "");
  const rows: Array<[string, string]> = [
    ["Pix", rate(pix.percentageFee, pix.fixedFeeValue)],
    ["Bank slip", money(record(payment.bankSlip).defaultValue)],
    ["Credit card · 1x", rate(card.oneInstallmentPercentage, card.operationValue)],
    ["Credit card · 2–6x", rate(card.upToSixInstallmentsPercentage, card.operationValue)],
    ["Credit card · 7–12x", rate(card.upToTwelveInstallmentsPercentage, card.operationValue)],
    ["Credit card · 13–21x", rate(card.upToTwentyOneInstallmentsPercentage, card.operationValue)],
    ["Debit card", rate(debit.defaultPercentage, debit.operationValue)],
    ["TED", money(record(transfer.ted).feeValue)],
    ["Pix transfer", money(record(transfer.pix).feeValue)],
    ["Message notification", money(notification.messagingFeeValue)],
    ["WhatsApp notification", money(notification.whatsAppFeeValue)],
    ["Phone call notification", money(notification.phoneCallFeeValue)],
    ["Free transfers / month", transfer.monthlyTransfersWithoutFee === undefined ? "" : String(transfer.monthlyTransfersWithoutFee)],
  ];
  return rows.filter(([, value]) => Boolean(value));
}

function failure(overview: Overview, key: keyof Overview["errors"]): string {
  const cause = overview.errors[key];
  if (!cause) return "";
  return `${color.error("✗")} ${cause.message} ${color.dim(`[${cause.code} ${cause.name}]`)}`;
}

function panel(title: string, body: string[] | string | undefined): string | undefined {
  const lines = typeof body === "string" ? [body] : body;
  if (!lines?.length) return undefined;
  return blocks(section(title), lines.join("\n"));
}

/** Renders the account overview as sections; failed sections show their cause. */
export function accountInfoText(overview: Overview): string {
  const { errors } = overview;
  const fees = feeRows(record(overview.fees));
  const balance = record(overview.balance).balance;
  const sections: Array<string | undefined> = [
    panel(
      "Account",
      failure(overview, "commercialInfo") ||
        identityRows(record(overview.commercialInfo)).map(
          ([key, value]) => `  ${color.strong(key.padEnd(9))}  ${value}`,
        ),
    ),
    panel(
      "Balance",
      failure(overview, "balance") ||
        (typeof balance === "number" ? `  ${color.strong(formatMoney(balance))}` : ""),
    ),
    panel("Status", failure(overview, "status") || statusLines(record(overview.status))),
    panel("Wallet", failure(overview, "walletId") || (overview.walletId ? `  ${overview.walletId}` : "")),
    panel("Fees", failure(overview, "fees") || (fees.length ? table(fees) : "")),
  ];
  const failed = Object.keys(errors).length;
  const footer = failed
    ? color.warn(`${failed} of 5 sections failed; the rest of the overview is shown.`)
    : undefined;
  return blocks(
    `${color.strong(overview.name)} ${color.dim(`· ${overview.environment}`)}`,
    ...sections,
    footer,
  );
}

export const accountCommand: Command = {
  name: "account",
  description: "Read information about the selected account.",
  subcommands: [
    {
      name: "info",
      description:
        "Show commercial information, balance, status, wallet and fees.",
      examples: [`${manifest.bin} account info`, `${manifest.bin} account info --json`],
      run: async ({ options }) => {
        const overview = (await accountInfo(options.account as string)) as Overview;
        return { data: overview, text: () => accountInfoText(overview) };
      },
    },
  ],
};

