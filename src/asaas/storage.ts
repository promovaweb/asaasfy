/** Cross-process serialization and atomic replacement for local account data. */
import {
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { ensureBaseDir } from "../config/paths.ts";
import { error } from "../app/errors.ts";

/** Replace a file with a private, fully written sibling. */
export function atomicWrite(path: string, contents: string): void {
  const temporary = path + "." + crypto.randomUUID() + ".tmp";
  try {
    writeFileSync(temporary, contents, { mode: 0o600, flag: "wx" });
    renameSync(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }
}

const prefix = ".writer-";
let locked = false;

function contenders(directory: string) {
  const entries: { name: string; ticket: number }[] = [];
  for (const name of readdirSync(directory)) {
    if (!name.startsWith(prefix) || name.endsWith(".tmp")) continue;
    const pid = Number(name.slice(prefix.length).split("-")[0]);
    if (!Number.isSafeInteger(pid) || pid < 1) continue;
    const path = join(directory, name);
    try {
      process.kill(pid, 0);
      entries.push({ name, ticket: Number(readFileSync(path, "utf8")) });
    } catch (cause) {
      const code = (cause as NodeJS.ErrnoException).code;
      if (code === "ESRCH") rmSync(path, { force: true });
      else if (code !== "ENOENT") throw cause;
    }
  }
  return entries;
}

/** Run a synchronous mutation under a bounded interprocess bakery lock. */
export function withStorageLock<T>(mutate: () => T): T {
  if (locked) return mutate();
  const directory = ensureBaseDir();
  const name = prefix + process.pid + "-" + crypto.randomUUID();
  const path = join(directory, name);
  // A zero ticket advertises a writer still choosing its place in the queue.
  writeFileSync(path, "", { flag: "wx", mode: 0o600 });
  try {
    const ticket =
      Math.max(0, ...contenders(directory).map((entry) => entry.ticket)) + 1;
    atomicWrite(path, String(ticket));
    const deadline = performance.now() + 5000;
    while (
      contenders(directory).some(
        (entry) =>
          entry.name !== name &&
          (entry.ticket < ticket ||
            (entry.ticket === ticket && entry.name < name)),
      )
    ) {
      if (performance.now() >= deadline)
        throw error.config("Timed out waiting for a storage writer.");
      Bun.sleepSync(5);
    }
    locked = true;
    return mutate();
  } finally {
    locked = false;
    rmSync(path, { force: true });
  }
}
