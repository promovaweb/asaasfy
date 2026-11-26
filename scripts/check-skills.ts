/**
 * Checks the skills installed in the project.
 *
 * Two groups are verified. The Termfy framework skills in `.agents/skills/`
 * come from `bun run skills:install` and are recorded in `skills-lock.json`;
 * a missing or renamed one fails the check so `bun run validate` reminds you
 * to reinstall. The project skills in `skills/` are shipped by this
 * repository: their frontmatter must declare a name and a description, every
 * relative link must resolve, and the generated `references/api/` pages must
 * cover every group of the catalog embedded in the binary.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const expected = [
  "termfy", "termfy-init", "termfy-brand", "termfy-clispec", "termfy-spec", "termfy-api-import", "termfy-config", "termfy-api", "termfy-database",
  "termfy-cli", "termfy-command-set", "termfy-mcp", "termfy-tui", "termfy-test", "termfy-review", "termfy-docs",
  "termfy-release", "termfy-mcp-client",
];

/** Project skills shipped by this repository, in installation order. */
export const projectSkills = ["asaasfy", "asaasfy-sync"];

export interface SkillReport {
  errors: string[];
  warnings: string[];
  /** True when the failure needs `bun run skills:install`. */
  reinstall: boolean;
  source: string;
}

function exists(path: string) {
  return existsSync(path);
}

/** Read the `key: value` pairs of a Markdown frontmatter block. */
export function frontmatter(text: string) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!block) return null;
  const fields: Record<string, string> = {};
  for (const line of block[1]!.split(/\r?\n/)) {
    const pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (pair) fields[pair[1]!] = pair[2]!.trim().replace(/^["']|["']$/g, "");
  }
  return fields;
}

/** List relative Markdown links of a file, without anchors or external URLs. */
export function relativeLinks(text: string) {
  const links: string[] = [];
  for (const match of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const target = match[1]!;
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("#")) continue;
    links.push(target.split("#")[0]!);
  }
  return links.filter(Boolean);
}

function markdownFiles(directory: string): string[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".md")) files.push(path);
    }
  };
  if (exists(directory)) walk(directory);
  return files;
}

function checkFramework(root: string, report: SkillReport) {
  let lock: { skills?: Record<string, { source?: string }> } = {};
  try {
    lock = JSON.parse(readFileSync(join(root, "skills-lock.json"), "utf8"));
  } catch {
    report.errors.push("skills-lock.json missing or invalid. Run: bun run skills:install");
    report.reinstall = true;
  }
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
    version: string;
    termfy?: { bin?: string; starterKit?: string };
  };
  // The template compares with its own version; a derived project uses the
  // starter kit version recorded by scripts/init.ts.
  const kitVersion = pkg.termfy?.bin === "termfy" ? pkg.version : pkg.termfy?.starterKit;
  const toNumber = (v: string) => v.split(".").map(Number).reduce((total, part) => total * 1000 + part, 0);
  for (const name of expected) {
    const display = join(".agents", "skills", name);
    const dir = join(root, display);
    const skillFile = join(dir, "SKILL.md");
    if (!exists(skillFile)) {
      report.errors.push(`${display}/SKILL.md missing`);
      report.reinstall = true;
    }
    if (!exists(join(dir, "references"))) {
      report.errors.push(`${display}/references missing`);
      report.reinstall = true;
    }
    if (!lock.skills?.[name]) {
      report.errors.push(`${name} not recorded in skills-lock.json`);
      report.reinstall = true;
    }
    if (exists(skillFile)) {
      // Skills declare "Starter kit a partir da vX.Y.Z" in their Compatibility section.
      const match = /Starter kit a partir da v(\d+\.\d+\.\d+)/.exec(readFileSync(skillFile, "utf8"));
      if (match && kitVersion && toNumber(match[1]!) > toNumber(kitVersion)) {
        report.warnings.push(`${name} needs starter kit ${match[1]} or later; this project came from ${kitVersion}. Compare src/ with the starter kit before relying on the skill.`);
      }
    }
  }
  // A renamed or removed framework skill stays behind after `npx skills add`.
  const installed = exists(join(root, ".agents", "skills")) ? readdirSync(join(root, ".agents", "skills")).filter((name) => name.startsWith("termfy")) : [];
  const recorded = Object.keys(lock.skills ?? {}).filter((name) => name.startsWith("termfy"));
  for (const name of new Set([...installed, ...recorded])) {
    if (!expected.includes(name)) {
      report.errors.push(`${name} is no longer a Termfy skill; remove .agents/skills/${name}, .claude/skills/${name} and its skills-lock.json entry`);
      report.reinstall = true;
    }
  }
  report.source = lock.skills?.[expected[0]!]?.source ?? "unknown source";
}

/** Groups of the catalog embedded in the binary, read from the generated file. */
function catalogGroups(root: string, report: SkillReport) {
  try {
    const catalog = JSON.parse(readFileSync(join(root, "spec/catalog.json"), "utf8")) as {
      groups?: { slug: string }[];
    };
    return (catalog.groups ?? []).map((group) => group.slug);
  } catch {
    report.errors.push("spec/catalog.json missing or invalid. Run: bun run sync:asaas");
    return [];
  }
}

function checkProject(root: string, report: SkillReport) {
  const groups = catalogGroups(root, report);
  for (const name of projectSkills) {
    const dir = join(root, "skills", name);
    const skillFile = join(dir, "SKILL.md");
    if (!exists(skillFile)) {
      report.errors.push(`skills/${name}/SKILL.md missing`);
      continue;
    }
    const text = readFileSync(skillFile, "utf8");
    const fields = frontmatter(text);
    if (!fields) report.errors.push(`skills/${name}/SKILL.md has no frontmatter`);
    else {
      if (fields.name !== name)
        report.errors.push(`skills/${name}/SKILL.md declares name "${fields.name ?? ""}"; expected "${name}"`);
      if (!fields.description)
        report.errors.push(`skills/${name}/SKILL.md has no description in the frontmatter`);
    }
    for (const file of [skillFile, ...markdownFiles(join(dir, "references"))]) {
      const body = readFileSync(file, "utf8");
      for (const link of relativeLinks(body)) {
        const target = resolve(dirname(file), link);
        if (!exists(target))
          report.errors.push(`${relative(root, file)} links to missing ${link}`);
      }
    }
  }
  const api = join(root, "skills", "asaasfy", "references", "api");
  for (const group of groups)
    if (!exists(join(api, group + ".md")))
      report.errors.push(`skills/asaasfy/references/api/${group}.md missing. Run: bun run sync:asaas`);
  if (exists(api) && groups.length)
    for (const file of readdirSync(api).filter((name) => name.endsWith(".md") && name !== "README.md"))
      if (!groups.includes(file.replace(/\.md$/, "")))
        report.warnings.push(`skills/asaasfy/references/api/${file} has no matching catalog group`);
}

/** Run every skill check against a project root. */
export function checkSkills(root = process.cwd()): SkillReport {
  const report: SkillReport = { errors: [], warnings: [], reinstall: false, source: "unknown source" };
  checkFramework(root, report);
  checkProject(root, report);
  return report;
}

if (import.meta.main) {
  const report = checkSkills();
  for (const w of report.warnings) console.warn(`! ${w}`);
  if (report.errors.length) {
    for (const e of report.errors) console.error(`✗ ${e}`);
    if (report.reinstall) console.error("Reinstall with: bun run skills:install");
    process.exit(1);
  }
  console.log(`✓ ${expected.length} Termfy skills installed (${report.source})`);
  console.log(`✓ ${projectSkills.length} project skills checked (${projectSkills.join(", ")})`);
}
