/** Formats generated reference pages and command tables in Brazilian Portuguese. */
import type { merge } from "./merge";
type Model = ReturnType<typeof merge>;
const base = "skills/asaasfy/references";
const yes = (value: boolean) => (value ? "sim" : "não");
const code = (value: string) => "`" + value + "`";

function cell(value: unknown) {
  if (value == null || value === "") return "—";
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
}
function table(headers: string[], rows: unknown[][]) {
  if (!rows.length) return "Nenhum.";
  return [headers, headers.map(() => "---"), ...rows]
    .map((row) => "| " + row.map(cell).join(" | ") + " |")
    .join("\n");
}

function section(text: string, depth: number) {
  let fenced = false;
  return text.replace(/^([ \t]*```.*|#{1,6} .*)$/gm, (line) => {
    if (line.trimStart().startsWith("```")) {
      fenced = !fenced;
      return line;
    }
    return fenced
      ? line
      : line.replace(/^#+/, (h) => "#".repeat(Math.min(6, h.length + depth)));
  });
}

/** Render all managed Markdown outputs, using dotted names for nested body fields. */
export function render(model: Model) {
  const { catalog, guides } = model;
  const files = new Map<string, string>();
  const guideLinks = new Map(guides.map((g) => [g.slug, g.title]));
  const commandRows = [];
  const index = ["# Referência da API"];
  for (const group of catalog.groups) {
    index.push("- [" + group.title + "](" + group.slug + ".md)");
    const doc = [
      "# " + group.title,
      section(group.description.replace(/^# [^\n]*\n*/, ""), 1),
    ];
    for (const op of catalog.operations.filter((o) => o.group === group.slug)) {
      const cli = code("asaasfy " + group.slug + " " + op.command);
      commandRows.push([
        cli,
        op.method,
        code(op.path),
        op.summary,
        yes(op.confirm),
      ]);
      doc.push(
        "## " + op.title,
        cli + " · " + code(op.method + " " + op.path),
        "Tool MCP " +
          code("asaas_" + group.slug.replaceAll("-", "_")) +
          " com " +
          code('operation: "' + op.command + '"') +
          ".",
        ...(op.confirm
          ? [
              "**Exige confirmação.** Use " +
                code("--yes") +
                " no CLI ou " +
                code("confirm: true") +
                " no MCP.",
            ]
          : []),
        section(op.description.replace(/^# [^\n]*\n*/, ""), 2),
      );
      for (const [label, params] of [
        ["Parâmetros de path", op.pathParams],
        ["Parâmetros de query", op.queryParams],
      ] as const)
        doc.push(
          "### " + label,
          table(
            ["Nome", "Tipo", "Obrigatório", "Descrição", "Enum", "Padrão"],
            params.map((p) => [
              code(p.name),
              p.type,
              yes(p.required),
              p.description,
              p.enum,
              p.default,
            ]),
          ),
        );
      doc.push(
        "### Corpo",
        ...(op.requestBody ? [code(op.requestBody.contentType)] : []),
        table(
          ["Campo", "Tipo", "Obrigatório", "Descrição", "Enum", "Exemplo"],
          (model.bodyFields.get(op.id) ?? []).map((f) => [
            code(f.name),
            f.format ? f.type + " (" + f.format + ")" : f.type,
            yes(f.required),
            f.description,
            f.enum,
            f.example,
          ]),
        ),
      );
      doc.push(
        "### Respostas",
        table(
          ["Status", "Descrição", "Schema"],
          op.responses.map((r) => [r.status, r.description, r.schemaRef]),
        ),
      );
      if (op.relatedGuides.length)
        doc.push(
          "### Guias relacionados",
          op.relatedGuides
            .map((slug) =>
              guideLinks.has(slug)
                ? "- [" + guideLinks.get(slug) + "](../guias/" + slug + ".md)"
                : "- [" +
                  slug +
                  "](https://docs.asaas.com/docs/" +
                  encodeURIComponent(slug) +
                  ")",
            )
            .join("\n"),
        );
      doc.push("[Documentação oficial](" + op.docUrl + ")");
    }
    files.set(
      base + "/api/" + group.slug + ".md",
      doc.filter(Boolean).join("\n\n") + "\n",
    );
  }
  files.set(
    base + "/api/README.md",
    index.shift() + "\n\n" + index.join("\n") + "\n",
  );
  files.set(
    "docs/asaas-commands.md",
    "# Commands da API Asaas\n\n" +
      table(
        ["Command", "Método", "Path", "Descrição", "Exige confirmação"],
        commandRows,
      ) +
      "\n\n## Aliases preservados\n\n" +
      "O Asaas publica algumas rotas em duas páginas. O catálogo mantém uma\n" +
      "operação canônica por rota (método e path) e registra o id antigo e o\n" +
      "command antigo em `aliases`, para que o histórico de quem já usa o\n" +
      "catálogo continue rastreável.\n\n" +
      table(
        ["Id antigo", "Command antigo", "Operação canônica"],
        Object.entries(catalog.aliases).map(([retired, alias]) => [
          code(retired),
          alias.command ? code("asaasfy " + alias.group + " " + alias.command) : "—",
          code("asaasfy " + alias.group + " " + catalog.operations.find((o) => o.id === alias.id)?.command) +
            " (" +
            code(alias.id) +
            ")",
        ]),
      ) +
      "\n",
  );
  const guideRows = [];
  for (const guide of guides) {
    files.set(
      base + "/guias/" + guide.slug + ".md",
      guide.description + "\n\n[Documentação oficial](" + guide.docUrl + ")\n",
    );
    guideRows.push([
      guide.section,
      "[" + guide.title + "](" + guide.slug + ".md)",
    ]);
  }
  files.set(
    base + "/guias/README.md",
    "# Guias do Asaas\n\n" + table(["Seção", "Guia"], guideRows) + "\n",
  );
  return files;
}
