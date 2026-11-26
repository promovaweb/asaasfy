/** Exercise generated tools, resource templates and confirmations over stdio. */
import { test, expect } from "bun:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { addAccount, resolveAccount } from "../../src/asaas/accounts.ts";
import { catalog } from "../../src/asaas/catalog.ts";
import { fixture, key } from "../asaas/fixture.ts";

test("MCP lists every group and returns the unexecuted plan without leaking a credential", async () => {
  let calls = 0;
  let outage: "none" | "fees" | "all" = "none";
  const api = fixture((req) => {
    calls++;
    if (outage === "all" || (outage === "fees" && req.url.includes("/fees")))
      return Response.json({}, { status: 503 });
    if (req.method === "GET")
      return Response.json({
        query: Object.fromEntries(new URL(req.url).searchParams),
      });
    if (
      new URL(req.url).pathname.replace(/\/$/, "") === "/v3/accounts" &&
      req.method === "POST"
    )
      return Response.json({
        id: "sub",
        apiKey: "$aact_hmlg_one-time-fixture",
      });
    return Response.json({ echo: key });
  });
  const client = new Client({ name: "fixture", version: "1" });
  try {
    await addAccount("demo", key, { noVerify: true });
    await client.connect(
      new StdioClientTransport({
        command: "bun",
        args: ["run", "src/main.ts", "mcp"],
        env: { ...process.env, ...api.vars } as Record<string, string>,
        stderr: "pipe",
      }),
    );
    const { tools } = await client.listTools();
    for (const group of catalog.groups) {
      const tool = tools.find(
        (t) => t.name === "asaas_" + group.slug.replaceAll("-", "_"),
      );
      const commands = catalog.operations
        .filter((op) => op.group === group.slug)
        .map((op) => op.command);
      expect(Buffer.byteLength(tool!.description!)).toBeLessThan(4096);
      for (const op of catalog.operations.filter(
        (op) => op.group === group.slug,
      ))
        expect(tool!.description).toContain(
          op.command + " · " + op.method + " " + op.path,
        );
      expect(tool?.inputSchema.properties?.operation).toMatchObject({
        enum: commands,
      });
    }
    const op = catalog.operations.find((o) => o.method === "DELETE")!;
    const name = "asaas_" + op.group.replaceAll("-", "_");
    const args = {
      operation: op.command,
      path: Object.fromEntries(op.pathParams.map((p) => [p.name, "123"])),
    };
    for (const operation of [op.id, `${op.group} ${op.command}`]) {
      const description = await client.callTool({
        name: "asaas_operation_describe",
        arguments: { operation },
      });
      expect(description.structuredContent).toEqual({ ...op });
    }
    const plan = await client.callTool({ name, arguments: args });
    expect(plan).toMatchObject({
      isError: true,
      structuredContent: {
        error: {
          name: "CONFIRMATION_REQUIRED",
          details: { account: "demo", method: "DELETE" },
        },
      },
    });
    expect(calls).toBe(0);
    const response = await client.callTool({
      name,
      arguments: { ...args, confirm: true },
    });
    expect(response.structuredContent).toEqual({ echo: "[redacted]" });
    expect(
      JSON.stringify(
        await client.callTool({ name: "accounts_list", arguments: {} }),
      ),
    ).not.toContain(key);
    expect(
      (await client.readResource({ uri: "asaasfy://operation/" + op.id }))
        .contents[0],
    ).toMatchObject({ mimeType: "application/json" });
    const { resources } = await client.listResources();
    const guide = resources.find(
      (r) => r.uri.startsWith("asaasfy://guide/") && r.uri.includes("%"),
    );
    expect(guide).toBeDefined();
    expect(
      (await client.readResource({ uri: guide!.uri })).contents[0],
    ).toMatchObject({ mimeType: "text/markdown" });
    const query = {
      "paymentDate[ge]": "2026-11-01",
      "dateCreated[le]": "2026-11-25",
    };
    const filtered = await client.callTool({
      name: "asaas_payments",
      arguments: { operation: "list", query },
    });
    expect(filtered.structuredContent).toEqual({ query });
    expect(calls).toBe(2);
    const page = await client.callTool({
      name: "asaas_operations_search",
      arguments: {},
    });
    const operations = (
      page.structuredContent as { operations: { id: string }[] }
    ).operations;
    expect(operations).toHaveLength(20);
    expect(Object.keys(operations[0]!).sort()).toEqual([
      "command",
      "confirm",
      "group",
      "id",
      "method",
      "path",
      "summary",
    ]);
    const next = await client.callTool({
      name: "asaas_operations_search",
      arguments: { offset: 20, limit: 1 },
    });
    expect(next.structuredContent).toMatchObject({
      operations: [{ id: catalog.operations[20]!.id }],
    });
    const subaccount = catalog.operations.find(
      (op) => op.group === "subaccounts" && op.command === "create",
    )!;
    const body = Object.fromEntries(
      subaccount
        .requestBody!.fields.filter((f) => f.required)
        .map((f) => [f.name, f.type === "number" ? 1200 : "fixture"]),
    );
    const create = (saveAs: string) =>
      client.callTool({
        name: "asaas_subaccounts",
        arguments: { operation: "create", body, saveAs, confirm: true },
      });
    expect((await create("bad name")).isError).toBe(true);
    expect(calls).toBe(2);
    const saved = await create("child");
    expect(saved.structuredContent).toMatchObject({
      saved: true,
      account: { name: "child", environment: "sandbox" },
    });
    expect(JSON.stringify(saved)).not.toContain("$aact_hmlg_one-time-fixture");
    expect(
      resolveAccount("child").apiKey === "$aact_hmlg_one-time-fixture",
    ).toBe(true);
    expect((await create("child")).isError).toBe(true);
    expect(calls).toBe(3);
    const sensitive = await client.callTool({
      name: "asaas_request",
      arguments: {
        method: "POST",
        path: "/v3/test",
        body: {
          creditCard: { number: "card-marker" },
          creditCardToken: "card-marker",
        },
      },
    });
    expect(sensitive.isError).toBe(true);
    expect(JSON.stringify(sensitive)).not.toContain("card-marker");
    outage = "fees";
    const partial = await client.callTool({
      name: "account_info",
      arguments: {},
    });
    expect(partial).toMatchObject({
      isError: false,
      structuredContent: { fees: null, errors: { fees: { name: "SERVICE" } } },
    });
    outage = "all";
    const failed = await client.callTool({
      name: "account_info",
      arguments: {},
    });
    expect(failed).toMatchObject({
      isError: true,
      structuredContent: {
        balance: null,
        fees: null,
        errors: { balance: { name: "SERVICE" } },
      },
    });
  } finally {
    await client.close();
    api.close();
  }
});
