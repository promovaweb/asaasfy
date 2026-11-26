/**
 * `bun run skills:check` must cover the two skills shipped by the project as
 * well as the Termfy framework: frontmatter, relative links that resolve and
 * one generated reference per catalog group.
 */
import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSkills, frontmatter, relativeLinks } from "../scripts/check-skills";

const repository = join(import.meta.dir, "..");
const framework = readdirSync(join(repository, ".agents/skills")).filter((name) =>
  name.startsWith("termfy"),
);

interface Options {
  groups?: string[];
  extraGroupFile?: boolean;
  breakFrontmatter?: boolean;
  brokenLink?: boolean;
  dropApiGroup?: string;
  dropFrameworkSkill?: string;
}

async function fixture(options: Options = {}) {
  const groups = options.groups ?? ["customers"];
  const root = await mkdtemp(join(tmpdir(), "asaas-skills-"));
  const write = (path: string, body: string) => Bun.write(join(root, path), body);
  await write(
    "package.json",
    JSON.stringify({ version: "0.1.0", termfy: { bin: "asaasfy", starterKit: "0.14.0" } }),
  );
  const lock = Object.fromEntries(framework.map((name) => [name, { source: "promovaweb/termfy" }]));
  await write("skills-lock.json", JSON.stringify({ skills: lock }));
  for (const name of framework)
    if (name !== options.dropFrameworkSkill) {
      await write(`.agents/skills/${name}/SKILL.md`, `---\nname: ${name}\ndescription: Teste.\n---\n\n# ${name}\n`);
      await write(`.agents/skills/${name}/references/README.md`, "# Referências\n");
    }
  await write("spec/catalog.json", JSON.stringify({ groups: groups.map((slug) => ({ slug })) }));
  await write(
    "skills/asaasfy/SKILL.md",
    `---\nname: asaasfy\ndescription: Opera o Asaas.\n---\n\n# Asaasfy\n\n- [CLI](references/cli.md)\n` +
      (options.brokenLink ? "- [Sumiu](references/sumiu.md)\n" : ""),
  );
  await write("skills/asaasfy/references/cli.md", "# CLI\n");
  for (const group of groups)
    if (group !== options.dropApiGroup)
      await write(`skills/asaasfy/references/api/${group}.md`, `# ${group}\n\n- [CLI](../cli.md)\n`);
  if (options.extraGroupFile)
    await write("skills/asaasfy/references/api/removido.md", "# removido\n");
  await write(
    "skills/asaasfy-sync/SKILL.md",
    options.breakFrontmatter
      ? "---\nname: asaasfy-sync\n---\n\n# Sincronizar\n"
      : "---\nname: asaasfy-sync\ndescription: Sincroniza o catálogo.\n---\n\n# Sincronizar\n",
  );
  return root;
}

test("the project skills pass when frontmatter, links and references are in place", async () => {
  const root = await fixture();
  try {
    const report = checkSkills(root);
    expect(report.errors).toEqual([]);
    expect(report.warnings).toEqual([]);
    expect(report.reinstall).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a skill without description fails the check", async () => {
  const root = await fixture({ breakFrontmatter: true });
  try {
    const report = checkSkills(root);
    expect(report.errors).toContain(
      "skills/asaasfy-sync/SKILL.md has no description in the frontmatter",
    );
    // A project skill problem never asks for a framework reinstall.
    expect(report.reinstall).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a relative link that does not resolve fails the check", async () => {
  const root = await fixture({ brokenLink: true });
  try {
    expect(checkSkills(root).errors).toContain(
      "skills/asaasfy/SKILL.md links to missing references/sumiu.md",
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a catalog group without generated reference fails the check", async () => {
  const root = await fixture({ groups: ["customers", "payments"], dropApiGroup: "payments" });
  try {
    expect(checkSkills(root).errors).toContain(
      "skills/asaasfy/references/api/payments.md missing. Run: bun run sync:asaas",
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a reference for a group that no longer exists is a warning", async () => {
  const root = await fixture({ extraGroupFile: true });
  try {
    const report = checkSkills(root);
    expect(report.errors).toEqual([]);
    expect(report.warnings).toContain(
      "skills/asaasfy/references/api/removido.md has no matching catalog group",
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a missing framework skill asks for the reinstall", async () => {
  const missing = framework[0]!;
  const root = await fixture({ dropFrameworkSkill: missing });
  try {
    const report = checkSkills(root);
    expect(report.errors).toContain(`.agents/skills/${missing}/SKILL.md missing`);
    expect(report.reinstall).toBe(true);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("the overview embedded in the binary has no template placeholder", () => {
  // Spec 0008, finding 24: the tree documentation must read as the product,
  // not as the starter kit. The binary still resolves the placeholders of the
  // other files, so this one is materialized for whoever reads the repository.
  const overview = readFileSync(join(repository, "docs/README.md"), "utf8");
  expect(overview).not.toContain("{{");
  expect(overview).toContain("# Documentação do Asaasfy");
  expect(overview).toContain("~/.asaasfy/credentials.json");
});

test("frontmatter and relative link helpers read what the check needs", () => {
  expect(frontmatter("---\nname: asaasfy\ndescription: Opera o Asaas.\n---\n\n# T\n")).toEqual({
    name: "asaasfy",
    description: "Opera o Asaas.",
  });
  expect(frontmatter("# sem frontmatter")).toBeNull();
  expect(
    relativeLinks(
      "[a](references/cli.md) [b](https://example.test) [c](#ancora) [d](api/payments.md#secao)",
    ),
  ).toEqual(["references/cli.md", "api/payments.md"]);
});
