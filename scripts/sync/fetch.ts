/** Reads the official indexes and pages with bounded concurrency and a reusable cache. */
import { join } from "node:path";
import { rename } from "node:fs/promises";

import { indexPages } from "./llms";

export const referenceIndex = "https://docs.asaas.com/reference/asaas/llms.txt";
export const guideIndex = "https://docs.asaas.com/docs/português/llms.txt";

/** Build a page reader. Check mode can read the cache but never writes to it. */
export function reader(
  root: string,
  refresh: boolean,
  check: boolean,
  request: (url: string, init: RequestInit) => Promise<Response> = fetch,
  wait: (milliseconds: number) => Promise<void> = Bun.sleep,
) {
  return async (url: string) => {
    const file = join(root, ".cache/asaas-docs", new URL(url).pathname);
    if (!refresh && (await Bun.file(file).exists()))
      return Bun.file(file).text();
    for (let attempt = 1; ; attempt++) {
      const response = await request(url, {
        signal: AbortSignal.timeout(60000),
      });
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
      if (attempt >= 3 || (response.status !== 429 && response.status < 500))
        throw new Error(`HTTP ${response.status}: ${url}`);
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
