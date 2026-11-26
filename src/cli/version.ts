/**
 * Short path for `--version` and `-V`.
 *
 * The binary answers the version before loading the command registry, the
 * catalog and the embedded documentation. This module therefore imports only
 * the manifest, and `main.ts` imports the CLI dynamically after this check.
 */
import { manifest } from "../app/manifest.ts";

/** Output requested by a version-only invocation. */
export interface VersionRequest {
  json: boolean;
}

const FLAGS = new Set(["--version", "-V"]);

/**
 * Recognizes an invocation that only asks for the version. Meta flags that do
 * not need the command tree are accepted alongside it; anything else falls
 * through to the regular CLI so `payments list --version` keeps working.
 */
export function versionRequest(argv: readonly string[]): VersionRequest | undefined {
  if (!argv.some((token) => FLAGS.has(token))) return undefined;
  const allowed = new Set([...FLAGS, "--json", "--no-color"]);
  if (!argv.every((token) => allowed.has(token))) return undefined;
  return { json: argv.includes("--json") };
}

/** Plain version line, e.g. `asaasfy 0.2.0`. */
export function versionLine(): string {
  return `${manifest.bin} ${manifest.version}`;
}

/** JSON envelope equivalent to the one `runCli` prints for `--version`. */
export function versionJson(): string {
  return JSON.stringify(
    { ok: true, command: manifest.bin, data: { bin: manifest.bin, version: manifest.version } },
    null,
    2,
  );
}
