/**
 * Structural comparison of the contracts documented by two pages.
 *
 * ReadMe publishes some routes twice, once in Portuguese and once in English.
 * The two pages describe the same operation and differ only in prose, so the
 * merge compares contracts after removing editorial fields. A difference that
 * survives this filter is structural and needs review.
 */
import type { ApiOperation, Schema } from "./page";

type Schemas = Record<string, Schema>;

const editorial = new Set([
  "description",
  "summary",
  "title",
  "example",
  "examples",
  "externalDocs",
  "tags",
  "x-readme",
]);

/** Remove prose and identity from a value, keeping the shape of the contract. */
export function contract(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(contract);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([key]) => !editorial.has(key) && key !== "operationId")
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, child]) => [key, contract(child)]),
    );
  return value;
}

/** Tell whether two documented operations describe the same request and answer. */
export function sameContract(a: ApiOperation, b: ApiOperation) {
  return JSON.stringify(contract(a)) === JSON.stringify(contract(b));
}

/**
 * Tell whether a documented list response carries the `hasMore` marker.
 *
 * Asaas omits `offset` and `limit` from some list contracts while the answer
 * still paginates, so the marker is the strongest signal the page offers.
 */
export function responseHasMore(
  reference: string | null,
  ...sources: Schemas[]
) {
  if (!reference) return false;
  for (const schemas of sources) {
    const schema = schemas[reference];
    if (schema) return Boolean(schema.properties?.hasMore);
  }
  return false;
}
