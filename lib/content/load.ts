/**
 * Turns problem packages (GDD §6) into the problems the battle plays. Every package is parsed through the v1 zod
 * schemas, so a malformed package fails the build and the tests rather than a battle.
 */
import type { StageProblem } from "@/lib/stages/types";
import { componentsSchema, followupsSchema, metaSchema, type PackageMeta } from "./schema";

/** One package as the generated registry holds it (JSON files are untyped until parsed). */
export interface RawPackage {
  /** `arena-NN/<slug>` under content/problems. */
  dir: string;
  meta: PackageMeta;
  components: unknown;
  followups: unknown;
  problemMd: string;
  explainMd: string;
}

/** problem.md is `# Title`, a blank line, then paragraphs. The verifier checks the title line matches meta.title. */
export function statementParagraphs(problemMd: string): string[] {
  const lines = problemMd.replace(/\r\n/g, "\n").split("\n");
  const body = lines[0]?.startsWith("# ") ? lines.slice(1) : lines;
  return body
    .join("\n")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter((p) => p.length > 0);
}

export function toStageProblem(raw: RawPackage): StageProblem {
  const meta = metaSchema.parse(raw.meta);
  const dirSlug = raw.dir.slice(raw.dir.indexOf("/") + 1);
  if (meta.slug !== dirSlug) throw new Error(`package ${raw.dir}: meta.slug is "${meta.slug}"`);
  const { tiers } = componentsSchema.parse(raw.components);
  const followups = followupsSchema.parse(raw.followups);
  const statement = statementParagraphs(raw.problemMd);
  if (statement.length === 0) throw new Error(`package ${raw.dir}: problem.md has no statement`);
  // The battle renders backtick pairs as code; an unmatched one would turn the rest of a paragraph into code.
  const odd = statement.findIndex((p) => (p.match(/`/g)?.length ?? 0) % 2 === 1);
  if (odd >= 0) throw new Error(`package ${raw.dir}: problem.md paragraph ${odd + 1} has an unmatched backtick`);
  return {
    slug: meta.slug,
    title: meta.title,
    statement,
    constraints: meta.constraints,
    samples: meta.samples,
    driver: meta.driver,
    pattern: meta.patterns[0],
    deck: meta.battle.deck,
    threats: meta.battle.threats,
    brute: meta.battle.brute,
    components: tiers.optimal,
    complexity: meta.battle.complexity,
    explanation: raw.explainMd.trim(),
    followups: followups.map((f) => ({
      prompt: f.twist,
      options: f.options,
      answer: f.answer,
      note: `${f.newApproach}: ${f.newComplexity}.`,
    })),
  };
}

/** Slug → problem, rejecting duplicate slugs across arenas. */
export function buildProblems(raws: readonly RawPackage[]): ReadonlyMap<string, StageProblem> {
  const map = new Map<string, StageProblem>();
  for (const raw of raws) {
    const p = toStageProblem(raw);
    if (map.has(p.slug)) throw new Error(`duplicate package slug "${p.slug}"`);
    map.set(p.slug, p);
  }
  return map;
}
