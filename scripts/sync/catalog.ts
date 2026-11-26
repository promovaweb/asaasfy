/** Projects OpenAPI request and response schemas into runtime catalog entries. */
import { responseHasMore } from "./contract";
import type { download } from "./fetch";
import type { Schema, ApiOperation } from "./page";
import type { Name } from "./names";
type Pages = Awaited<ReturnType<typeof download>>;
type Schemas = Record<string, Schema>;
const entries = Object.entries;

function ref(schema?: Schema) {
  return schema?.$ref?.split("/").at(-1) ?? null;
}
function resolve(schema: Schema, schemas: Schemas): Schema {
  const key = ref(schema);
  if (!key) return schema;
  if (!schemas[key]) throw new Error("Missing schema: " + key);
  return { ...schemas[key], ...schema };
}

/** Describe one schema level for the catalog, or descend for the agent documentation. */
export function fields(
  schema: Schema,
  schemas: Schemas,
  nested = false,
  prefix = "",
  seen: string[] = [],
) {
  const parent = resolve(schema, schemas);
  const result: {
    name: string;
    type: string;
    required: boolean;
    description: string;
    enum: unknown[] | null;
    example: unknown;
    schemaRef: string | null;
    format?: string;
  }[] = [];
  for (const [key, child] of entries(parent.properties ?? {})) {
    const value = resolve(child, schemas);
    const name = prefix + key;
    const type = value.type ?? "object";
    const branch = value.items ?? child;
    const schemaRef = ref(branch);
    result.push({
      name,
      type,
      required: parent.required?.includes(key) ?? false,
      description: value.description ?? "",
      enum: value.enum ?? null,
      example: value.example ?? null,
      schemaRef,
      ...(value.format && { format: value.format }),
    });
    if (nested && (!schemaRef || !seen.includes(schemaRef)))
      result.push(
        ...fields(
          branch,
          schemas,
          true,
          name + ".",
          schemaRef ? [...seen, schemaRef] : seen,
        ),
      );
  }
  return result;
}

/** Build one operation using the schemas of its original documentation page. */
export function operation(
  op: ApiOperation,
  name: Name,
  page: Pages[number],
  description: string,
  method: string,
  path: string,
  schemas: Schemas,
) {
  const parameters = (location: string) =>
    (op.parameters ?? [])
      .filter((p) => p.in === location)
      .map((p) => ({
        name: p.name,
        type: p.schema?.type ?? "string",
        required: p.required ?? location === "path",
        description: p.description ?? "",
        enum: p.schema?.enum ?? null,
        default: p.schema?.default ?? null,
      }));
  const content = entries(op.requestBody?.content ?? {})[0];
  const schema = content?.[1].schema ?? {};
  const requestBody = content
    ? {
        contentType: content[0],
        schemaRef: ref(schema),
        required: resolve(schema, schemas).required ?? [],
        fields: fields(schema, schemas),
      }
    : null;
  const responses = entries(op.responses).map(([status, response]) => ({
    status,
    description: response.description,
    schemaRef: ref(Object.values(response.content ?? {})[0]?.schema),
  }));
  const queryParams = parameters("query");
  const pathParams = parameters("path").sort(
    (a, b) =>
      path.indexOf("{" + a.name + "}") - path.indexOf("{" + b.name + "}"),
  );
  const prose = description
    .split("\n")
    .find((line) => /^[\p{L}\d]/u.test(line));
  // Some list contracts omit offset and limit while the answer still carries
  // hasMore. Both signals enable `--all`; the sync reports the divergence.
  const pagination = {
    fromQuery: ["offset", "limit"].every((key) =>
      queryParams.some((p) => p.name === key),
    ),
    fromResponse: responseHasMore(
      responses.find((r) => r.status === "200")?.schemaRef ?? null,
      schemas,
    ),
  };
  return {
    pagination,
    id: op.operationId,
    ...name,
    title: page.title,
    method,
    path,
    summary:
      prose?.match(/^.*?[.!?](?=\s|$)/)?.[0] ??
      prose ??
      op.summary ??
      page.title,
    description,
    docUrl: page.url.replace(/\.md$/, ""),
    pathParams,
    queryParams,
    requestBody,
    responses,
    paginated: pagination.fromQuery || pagination.fromResponse,
    deprecated: op.deprecated ?? false,
    relatedGuides: [
      ...new Set(
        [
          ...description.matchAll(
            /\]\(https:\/\/docs\.asaas\.com\/docs\/([^)\s#?]+)/g,
          ),
        ].map((match) => decodeURIComponent(match[1]!).replace(/\.md$/, "")),
      ),
    ],
  };
}

export type Operation = ReturnType<typeof operation>;
