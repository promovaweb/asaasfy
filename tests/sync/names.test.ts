/** Names, aliases and the confirmation invariant of the sync, without network. */
import { expect, test } from "bun:test";
import {
  confirmationViolations,
  readNames,
  requiresConfirmation,
  suggest,
  validateNames,
} from "../../scripts/sync/names";

const name = (group: string, command: string, confirm = false) => ({
  group,
  command,
  confirm,
});

test("a new cancel operation is born with confirmation", () => {
  expect(suggest("POST", "/v3/invoices/{id}/cancel")).toEqual(
    name("invoices", "cancel-create", true),
  );
  expect(suggest("POST", "/v3/checkouts/{id}/cancel").confirm).toBe(true);
  expect(suggest("POST", "/v3/paymentDunnings/{id}/cancel").confirm).toBe(true);
  expect(suggest("POST", "/v3/anticipations/{id}/anticipate").confirm).toBe(true);
  expect(suggest("DELETE", "/v3/customers/{id}")).toEqual(
    name("customers", "delete", true),
  );
  expect(suggest("POST", "/v3/transfers").confirm).toBe(true);
  expect(suggest("GET", "/v3/transfers").confirm).toBe(false);
  expect(suggest("POST", "/v3/bill/simulate").confirm).toBe(false);
});

test("the confirmation invariant covers money, refunds, cancels and deletes", () => {
  for (const [method, path] of [
    ["DELETE", "/v3/payments/{id}"],
    ["POST", "/v3/payments/{id}/refund"],
    ["POST", "/v3/pix/qrCodes/pay"],
    ["POST", "/v3/escrow/{id}/finish"],
    ["POST", "/v3/pix/automatic/paymentInstructions/{id}/retries"],
    ["POST", "/v3/mobilePhoneRecharges"],
    ["POST", "/v3/bill"],
  ] as const)
    expect(requiresConfirmation(method, path)).toBe(true);
  for (const [method, path] of [
    ["GET", "/v3/transfers"],
    ["GET", "/v3/bill/{id}"],
    ["POST", "/v3/bill/simulate"],
    ["GET", "/v3/mobilePhoneRecharges/{phoneNumber}/provider"],
  ] as const)
    expect(requiresConfirmation(method, path)).toBe(false);
});

test("a reviewed exception is the only way to skip a required confirmation", () => {
  const operations = [
    { id: "cancelar", method: "POST", path: "/v3/invoices/{id}/cancel", confirm: false },
    { id: "listar", method: "GET", path: "/v3/invoices", confirm: false },
  ];
  expect(confirmationViolations(operations, [])).toEqual([
    "POST /v3/invoices/{id}/cancel (cancelar)",
  ]);
  expect(confirmationViolations(operations, ["cancelar"])).toEqual([]);
});

test("names.json upgrades the flat file and reads aliases and lists", () => {
  const flat = readNames({ criar: name("customers", "create", true) });
  expect(flat.names.criar).toEqual(name("customers", "create", true));
  expect(flat.aliases).toEqual({});
  expect(flat.acceptedWarnings).toEqual([]);

  const nested = readNames({
    names: { criar: name("customers", "create") },
    aliases: { antigo: { id: "criar", group: "customers", command: "register" } },
    confirmExceptions: ["criar"],
    acceptedWarnings: ["Conflicting schema X: https://example.test"],
  });
  expect(nested.aliases.antigo?.id).toBe("criar");
  expect(nested.confirmExceptions).toEqual(["criar"]);
  expect(nested.acceptedWarnings).toHaveLength(1);

  expect(() => readNames({ criar: { group: "customers" } })).toThrow(
    "Invalid name for criar",
  );
  expect(() => readNames({ names: {}, confirmExceptions: "criar" })).toThrow(
    "Invalid confirmExceptions",
  );
});

test("validateNames rejects collisions, orphan aliases and unknown exceptions", () => {
  const active = ["criar", "listar"];
  const names = {
    criar: name("customers", "create"),
    listar: name("customers", "create"),
  };
  expect(() =>
    validateNames(
      { names, aliases: {}, confirmExceptions: [], acceptedWarnings: [] },
      active,
    ),
  ).toThrow("Name collision");

  const ok = {
    names: { criar: name("customers", "create"), listar: name("customers", "list") },
    aliases: { antigo: { id: "criar", group: "customers", command: "register" } },
    confirmExceptions: [],
    acceptedWarnings: [],
  };
  expect(() => validateNames(ok, active)).not.toThrow();

  expect(() =>
    validateNames(
      { ...ok, aliases: { antigo: { id: "sumiu", group: "customers", command: "register" } } },
      active,
    ),
  ).toThrow("points at unknown operation sumiu");

  expect(() =>
    validateNames(
      { ...ok, aliases: { criar: { id: "listar", group: "customers", command: "register" } } },
      active,
    ),
  ).toThrow("is now an active operation");

  expect(() =>
    validateNames(
      {
        ...ok,
        aliases: { antigo: { id: "criar", group: "customers", command: "list" } },
      },
      active,
    ),
  ).toThrow("Alias collision");

  expect(() =>
    validateNames({ ...ok, confirmExceptions: ["sumiu"] }, active),
  ).toThrow("confirmExceptions lists unknown operation sumiu");
});
