/**
 * Merges documented contracts and builds the operation data shared by CLI,
 * MCP and TUI.
 *
 * The Asaas documentation sometimes publishes one route twice, usually in
 * Portuguese and English. The merge keeps a single operation per route
 * (method + path), records the retired operationId as a public alias and
 * compares the two contracts after removing prose: a difference that
 * survives that filter is reported for review instead of being published
 * silently.
 */
import { contract, sameContract } from "./contract";
import type { download } from "./fetch";
import { parsePage, type ApiOperation, type Definition, type Schema } from "./page";
import {
  confirmationViolations,
  suggest,
  validateNames,
  type Aliases,
  type NamesFile,
} from "./names";

import { fields, operation, type Operation } from "./catalog";

import { json } from "./json";

type Pages = Awaited<ReturnType<typeof download>>;
type Schemas = Record<string, Schema>;
type Group = {
  slug: string;
  title: string;
  docUrl: string;
  description: string;
};
/** One route documented by two or more pages. */
export interface Duplicate {
  route: string;
  retained: string;
  alternate: string;
  identical: boolean;
}
const entries = Object.entries;

/**
 * Combine pages in index order, preserving the first definition of each
 * route and reporting conflicts that need a human decision.
 */
export function merge(pages: Pages, file: NamesFile) {
  const names = { ...file.names };
  const aliases: Aliases = { ...file.aliases };
  const schemas: Schemas = {};
  const paths: Definition["paths"] = {};
  const tags = new Map<string, { name: string }>();
  const securitySchemes = {};
  let security: unknown[] = [];
  let info = { title: "Asaas", version: "3.0.0" };
  const notices: string[] = [];
  const duplicates: Duplicate[] = [];
  const groupPages = new Map<string, Omit<Group, "slug">>();
  const groups = new Map<string, Group>();
  const operations: Omit<Operation, "pagination">[] = [];
  const paginationDecisions: {
    id: string;
    fromQuery: boolean;
    fromResponse: boolean;
  }[] = [];
  const contractHashes = new Map<string, string>();
  const bodyFields = new Map<string, ReturnType<typeof fields>>();
  const guides = [];
  const routes = new Map<
    string,
    { id: string; op: ApiOperation; schemas: Schemas }
  >();
  const seen = new Set<string>();
  let syncedAt = "1970-01-01T00:00:00.000Z";
  for (const page of pages) {
    const docUrl = page.url.replace(/\.md$/, "");
    const stamp = /^updatedAt: (.+)$/m.exec(page.body)?.[1];
    if (stamp && stamp > syncedAt) syncedAt = new Date(stamp).toISOString();
    if (page.guide) {
      const slug = decodeURIComponent(
        new URL(docUrl).pathname.split("/").pop()!,
      );
      if (!/^[\p{L}\p{N}_-]+$/u.test(slug) || slug.toLowerCase() === "readme")
        throw new Error("Invalid guide slug: " + slug);
      guides.push({
        slug,
        title: page.title,
        section: page.ancestors.join(" / "),
        docUrl,
        description: parsePage(page.body, docUrl).description,
      });
      continue;
    }
    const { description, definition } = parsePage(page.body, docUrl);
    if (!definition) {
      groupPages.set(page.title, { title: page.title, description, docUrl });
      continue;
    }
    const localSchemas = definition.components?.schemas ?? {};
    // Resolve every operation of the page against the routes already kept, so
    // a page that only repeats a documented route contributes no schema.
    const accepted: [string, string, ApiOperation][] = [];
    for (const [path, methods] of entries(definition.paths))
      for (const [verb, op] of entries(methods)) {
        const method = verb.toUpperCase();
        const id = op.operationId;
        if (!id || seen.has(id))
          throw new Error("Missing or duplicate operationId: " + docUrl);
        seen.add(id);
        const route = method + " " + path;
        const first = routes.get(route);
        if (!first) {
          routes.set(route, { id, op, schemas: localSchemas });
          accepted.push([path, verb, op]);
          continue;
        }
        const identical = sameContract(first.op, op);
        const name = (names[id] ??= suggest(method, path));
        aliases[id] = {
          id: first.id,
          group: name.group,
          command: file.aliases[id]?.command ?? name.command,
        };
        duplicates.push({ route, retained: first.id, alternate: id, identical });
        const differing = identical
          ? []
          : Object.keys(localSchemas).filter(
              (key) =>
                first.schemas[key] &&
                json(contract(first.schemas[key])) !==
                  json(contract(localSchemas[key])),
            );
        if (!identical)
          notices.push(
            `Conflicting contract ${route}: retained ${first.id}; alternate ${id} differs beyond prose` +
              (differing.length ? ` (schemas: ${differing.join(", ")})` : ""),
          );
      }
    if (!accepted.length) continue;
    info = definition.info;
    security = definition.security ?? security;
    Object.assign(securitySchemes, definition.components?.securitySchemes);
    for (const tag of definition.tags ?? [])
      if (!tags.has(tag.name)) tags.set(tag.name, tag);
    for (const [key, schema] of entries(localSchemas)) {
      if (!schemas[key]) schemas[key] = schema;
      else if (json(contract(schemas[key])) !== json(contract(schema)))
        notices.push("Conflicting schema " + key + ": " + docUrl);
    }
    for (const [path, verb, op] of accepted) {
      const method = verb.toUpperCase();
      const id = op.operationId;
      const name = (names[id] ??= suggest(method, path));
      (paths[path] ??= {})[verb] = op;
      const opData = operation(
        op,
        name,
        page,
        description,
        method,
        path,
        localSchemas,
      );
      // The flags explain the decision for the report; the catalog keeps the
      // single `paginated` boolean the CLI, the MCP and the TUI read.
      const { pagination: decision, ...entry } = opData;
      operations.push(entry);
      if (decision.fromQuery !== decision.fromResponse)
        paginationDecisions.push({ id, ...decision });
      contractHashes.set(
        id,
        new Bun.CryptoHasher("sha256")
          .update(json([op, localSchemas], false))
          .digest("hex"),
      );
      const schema = Object.values(op.requestBody?.content ?? {})[0]?.schema;
      if (schema) bodyFields.set(id, fields(schema, localSchemas, true));
      if (!groups.has(name.group)) {
        const parent = page.ancestors
          .map((t) => groupPages.get(t))
          .reverse()
          .find(Boolean);
        groups.set(name.group, {
          slug: name.group,
          ...(parent ?? {
            title: page.ancestors.at(-1) ?? name.group,
            description: "",
            docUrl,
          }),
        });
      }
    }
  }
  const active = new Set(operations.map((o) => o.id));
  const activeCommands = new Set(
    operations.map((o) => o.group + " " + o.command),
  );
  for (const [retired, alias] of entries(aliases)) {
    if (active.has(retired)) {
      delete aliases[retired];
      notices.push(
        `Alias ${retired} is documented again as an operation; the alias was removed`,
      );
    } else if (!active.has(alias.id)) {
      delete aliases[retired];
      notices.push(
        `Alias ${retired} points at ${alias.id}, which is no longer documented`,
      );
    } else if (
      alias.command !== null &&
      activeCommands.has(alias.group + " " + alias.command)
    ) {
      // The retired page derived the same command as the canonical one, so the
      // old name never added a second way to call it. Keep the id alias only.
      if (file.aliases[retired]?.command)
        notices.push(
          `Alias ${retired} keeps only its id: the command ${alias.group} ${alias.command} is already the canonical one`,
        );
      alias.command = null;
    }
  }
  validateNames(
    {
      names,
      aliases,
      confirmExceptions: file.confirmExceptions,
      acceptedWarnings: file.acceptedWarnings,
    },
    [...active],
  );
  const violations = confirmationViolations(
    operations,
    file.confirmExceptions,
  );
  if (violations.length)
    throw new Error(
      "Confirmation required for " +
        violations.join("; ") +
        ". Set confirm: true in spec/names.json or list the reviewed route in confirmExceptions.",
    );
  const acceptedWarnings = new Set(file.acceptedWarnings);
  const warnings = notices.filter((w) => !acceptedWarnings.has(w));
  const pagination = {
    fromResponseOnly: paginationDecisions
      .filter((p) => p.fromResponse && !p.fromQuery)
      .map((p) => p.id),
    fromQueryOnly: paginationDecisions
      .filter((p) => p.fromQuery && !p.fromResponse)
      .map((p) => p.id),
  };
  const openapi = {
    openapi: "3.0.1",
    info,
    servers: ["https://api.asaas.com", "https://api-sandbox.asaas.com"].map(
      (url) => ({ url }),
    ),
    tags: [...tags.values()],
    security,
    paths,
    components: { schemas, securitySchemes },
  };
  const catalog = {
    source: "https://docs.asaas.com",
    syncedAt,
    apiVersion: info.version,
    aliases,
    groups: [...groups.values()],
    operations,
  };
  return {
    catalog,
    openapi,
    names: { ...file, names, aliases },
    warnings,
    accepted: notices.filter((w) => acceptedWarnings.has(w)),
    staleAccepted: file.acceptedWarnings.filter((w) => !notices.includes(w)),
    duplicates,
    pagination,
    guides,
    groupPages: [...groupPages.values()].map((p) => p.docUrl),
    bodyFields,
    contractHashes,
  };
}
