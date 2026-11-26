/** Present the five independently available sections of the active account. */
import {
  formatMoney,
  formatPercent,
  formatDocument,
} from "../../cli/render.ts";
import {
  BoxRenderable,
  ScrollBoxRenderable,
  TextAttributes,
} from "@opentui/core";
import { getAccountInfo } from "../../asaas/accounts.ts";
import { accountFiles, clear, line, reload } from "../domain.ts";
import { renderApprovals } from "../home-summary.ts";
import type { Screen, ScreenContext } from "../screen.ts";

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? Object.fromEntries(Object.entries(value))
    : {};
}

function string(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function identity(data: Record<string, unknown>) {
  const city = record(data.city);
  const document = formatDocument(data.cpfCnpj);
  const phone = string(data.mobilePhone || data.phone).replace(
    /^(\d{2})(\d{4,5})(\d{4})$/,
    "($1) $2-$3",
  );
  const address = [
    data.address,
    data.addressNumber,
    data.complement,
    data.province,
    [city.name, city.state].map(string).filter(Boolean).join("/"),
    string(data.postalCode).replace(/^(\d{5})(\d{3})$/, "$1-$2"),
  ]
    .filter((v) => typeof v === "number" || string(v))
    .join(", ");
  return [
    ["Name", string(data.companyName) || string(data.name)],
    ["CNPJ/CPF", document],
    ["Email", string(data.email)],
    ["Phone", phone],
    ["Address", address],
    ["Site", string(data.site)],
  ] as const;
}

function feeRows(data: Record<string, unknown>) {
  const payment = record(data.payment),
    transfer = record(data.transfer);
  const card = record(payment.creditCard),
    debit = record(payment.debitCard);
  const pix = record(payment.pix),
    notification = record(data.notification);
  const money = (v: unknown) => (typeof v === "number" ? formatMoney(v) : "");
  const percent = (v: unknown) =>
    typeof v === "number" ? formatPercent(v) : "";
  const rate = (v: unknown, fixed: unknown) =>
    [percent(v), money(fixed)].filter(Boolean).join(" + ");
  const cardRate = (value: unknown) =>
    typeof value === "number" ? rate(value, card.operationValue) : "";
  const rows = [
    ["Pix", rate(pix.percentageFee, pix.fixedFeeValue)],
    ["Bank slip", money(record(payment.bankSlip).defaultValue)],
    ["Credit card (1x)", cardRate(card.oneInstallmentPercentage)],
    ["Credit card (2–6x)", cardRate(card.upToSixInstallmentsPercentage)],
    ["Credit card (7–12x)", cardRate(card.upToTwelveInstallmentsPercentage)],
    [
      "Credit card (13–21x)",
      cardRate(card.upToTwentyOneInstallmentsPercentage),
    ],
    ["Debit card", rate(debit.defaultPercentage, debit.operationValue)],
    ["TED transfer", money(record(transfer.ted).feeValue)],
    ["Pix transfer", money(record(transfer.pix).feeValue)],
    ["Message notification", money(notification.messagingFeeValue)],
    ["Phone notification", money(notification.phoneCallFeeValue)],
    ["WhatsApp notification", money(notification.whatsAppFeeValue)],
    [
      "Free transfers / month",
      typeof transfer.monthlyTransfersWithoutFee === "number"
        ? String(transfer.monthlyTransfersWithoutFee)
        : "",
    ],
  ] as const;
  return rows
    .filter(([, value]) => value)
    .map(([label, value]) => label.padEnd(24) + value);
}

/** Populate a scrollable dashboard from either account overview response shape. */
function renderAccount(
  ctx: ScreenContext,
  root: ScrollBoxRenderable,
  info: Awaited<ReturnType<typeof getAccountInfo>>,
) {
  clear(root);
  const errors = record("errors" in info ? info.errors : {});
  function pairedRow() {
    if (ctx.renderer.width < 120) return root;
    const row = new BoxRenderable(ctx.renderer, {
      flexDirection: "row",
      gap: 1,
      flexShrink: 0,
    });
    root.add(row);
    return row;
  }
  function panel(
    parent: BoxRenderable,
    key: keyof typeof info,
    title: string,
    draw: (box: BoxRenderable) => void,
  ) {
    const box = new BoxRenderable(ctx.renderer, {
      title: " " + title + " ",
      border: true,
      borderStyle: "rounded",
      borderColor: ctx.theme.border,
      paddingX: 1,
      flexShrink: 0,
      ...(parent !== root && { flexBasis: 0, flexGrow: 1, minWidth: 0 }),
    });
    parent.add(box);
    const failure = string(record(errors[key]).message);
    if (failure) box.add(line(ctx, "✗ " + failure, ctx.theme.error));
    else draw(box);
    if (!box.getChildren().length)
      box.add(line(ctx, "○ No data returned", ctx.theme.textDim));
  }
  const top = pairedRow();
  panel(top, "commercialInfo", "Identity", (box) => {
    for (const [label, value] of identity(record(info.commercialInfo)))
      if (value) box.add(line(ctx, label.padEnd(10) + value));
  });
  panel(top, "status", "Status", (box) =>
    renderApprovals(ctx, box, record(info.status)),
  );
  const funds = pairedRow();
  panel(funds, "balance", "Balance", (box) => {
    const value = record(info.balance).balance;
    if (typeof value === "number") {
      const amount = line(ctx, formatMoney(value), ctx.theme.accent);
      amount.attributes = TextAttributes.BOLD;
      box.add(amount);
    }
  });
  panel(funds, "walletId", "Wallet ID", (box) => {
    if (string(info.walletId)) box.add(line(ctx, string(info.walletId)));
  });
  panel(root, "fees", "Fees", (box) => {
    for (const value of feeRows(record(info.fees))) box.add(line(ctx, value));
  });
}

/** Build the active account dashboard. */
export function createAccount(): Screen {
  let box: ScrollBoxRenderable;
  let generation = 0;
  return {
    id: "account",
    title: "Account",
    description: "Commercial and financial overview",
    icon: "overview",
    actions: [reload],
    watch: accountFiles,
    onKey(key) {
      const steps: Record<string, number> = {
        j: 1,
        down: 1,
        k: -1,
        up: -1,
        pagedown: box.height - 1,
        pageup: 1 - box.height,
      };
      if (!(key in steps)) return false;
      box.scrollBy(steps[key]!);
      return true;
    },
    mount(ctx) {
      box = new ScrollBoxRenderable(ctx.renderer, {
        scrollX: false,
        flexGrow: 1,
        minHeight: 0,
      });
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
        const info = await getAccountInfo(ctx.accountName);
        if (current !== generation) return;
        renderAccount(ctx, box, info);
        ctx.status(info.name + " · " + info.environment);
      } catch (e) {
        if (current !== generation) return;
        clear(box);
        box.add(
          line(
            ctx,
            "✗ " + (e as Error).message + " Reload to retry.",
            ctx.theme.error,
          ),
        );
      }
    },
  };
}
