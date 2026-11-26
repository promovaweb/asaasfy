/**
 * Reads the official indexes and pages with bounded concurrency and a
 * reusable cache.
 *
 * A page request that fails for a transient reason is retried a bounded
 * number of times; every attempt is logged to stderr with the URL, so a
 * failed sync shows where it stopped instead of ending without a word.
 */
import { join } from "node:path";
import { rename } from "node:fs/promises";

import { indexPages } from "./llms";

export const referenceIndex = "https://docs.asaas.com/reference/asaas/llms.txt";
export const guideIndex = "https://docs.asaas.com/docs/português/llms.txt";

/** Total attempts for one page, including the first one. */
export const attempts = 3;

function reason(cause: unknown) {
  return cause instanceof Error ? cause.message : String(cause);
}

/**
 * Build a page reader. Check mode can read the cache but never writes to it.
 *
 * `request` and `wait` are injected so tests exercise retries without the
 * network; `log` receives the failure lines that would go to stderr.
 */
export function reader(
  root: string,
  refresh: boolean,
  check: boolean,
  request: (url: string, init: RequestInit) => Promise<Response> = fetch,
  wait: (milliseconds: number) => Promise<void> = Bun.sleep,
  log: (line: string) => void = (line) => console.error(line),
) {
  return async (url: string) => {
    const file = join(root, ".cache/asaas-docs", new URL(url).pathname);
    if (!refresh && (await Bun.file(file).exists()))
      return Bun.file(file).text();
    for (let attempt = 1; ; attempt++) {
      let response: Response;
      try {
        response = await request(url, {
          signal: AbortSignal.timeout(60000),
        });
      } catch (cause) {
        if (attempt >= attempts)
          throw new Error(
            `Network failure after ${attempt} attempts: ${url}: ${reason(cause)}`,
            { cause },
          );
        log(`sync: GET ${url} attempt ${attempt}/${attempts} failed: ${reason(cause)}`);
        await wait(attempt * 1000);
        continue;
      }
      if (response.ok) {
        const body = await response.text();
        if (!check) {
          const temp = file + "." + crypto.randomUUID();
          await Bun.write(temp, body);
          await rename(temp, file);
        }
        return body;
      }
      await response.body?.cancel();
      if (attempt >= attempts || (response.status !== 429 && response.status < 500))
        throw new Error(`HTTP ${response.status}: ${url}`);
      log(`sync: GET ${url} attempt ${attempt}/${attempts} returned HTTP ${response.status}`);
      await wait(
        Math.max(attempt, Number(response.headers.get("retry-after")) || 0) *
          1000,
      );
    }
  };
}

/** Download pages in index order with at most six active workers. */
export async function download(read: (url: string) => Promise<string>) {
  const [refs, guides] = await Promise.all(
    [referenceIndex, guideIndex].map(async (url) =>
      indexPages(await read(url)),
    ),
  );
  const pages = [
    ...refs!.map((p) => ({ ...p, guide: false })),
    ...guides!.map((p) => ({ ...p, guide: true })),
  ];
  const bodies: string[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (next < pages.length) {
        const i = next++;
        bodies[i] = await read(pages[i]!.url);
      }
    }),
  );
  return pages.map((page, i) => ({ ...page, body: bodies[i]! }));
}
