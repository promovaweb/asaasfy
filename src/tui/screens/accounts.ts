/** Manage named and verified Asaas credentials without rendering private values. */
import {
  addAccount,
  listAccounts,
  useAccount,
  testAccount,
  renameAccount,
  removeAccount,
  showAccount,
} from "../../asaas/accounts.ts";
import {
  accountFiles,
  choices,
  describeRows,
  withDetail,
  line,
  movement,
  section,
} from "../domain.ts";
import type { Screen, ScreenContext } from "../screen.ts";

/** Build an independently selectable account manager for one renderer. */
export function createAccounts(): Screen {
  let selected = "";
  let move = (_delta: number) => {};
  let fields: [string, unknown][] = [];
  function open(ctx: ScreenContext) {
    if (ctx.layout() === "wide" || !selected) return;
    move(0);
    void ctx.choose({
      title: "Account details",
      detail: fields
        .map(([label, value]) => label + "  " + (value ?? "—"))
        .join("\n"),
      items: ["Close"],
    });
  }
  function requireName() {
    if (!selected) throw new Error("Add an account first.");
    return selected;
  }
  async function add(ctx: ScreenContext) {
    const name = await ctx.prompt({
      title: "Add account",
      label: "Account name",
      validate: (value) =>
        /^[a-z0-9][a-z0-9_-]{0,47}$/.test(value)
          ? undefined
          : "Enter a valid account name.",
    });
    if (!name) return;
    const environment = await ctx.choose({
      title: "Environment",
      items: ["sandbox", "production"],
    });
    if (environment === undefined) return;
    const label = await ctx.prompt({
      title: "Add account",
      label: "Label (optional)",
    });
    if (label === undefined) return;
    const apiKey = await ctx.prompt({
      title: "Verify and save account",
      label: "API key",
      secret: true,
      validate: (v) => (v ? undefined : "Enter the API key."),
    });
    if (!apiKey) return;
    ctx.status("… Verifying account");
    try {
      await addAccount(name, apiKey, {
        environment: environment ? "production" : "sandbox",
        label,
      });
      selected = name;
      ctx.notify("Account verified and saved", "ok");
    } finally {
      if (!ctx.renderer.isDestroyed) ctx.refresh();
    }
  }
  return {
    id: "accounts",
    title: "Accounts",
    icon: "vault",
    description: "Manage verified Asaas credentials",
    watch: accountFiles,
    actions: [
      { keys: ["a"], description: "add", run: add },
      {
        keys: ["u"],
        description: "default",
        run: async (ctx) => {
          const name = requireName();
          if (
            await ctx.confirm({
              title: "Default account",
              message: "Use " + name + " as default?",
            })
          ) {
            useAccount(name);
            ctx.refresh();
          }
        },
      },
      {
        keys: ["t"],
        description: "test",
        run: async (ctx) => {
          const name = requireName();
          await testAccount(name);
          ctx.notify("✓ Verified " + name, "ok");
        },
      },
      {
        keys: ["r"],
        description: "rename",
        run: async (ctx) => {
          const name = requireName();
          const next = await ctx.prompt({
            title: "Rename " + name,
            label: "New name",
          });
          if (next) {
            renameAccount(name, next);
            if (ctx.accountName === name) ctx.accountName = next;
            selected = next;
            ctx.refresh();
          }
        },
      },
      {
        keys: ["v"],
        description: "reveal",
        run: async (ctx) => {
          const name = requireName();
          await ctx.choose({
            title: "Key for " + name,
            detail: showAccount(name, true).apiKey!,
            items: ["Hide key"],
          });
        },
      },
      {
        keys: ["d"],
        description: "remove",
        run: async (ctx) => {
          const name = requireName();
          if (
            await ctx.confirm({
              title: "Remove account",
              message: "Remove " + name + " from this vault?",
              danger: true,
            })
          ) {
            removeAccount(name);
            if (ctx.accountName === name) ctx.accountName = undefined;
            ctx.refresh();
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
      ...movement((d) => move(d)),
    ],
    mount(ctx) {
      const box = section(ctx, "Named accounts");
      const { root, detail } = withDetail(ctx, box, "Account details");
      try {
        const accounts = listAccounts();
        const index = Math.max(
          0,
          accounts.findIndex((a) => a.name === selected),
        );
        selected = accounts[index]?.name ?? "";
        const select = (i: number) => {
          const account = accounts[i];
          selected = account?.name ?? "";
          fields = account
            ? [
                ["Account", account.name],
                ["Environment", account.environment],
                ["Label", account.label],
                ["Added at", account.addedAt],
                ["Default", account.default ? "● default" : "○ available"],
              ]
            : [];
          describeRows(ctx, detail, fields);
        };
        move = choices(
          ctx,
          box,
          [
            { title: "Name", weight: 17 },
            {
              title: ctx.layout() === "compact" ? "Env" : "Environment",
              weight: 22,
            },
            { title: "Label", weight: 15 },
            { title: "Masked key", weight: 26 },
            { title: "Default", weight: 20 },
          ],
          accounts.map((a) => ({
            cells: [
              a.name,
              {
                text:
                  (a.environment === "sandbox" ? "◆ " : "● ") + a.environment,
                color:
                  a.environment === "sandbox" ? ctx.theme.warn : ctx.theme.ok,
              },
              a.label ?? "—",
              a.maskedKey,
              {
                text: a.default ? "● default" : "○ other",
                color: a.default ? ctx.theme.ok : ctx.theme.textDim,
              },
            ],
          })),
          index,
          select,
          () => open(ctx),
        );
        select(index);
        if (!selected)
          box.add(line(ctx, "○ No accounts. Add your first account."));
        ctx.status(
          accounts.length + (accounts.length === 1 ? " account" : " accounts"),
        );
      } catch {
        selected = "";
        box.add(
          line(
            ctx,
            "✗ Unable to open vault. Check the master key.",
            ctx.theme.error,
          ),
        );
      }
      return root;
    },
  };
}
