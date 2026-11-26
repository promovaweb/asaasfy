/**
 * A failed page download must never end the sync without a trace: transient
 * transport errors are retried with the URL and the attempt on stderr, and a
 * sync that still fails records a partial report without touching the last
 * valid snapshot.
 */
import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reader } from "../../scripts/sync/fetch";
import { sync } from "../../scripts/sync-asaas";

const url = "https://docs.asaas.com/docs/cadastro.md";

test("transport errors retry three times and log the url and the attempt", async () => {
  const root = await mkdtemp(join(tmpdir(), "asaas-retry-"));
  const lines: string[] = [];
  const delays: number[] = [];
  let calls = 0;
  try {
    const read = reader(
      root,
      true,
      false,
      async () => {
        calls++;
        throw new Error("socket hang up");
      },
      async (ms) => {
        delays.push(ms);
      },
      (line) => lines.push(line),
    );
    await expect(read(url)).rejects.toThrow(
      "Network failure after 3 attempts: " + url,
    );
    expect(calls).toBe(3);
    expect(delays).toEqual([1000, 2000]);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("GET " + url);
    expect(lines[0]).toContain("attempt 1/3");
    expect(lines[0]).toContain("socket hang up");
    expect(lines[1]).toContain("attempt 2/3");
    expect(existsSync(join(root, ".cache/asaas-docs/docs/cadastro.md"))).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a transient transport error still delivers the page", async () => {
  const root = await mkdtemp(join(tmpdir(), "asaas-retry-"));
  const lines: string[] = [];
  let calls = 0;
  try {
    const read = reader(
      root,
      true,
      false,
      async () => {
        calls++;
        if (calls === 1) throw new Error("timed out");
        return new Response("fresh", { status: 200 });
      },
      async () => {},
      (line) => lines.push(line),
    );
    expect(await read(url)).toBe("fresh");
    expect(calls).toBe(2);
    expect(lines[0]).toContain("timed out");
    expect(await Bun.file(join(root, ".cache/asaas-docs/docs/cadastro.md")).text()).toBe(
      "fresh",
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a failed sync keeps the last valid snapshot and records the attempt", async () => {
  const root = await mkdtemp(join(tmpdir(), "asaas-fail-"));
  try {
    const report = {
      status: "ok",
      changes: { operations: { added: [], removed: [], changed: [] }, guides: { added: [], removed: [], changed: [] } },
      warnings: [],
      baseline: { operations: {}, guides: {} },
      snapshot: { operations: { criar: "abc" }, guides: {} },
    };
    await Bun.write(join(root, "spec/sync-report.json"), JSON.stringify(report));
    const code = await sync(root, false, false, async () => {
      throw new Error("offline");
    });
    expect(code).toBe(1);
    const failed = (await Bun.file(join(root, "spec/sync-report.json")).json()) as {
      status: string;
      failedAt: string;
      error: { message: string };
      snapshot: unknown;
      baseline: unknown;
    };
    expect(failed.status).toBe("failed");
    expect(failed.error.message).toContain("offline");
    expect(failed.snapshot).toEqual(report.snapshot);
    expect(failed.baseline).toEqual(report.baseline);
    expect(new Date(failed.failedAt).getTime()).toBeGreaterThan(0);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("check mode never writes a failed report", async () => {
  const root = await mkdtemp(join(tmpdir(), "asaas-fail-"));
  try {
    const code = await sync(root, true, false, async () => {
      throw new Error("offline");
    });
    expect(code).toBe(1);
    expect(existsSync(join(root, "spec/sync-report.json"))).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
