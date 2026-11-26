/**
 * One operation per route, public aliases, pagination metadata and the
 * confirmation invariant, exercised on handmade documentation pages.
 */
import { expect, test } from "bun:test";
import { merge } from "../../scripts/sync/merge";
import { emptyNames, type NamesFile } from "../../scripts/sync/names";
import { api, guide, page, type PageFixture } from "./documentation";

const created = (description = "Cria um cliente.") =>
  api(
    "/v3/customers",
    "post",
    {
      operationId: "criar",
      summary: description,
      description,
      responses: { 200: { description: description } },
    },
    { Customer: { properties: { name: { type: "string" } } } },
  );

const translated = api(
  "/v3/customers",
  "post",
  {
    operationId: "create-customer",
    summary: "Create a customer.",
    description: "Create a customer.",
    responses: { 200: { description: "Created" } },
  },
  {
    Customer: {
      properties: { name: { type: "string", description: "Customer name" } },
    },
  },
);

function names(overrides: Partial<NamesFile> = {}): NamesFile {
  return { ...emptyNames(), ...overrides };
}

function docs(pages: PageFixture[]) {
  return [...pages, guide("Cadastro", "cadastro")];
}

test("a route documented twice publishes one operation and keeps the other id as an alias", () => {
  const model = merge(
    docs([
      page("Criar cliente", "criar", created()),
      page("Create customer", "create-customer", translated),
    ]),
    names(),
  );
  expect(model.catalog.operations).toHaveLength(1);
  expect(model.catalog.operations[0]!.id).toBe("criar");
  expect(model.catalog.aliases).toEqual({
    "create-customer": { id: "criar", group: "customers", command: null },
  });
  expect(model.duplicates).toEqual([
    {
      route: "POST /v3/customers",
      retained: "criar",
      alternate: "create-customer",
      identical: true,
    },
  ]);
  expect(model.warnings).toEqual([]);
  expect(Object.keys(model.openapi.paths)).toEqual(["/v3/customers"]);
  // The twin page contributes no schema of its own.
  expect(model.openapi.components.schemas.Customer).toEqual({
    properties: { name: { type: "string" } },
  });
});

test("an alias keeps the command someone already uses", () => {
  const model = merge(
    docs([
      page("Criar cliente", "criar", created()),
      page("Create customer", "create-customer", translated),
    ]),
    names({ names: { "create-customer": { group: "customers", command: "register", confirm: false } } }),
  );
  expect(model.catalog.aliases["create-customer"]).toEqual({
    id: "criar",
    group: "customers",
    command: "register",
  });
});

test("a second page with a different contract is reported for review", () => {
  const conflict = api(
    "/v3/customers",
    "post",
    {
      operationId: "create-customer",
      parameters: [
        { name: "extra", in: "query", schema: { type: "string" } },
      ],
      responses: { 200: { description: "Created" } },
    },
    { Customer: { type: "string" } },
  );
  const model = merge(
    docs([
      page("Criar cliente", "criar", created()),
      page("Create customer", "create-customer", conflict),
    ]),
    names(),
  );
  expect(model.catalog.operations).toHaveLength(1);
  expect(model.warnings).toHaveLength(1);
  expect(model.warnings[0]).toStartWith(
    "Conflicting contract POST /v3/customers: retained criar; alternate create-customer differs beyond prose",
  );
  expect(model.warnings[0]).toContain("Customer");
  expect(model.duplicates[0]?.identical).toBe(false);
});

test("a reviewed warning moves to the accepted list of the report", () => {
  const conflict = api("/v3/customers", "post", {
    operationId: "create-customer",
    responses: { 201: { description: "Created" } },
  });
  const pages = docs([
    page("Criar cliente", "criar", created()),
    page("Create customer", "create-customer", conflict),
  ]);
  const first = merge(pages, names());
  const accepted = merge(
    pages,
    names({ acceptedWarnings: first.warnings }),
  );
  expect(accepted.warnings).toEqual([]);
  expect(accepted.accepted).toEqual(first.warnings);
  expect(accepted.staleAccepted).toEqual([]);
  const cleaned = merge(pages, names({ acceptedWarnings: ["already gone"] }));
  expect(cleaned.staleAccepted).toEqual(["already gone"]);
});

test("pagination comes from the answer when the page omits offset and limit", () => {
  const list = api(
    "/v3/transfers",
    "get",
    {
      operationId: "listar",
      responses: {
        200: {
          description: "OK",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/TransferListResponseDTO" },
            },
          },
        },
      },
    },
    {
      TransferListResponseDTO: {
        properties: { hasMore: { type: "boolean" }, data: { type: "array" } },
      },
    },
  );
  const model = merge(
    docs([page("Listar transferências", "listar", list)]),
    names(),
  );
  expect(model.catalog.operations[0]?.paginated).toBe(true);
  expect(model.pagination.fromResponseOnly).toEqual(["listar"]);
  expect(model.pagination.fromQueryOnly).toEqual([]);
  // The catalog keeps the single boolean the CLI, the MCP and the TUI read.
  expect("pagination" in (model.catalog.operations[0] as object)).toBe(false);
});

test("a money route without confirmation stops the merge unless reviewed", () => {
  const cancel = api("/v3/invoices/{id}/cancel", "post", {
    operationId: "cancelar",
    parameters: [{ name: "id", in: "path", required: true }],
    responses: { 200: { description: "OK" } },
  });
  const pages = docs([page("Cancelar nota", "cancelar", cancel)]);
  expect(() => merge(pages, names())).not.toThrow();
  const manual = names({
    names: { cancelar: { group: "invoices", command: "cancel", confirm: false } },
  });
  expect(() => merge(pages, manual)).toThrow(
    "Confirmation required for POST /v3/invoices/{id}/cancel (cancelar)",
  );
  const reviewed = { ...manual, confirmExceptions: ["cancelar"] };
  expect(() => merge(pages, reviewed)).not.toThrow();
});

test("existing names and aliases survive a new synchronisation", () => {
  const pages = docs([
    page("Criar cliente", "criar", created()),
    page("Create customer", "create-customer", translated),
  ]);
  const first = merge(pages, names());
  const second = merge(pages, first.names);
  expect(second.names).toEqual(first.names);
  expect(second.catalog.aliases).toEqual(first.catalog.aliases);
});

test("an alias whose canonical route disappears is dropped with a notice", () => {
  const pages = docs([page("Listar clientes", "listar", api("/v3/customers", "get", {
    operationId: "listar",
    responses: { 200: { description: "OK" } },
  }))]);
  const model = merge(
    pages,
    names({ aliases: { antigo: { id: "sumiu", group: "customers", command: "old" } } }),
  );
  expect(model.catalog.aliases).toEqual({});
  expect(model.warnings).toEqual([
    "Alias antigo points at sumiu, which is no longer documented",
  ]);
});
