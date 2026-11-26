/** Extracts OpenAPI and normalizes the Markdown/MDX published by ReadMe. */
export interface Schema {
  $ref?: string;
  type?: string;
  format?: string;
  description?: string;
  example?: unknown;
  default?: unknown;
  enum?: unknown[];
  required?: string[];
  items?: Schema;
  properties?: Record<string, Schema>;
}
type Content = Record<string, { schema?: Schema }>;
export interface ApiOperation {
  operationId: string;
  summary?: string;
  deprecated?: boolean;
  parameters?: {
    name: string;
    in: string;
    description?: string;
    required?: boolean;
    schema?: Schema;
  }[];
  requestBody?: { content: Content };
  responses: Record<string, { description: string; content?: Content }>;
}
export interface Definition {
  openapi: string;
  info: { version: string; title: string };
  servers?: { url: string }[];
  paths: Record<string, Record<string, ApiOperation>>;
  tags?: { name: string }[];
  components?: {
    schemas?: Record<string, Schema>;
    securitySchemes?: Record<string, unknown>;
  };
  security?: unknown[];
}

function attribute(tag: string, name: string) {
  return new RegExp(`\\b` + name + `=["']([^"']*)["']`).exec(tag)?.[1] ?? "";
}

/** Convert ReadMe components, preserving examples and resolving relative destinations. */
export function markdown(input: string, url: string) {
  const code: string[] = [];
  const absolute = (href: string) =>
    new URL(
      href.replace(/^doc:/, "/docs/").replace(/^ref:/, "/reference/"),
      url,
    ).href;
  let text = input
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
    .replace(
      /^[ \t]*```[^\n]*\n[\s\S]*?^[ \t]*```[ \t]*$/gm,
      (value) => "\u0000" + (code.push(value) - 1) + "\u0000",
    )
    .replace(/^# (?:Sub pages|Sibling pages)\s*$[\s\S]*/m, "")
    .replace(
      /<HTMLBlock>\{\s*`([\s\S]*?)`\s*\}<\/HTMLBlock>/gi,
      (_, html: string) =>
        html
          .split("\n")
          .map((line) => line.trim())
          .join("\n"),
    )
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(
      /<(?:img|Image)\b[^>]*>/gi,
      (tag) =>
        "![" +
        (attribute(tag, "alt") || attribute(tag, "caption")) +
        "](" +
        absolute(attribute(tag, "src")) +
        ")",
    )
    .replace(
      /<Embed\b[^>]*\/>/gi,
      (tag) =>
        "[" +
        (attribute(tag, "title") || "Vídeo") +
        "](" +
        absolute(attribute(tag, "url") || attribute(tag, "href")) +
        ")",
    )
    .replace(
      /<(a|Anchor)\b([^>]*)>([\s\S]*?)<\/\1>/gi,
      (_, _tag, attrs, label: string) =>
        "[" + label.trim() + "](" + absolute(attribute(attrs, "href")) + ")",
    )
    .replace(
      /<Recipe\b[^>]*\/>/gi,
      (tag) =>
        "[" +
        attribute(tag, "title") +
        "](" +
        absolute("/recipes/" + attribute(tag, "slug")) +
        ")",
    )
    .replace(
      /<Tab\b[^>]*>/g,
      (tag) => "\n### " + attribute(tag, "title") + "\n",
    )
    .replace(/<\/?(?:Tabs?|div|p|details)\b[^>]*>/gi, "\n")
    .replace(/<\/?(?:summary|strong|b)>/gi, "**")
    .replace(/<br\s*\/?>/gi, "  \n")
    .replace(
      /<Callout\b([^>]*)>([\s\S]*?)<\/Callout>/gi,
      (_, attrs, body: string) => {
        const title = attribute(attrs, "title");
        const lines = body.trim().replace(/^ {2}/gm, "").split("\n");
        if (title) lines.unshift("**" + title + "**", "");
        return lines.map((line) => (line ? "> " + line : ">")).join("\n");
      },
    )
    .replace(
      /(\]\()([^\s)]+)(?=\s|\))/g,
      (_, start, href) => start + absolute(href),
    )
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text
    .replace(/^(> )?\u0000(\d+)\u0000/gm, (_, quote, n) =>
      code[Number(n)]!.split("\n")
        .map((line) => (quote || "") + line)
        .join("\n"),
    )
    .replace(/\u0000(\d+)\u0000/g, (_, n) => code[Number(n)]!);
}

/** Split a source page at its OpenAPI heading and reject malformed definitions. */
export function parsePage(body: string, url: string) {
  const heading = /^# OpenAPI definition[ \t]*\r?$/m.exec(body);
  const description = markdown(
    heading ? body.slice(0, heading.index) : body,
    url,
  );
  if (!heading) return { description, definition: null };
  const block = /^\s*```json\s*\n([\s\S]*?)\n```/.exec(
    body.slice(heading.index + heading[0].length),
  );
  if (!block) throw new Error("Missing OpenAPI JSON: " + url);
  const definition = JSON.parse(block[1]!) as Definition;
  if (!Object.keys(definition.paths ?? {}).length)
    throw new Error("Empty OpenAPI paths: " + url);
  return { description, definition };
}
