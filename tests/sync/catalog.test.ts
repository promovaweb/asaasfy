/**
 * The delivered catalog must honour the contract the CLI, the MCP and the
 * TUI rely on: one operation per route, confirmation on money and delete
 * routes, pagination wherever the answer carries `hasMore`, and names that
 * validate against `spec/names.json`.
 */
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  readNames,
  requiresConfirmation,
  validateNames,
} from "../../scripts/sync/names";

const root = join(import.meta.dir, "../..");
const catalog = JSON.parse(readFileSync(join(root, "spec/catalog.json"), "utf8")) as {
  aliases: Record<string, { id: string; group: string; command: string | null }>;
  groups: { slug: string }[];
  operations: {
    id: string;
    group: string;
    command: string;
    method: string;
    path: string;
    confirm: boolean;
    paginated: boolean;
    responses: { status: string; schemaRef: string | null }[];
  }[];
};
const openapi = JSON.parse(
  readFileSync(join(root, "spec/asaas-openapi.json"), "utf8"),
) as { components: { schemas: Record<string, { properties?: Record<string, unknown> }> } };
const names = readNames(
  JSON.parse(readFileSync(join(root, "spec/names.json"), "utf8")),
);

const byId = (id: string) => catalog.operations.find((op) => op.id === id);

test("the catalog publishes one operation per route", () => {
  const routes = catalog.operations.map((op) => op.method + " " + op.path);
  expect(new Set(routes).size).toBe(routes.length);
  expect(catalog.operations).toHaveLength(217);
});

test("every retired id is an alias of a documented operation", () => {
  expect(Object.keys(catalog.aliases).sort()).toEqual([
    "check-bc-protege-status",
    "confirm-refund",
    "fail-refund",
    "request-new-bc-protege-query",
  ]);
  for (const [retired, alias] of Object.entries(catalog.aliases)) {
    expect(byId(retired)).toBeUndefined();
    expect(byId(alias.id)).toBeDefined();
  }
  expect(catalog.aliases["check-bc-protege-status"]).toEqual({
    id: "verificar-situacao-do-bc-protege",
    group: "my-account",
    command: "bc-protege-status",
  });
});

test("no route that moves money or erases data misses confirmation", () => {
  const missing = catalog.operations
    .filter((op) => requiresConfirmation(op.method, op.path) && !op.confirm)
    .map((op) => op.id);
  expect(missing).toEqual([]);
  for (const id of [
    "cancelar-uma-nota-fiscal",
    "cancelar-um-checkout",
    "cancelar-negativacao",
  ])
    expect(byId(id)?.confirm).toBe(true);
});

test("every list that answers with hasMore is paginated", () => {
  const missing = catalog.operations.filter((op) => {
    const reference = op.responses.find((r) => r.status === "200")?.schemaRef;
    const schema = reference ? openapi.components.schemas[reference] : undefined;
    return Boolean(schema?.properties?.hasMore) && !op.paginated;
  });
  expect(missing.map((op) => op.id)).toEqual([]);
  for (const id of [
    "listar-transferencias",
    "listar-cobranças-de-um-parcelamento",
    "listar-cobrancas-de-uma-assinatura",
    "recuperar-notificacoes-de-um-cliente",
    "listar-documentos-de-uma-cobranca",
    "listar-imagens-de-um-link-de-pagamentos",
    "listar-estornos-de-uma-cobranca",
    "listar-instrucoes-de-pagamento-pix-automatico",
    "recuperar-walletid",
  ])
    expect(byId(id)?.paginated).toBe(true);
});

test("names.json describes every operation of the catalog", () => {
  const active = catalog.operations.map((op) => op.id);
  expect(Object.keys(names.names).filter((id) => active.includes(id)).sort()).toEqual(
    [...active].sort(),
  );
  expect(() => validateNames(names, active)).not.toThrow();
});
