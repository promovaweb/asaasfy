/**
 * Offline documentation pages for the merge and sync tests.
 *
 * Each page mimics what the sync reads from docs.asaas.com: a title, prose
 * and a fenced OpenAPI definition. `documentation` also builds the two index
 * files the reader consumes.
 */
import { guideIndex, referenceIndex } from "../../scripts/sync/fetch";

export interface PageFixture {
  url: string;
  title: string;
  body: string;
  guide: boolean;
  ancestors: string[];
}

/** Build one OpenAPI definition with a single route. */
export function api(
  path: string,
  verb: string,
  operation: Record<string, unknown>,
  schemas: Record<string, unknown> = {},
) {
  return {
    openapi: "3.0.1",
    info: { version: "3.0.0", title: "Fixture" },
    tags: [{ name: "Clientes" }],
    paths: { [path]: { [verb]: operation } },
    components: { schemas },
  };
}

/** Build one reference page around a definition. */
export function page(
  title: string,
  file: string,
  definition?: object,
  description = "Descreve a operação.",
): PageFixture {
  const prose = `# ${title}\n\n${description}\n`;
  const block = definition
    ? `\n# OpenAPI definition\n\n\`\`\`json\n${JSON.stringify(definition, null, 2)}\n\`\`\`\n`
    : "";
  return {
    url: `https://docs.asaas.com/reference/${file}.md`,
    title,
    ancestors: [],
    guide: false,
    body: prose + block,
  };
}

/** Build one guide page. */
export function guide(title: string, slug: string): PageFixture {
  return {
    url: `https://docs.asaas.com/docs/${slug}.md`,
    title,
    guide: true,
    ancestors: ["Integração"],
    body: `# ${title}\n\nGuia de integração.\n\n[Documentação](https://docs.asaas.com/docs/${slug})\n`,
  };
}

function index(pages: PageFixture[]) {
  return pages.map((p) => `- [${p.title}](${p.url})`).join("\n");
}

/** Map every cache path the reader uses to the body it must return. */
export function documentation(pages: PageFixture[]) {
  const files: Record<string, string> = {
    [referenceIndex]: index(pages.filter((p) => !p.guide)),
    [guideIndex]: index(pages.filter((p) => p.guide)),
  };
  for (const p of pages) files[new URL(p.url).pathname] = p.body;
  return files;
}

/** Write the cache of a temporary project root. */
export async function cache(root: string, files: Record<string, string>) {
  for (const [path, body] of Object.entries(files))
    await Bun.write(root + "/.cache/asaas-docs" + path, body);
}
