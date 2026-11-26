/** Exercise generated tools, resource templates and confirmations over stdio. */
import { test, expect } from "bun:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { addAccount } from "../../src/asaas/accounts.ts";
import { catalog } from "../../src/asaas/catalog.ts";
import { fixture, key } from "../asaas/fixture.ts";

test("MCP lists every group and returns the unexecuted plan without leaking a credential", async () => {
  let calls = 0;
  const api = fixture((req) => {
    calls++;
    if (req.method === "GET")
      return Response.json({
        query: Object.fromEntries(new URL(req.url).searchParams),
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
  } finally {
    await client.close();
    api.close();
  }
});
