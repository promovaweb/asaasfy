/** Read-only resources backed by the embedded catalog and synchronized guides. */
import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { error } from "../../app/errors.ts";
import { catalog, describeOperation } from "../../asaas/catalog.ts";
import type { Registrar } from "../server.ts";
import { embedGuides } from "./guide-macro.ts" with { type: "macro" };

const guides = embedGuides();

/** Register catalog, operation contract and Markdown guide resources. */
export function registerAsaasResources({
  server,
  catalog: registry,
}: Registrar) {
  const base = "asaasfy://";
  const resources = [
    {
      uri: base + "catalog",
      name: "catalog",
      description: "Embedded operation catalog.",
    },
    {
      uri: base + "operation/{id}",
      name: "operation",
      description: "Operation contract by id.",
    },
    {
      uri: base + "guide/{slug}",
      name: "guide",
      description: "Synchronized guide by slug.",
    },
  ] as const;
  registry.resources.push(...resources);
  const [all, op, guide] = resources;
  server.registerResource(
    all.name,
    all.uri,
    { description: all.description, mimeType: "application/json" },
    (uri) => ({
      contents: [
        {
          uri: uri.href,
          text: JSON.stringify(catalog),
          mimeType: "application/json",
        },
      ],
    }),
  );
  server.registerResource(
    op.name,
    new ResourceTemplate(op.uri, {
      list: async () => ({
        resources: catalog.operations.map((o) => ({
          uri: base + "operation/" + encodeURIComponent(o.id),
          name: o.id,
        })),
      }),
    }),
    { description: op.description, mimeType: "application/json" },
    (uri, { id }) => ({
      contents: [
        {
          uri: uri.href,
          text: JSON.stringify(
            describeOperation(decodeURIComponent(String(id))),
          ),
          mimeType: "application/json",
        },
      ],
    }),
  );
  server.registerResource(
    guide.name,
    new ResourceTemplate(guide.uri, {
      list: async () => ({
        resources: Object.keys(guides).map((slug) => ({
          uri: base + "guide/" + encodeURIComponent(slug),
          name: slug,
        })),
      }),
    }),
    { description: guide.description, mimeType: "text/markdown" },
    (uri, { slug }) => {
      const name = decodeURIComponent(String(slug));
      if (!Object.hasOwn(guides, name))
        throw error.notFound("Guide not found.");
      return {
        contents: [
          {
            uri: uri.href,
            text: guides[name]!,
            mimeType: "text/markdown",
          },
        ],
      };
    },
  );
}
