/** Bundle synchronized guides so compiled binaries can run outside the checkout. */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Return a serializable guide index at transpilation time. */
export function embedGuides(): Record<string, string> {
  const root = join(
    import.meta.dir,
    "../../../skills/asaasfy/references/guias",
  );
  return Object.fromEntries(
    readdirSync(root)
      .filter((name) => name !== "README.md" && name.endsWith(".md"))
      .map((name) => [
        name.slice(0, -3),
        readFileSync(join(root, name), "utf8"),
      ]),
  );
}
