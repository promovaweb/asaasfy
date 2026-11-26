/** Merges documented contracts and builds the operation data shared by CLI, MCP and TUI. */
import type { download } from "./fetch";
import { parsePage, type Definition, type Schema } from "./page";
import { suggest, validateNames, type Names } from "./names";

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
const entries = Object.entries;

/** Combine pages in index order, preserving first definitions and reporting conflicts. */
export function merge(pages: Pages, previousNames: Names) {
  const names = { ...previousNames };
  const schemas: Schemas = {};
  const paths: Definition["paths"] = {};
  const tags = new Map<string, { name: string }>();
  const securitySchemes = {};
  let security: unknown[] = [];
  let info = { title: "Asaas", version: "3.0.0" };
  const warnings: string[] = [];
  const groupPages = new Map<string, Omit<Group, "slug">>();
  const groups = new Map<string, Group>();
  const operations: Operation[] = [];
  const contractHashes = new Map<string, string>();
  const bodyFields = new Map<string, ReturnType<typeof fields>>();
  const guides = [];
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
    info = definition.info;
    security = definition.security ?? security;
    Object.assign(securitySchemes, definition.components?.securitySchemes);
    for (const tag of definition.tags ?? [])
      if (!tags.has(tag.name)) tags.set(tag.name, tag);
    const localSchemas = definition.components?.schemas ?? {};
    for (const [key, schema] of entries(localSchemas)) {
      if (!schemas[key]) schemas[key] = schema;
      else if (json(schemas[key]) !== json(schema))
        warnings.push("Conflicting schema " + key + ": " + docUrl);
    }
    for (const [path, methods] of entries(definition.paths))
      for (const [verb, op] of entries(methods)) {
        const method = verb.toUpperCase();
        const id = op.operationId;
        if (!id || operations.some((o) => o.id === id))
          throw new Error("Missing or duplicate operationId: " + docUrl);
        const item = (paths[path] ??= {});
        if (item[verb])
          warnings.push(
            `Duplicate ${method} ${path}: retained ${item[verb].operationId}; alternate ${id}`,
          );
        else item[verb] = op;
        const name = (names[id] ??= suggest(method, path));
        if (method === "DELETE" && !name.confirm)
          throw new Error("DELETE requires confirmation: " + id);
        const opData = operation(
          op,
          name,
          page,
          description,
          method,
          path,
          localSchemas,
        );
        operations.push(opData);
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
  validateNames(
    names,
    operations.map((o) => o.id),
  );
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
    groups: [...groups.values()],
    operations,
  };
  return {
    catalog,
    openapi,
    names,
    warnings,
    guides,
    groupPages: [...groupPages.values()].map((p) => p.docUrl),
    bodyFields,
    contractHashes,
  };
}
