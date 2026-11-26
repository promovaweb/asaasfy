/** Resolve public customer names once per renderer and account for payment views. */
import { describeOperation } from "../asaas/catalog.ts";
import { executeOperation } from "../asaas/execute.ts";
import type { ScreenContext } from "./screen.ts";

const sessions = new WeakMap<
  ScreenContext["renderer"],
  Map<string, Promise<string>>
>();

/** Resolve a bounded batch, share in-flight lookups and retry failures on the next load. */
export async function paymentCustomers(
  ctx: ScreenContext,
  account: string,
  rows: Record<string, unknown>[],
  active: () => boolean,
) {
  let cache = sessions.get(ctx.renderer);
  if (!cache) {
    cache = new Map();
    sessions.set(ctx.renderer, cache);
  }
  const names = new Map<string, string>();
  const ids = new Set(
    rows
      .map((row) => row.customer)
      .filter((id): id is string => typeof id === "string" && !!id),
  ).values();
  const session = cache;
  async function worker() {
    for (const id of ids) {
      if (!active()) return;
      const key = account + "/" + id;
      let pending = session.get(key);
      if (!pending) {
        pending = Promise.resolve()
          .then(async () => {
            const customer = (await executeOperation(
              describeOperation("recuperar-um-unico-cliente"),
              { account, path: { id } },
            )) as { name?: string };
            if (!customer?.name) throw Error("Missing customer name");
            return customer.name;
          })
          .catch(() => {
            session.delete(key);
            return id;
          });
        session.set(key, pending);
      }
      names.set(id, await pending);
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return names;
}
