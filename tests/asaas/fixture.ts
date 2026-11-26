/** Isolated Asaas vault and loopback API for integration tests. */
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

/** Keep the user's configuration outside every test, including subprocesses. */
export function fixture(
  handler: (req: Request) => Response | Promise<Response>,
) {
  const dir = mkdtempSync(join(tmpdir(), "asaasfy-"));
  const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: handler });
  const vars = {
    HOME: dir,
    ASAASFY_HOME: dir,
    ASAASFY_API_BASE: server.url.origin,
    ASAASFY_ACCOUNT: "",
    ASAASFY_MASTER_KEY: randomBytes(32).toString("hex"),
  };
  const previous = Object.fromEntries(
    Object.keys(vars).map((k) => [k, process.env[k]]),
  );
  Object.assign(process.env, vars);
  return {
    dir,
    vars,
    close() {
      server.stop(true);
      for (const [k, v] of Object.entries(previous)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
export const key = "$aact_hmlg_local-fixture-12345678";
