/** Searchable operation contracts embedded at build time. */
import source from "../../spec/catalog.json";
import { error } from "../app/errors.ts";

export interface Field {
  name: string;
  type: string;
  required: boolean;
  description: string;
  enum?: unknown[] | null;
}

export interface Operation {
  id: string;
  group: string;
  command: string;
  title: string;
  method: string;
  path: string;
  summary: string;
  description: string;
  docUrl: string;
  pathParams: Field[];
  queryParams: Field[];
  requestBody?: {
    contentType: string;
    fields: Field[];
    required: string[];
  } | null;
  responses: unknown[];
  relatedGuides: string[];
  paginated: boolean;
  confirm: boolean;
  deprecated: boolean;
}

export interface Catalog {
  source: string;
  syncedAt: string;
  apiVersion: string;
  groups: {
    slug: string;
    title: string;
    description: string;
    docUrl: string;
  }[];
  operations: Operation[];
  /**
   * Old operation ids kept working after the sync collapsed two pages of the
   * same route into one operation: `{ oldId: { id, group, command } }`, where
   * `id` is the canonical operation and `command` the old CLI name (or null).
   */
  aliases?: Record<string, { id: string; group: string; command: string | null }>;
}

export const catalog: Catalog = source;

/** Look up an operation by its source id or qualified CLI command. */
export function describeOperation(id: string): Operation {
  const find = (key: string) =>
    catalog.operations.find((op) => op.id === key || `${op.group} ${op.command}` === key);
  const alias = Object.entries(catalog.aliases ?? {}).find(
    ([oldId, target]) => oldId === id || (target.command !== null && `${target.group} ${target.command}` === id),
  );
  const operation = find(id) ?? (alias ? find(alias[1].id) : undefined);
  if (!operation) throw error.notFound("Unknown operation.", { id });
  return operation;
}

/** Old CLI command names that resolve to the given canonical operation. */
export function commandAliases(operation: Operation): string[] {
  return Object.values(catalog.aliases ?? {})
    .filter((a) => a.id === operation.id && a.command !== null && a.command !== operation.command)
    .map((a) => a.command as string);
}

/** Search operation metadata without returning the full schemas. */
export function searchOperations(search = "", group?: string, method?: string) {
  const needle = search.toLowerCase();
  return catalog.operations
    .filter(
      (op) =>
        (!group || group === op.group) &&
        (!method || op.method === method.toUpperCase()) &&
        [op.id, op.group, op.command, op.title, op.summary, op.path]
          .join(" ")
          .toLowerCase()
          .includes(needle),
    )
    .map(({ id, group, command, method, path, title, confirm }) => ({
      id,
      group,
      command,
      method,
      path,
      title,
      confirm,
    }));
}
