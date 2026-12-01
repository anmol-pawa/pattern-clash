/**
 * Problem package format v1 (GDD §6, CURR §4). These schemas are the single definition of what a package holds; the
 * verifier (`scripts/content/verify.ts`) and, from P1.4b, the battle loader both parse through them.
 */
import { z } from "zod";
import type { UnitKind } from "@/lib/battle/types";

const HIDDEN_GROUPS = ["basic", "edge", "random", "perf"] as const;
export type PackageGroup = (typeof HIDDEN_GROUPS)[number];
export const PACKAGE_GROUPS: readonly PackageGroup[] = HIDDEN_GROUPS;

const text = z.string().trim().min(1);
/** Every threat kind the sim and renderer know (lib/battle/types.ts); the type check keeps the two lists in step. */
const UNIT_KIND_IDS = ["void", "twin", "subzero", "juggernaut", "overflow", "deepdiver"] as const satisfies readonly UnitKind[];
type MissingKind = Exclude<UnitKind, (typeof UNIT_KIND_IDS)[number]>;
const ALL_KINDS_LISTED: MissingKind extends never ? true : false = true;
void ALL_KINDS_LISTED;

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "kebab-case slug");

/** A multiple-choice question; `answer` indexes `options`. */
export const choiceSchema = z
  .object({ prompt: text, options: z.array(text).min(2), answer: z.number().int().min(0) })
  .refine((c) => c.answer < c.options.length, { message: "answer is out of range of options" });
export type PackageChoice = z.infer<typeof choiceSchema>;

const paramSchema = z.object({ type: text, name: text });
/** Mirrors `FunctionSpec` in lib/judge/harness/driver.ts (design problems arrive with a later format version). */
const driverSchema = z.object({
  kind: z.literal("function"),
  name: text,
  returns: text,
  params: z.array(paramSchema).min(1),
  outParam: text.optional(),
});

const verdictSchema = z.enum(["WA", "TLE", "RE"]);
export type ExpectedFailure = z.infer<typeof verdictSchema>;

export const metaSchema = z.object({
  formatVersion: z.literal(1),
  slug,
  title: text,
  arena: z.number().int().min(1).max(18),
  difficulty: z.enum(["easy", "medium", "hard"]),
  /** Card ids; the first one is the card that cracks the problem in Scout. */
  patterns: z.array(slug).min(1),
  /** Pointers to well-known equivalents; titles and URLs only, never their text. */
  similar: z.array(z.object({ name: text, url: z.url() })),
  sheetRef: z.object({ sheetNo: z.array(z.number().int().min(1)).min(1), step: z.number().int().min(1).max(18) }),
  limits: z.object({ timeMs: z.number().int().positive() }),
  driver: driverSchema,
  constraints: z.array(text).min(1),
  /** `input` is display form (`nums = [1, 2], target = 3`); the verifier checks each `output` against the reference. */
  samples: z.array(z.object({ input: text, output: text, note: text.optional() })).min(1),
  /** Every file under wrong/ and how it must fail (at least one hidden test with that verdict). */
  wrong: z.record(z.string().regex(/^[a-z0-9-]+\.cpp$/), verdictSchema),
  battle: z.object({
    deck: z.array(z.object({ id: slug, cost: z.number().int().min(1).max(10) })).min(4),
    threats: z.array(
      z.object({
        id: slug,
        kind: z.enum(UNIT_KIND_IDS),
        lane: z.enum(["left", "right"]),
        spawnAtSec: z.number().min(0),
        counter: text,
      }),
    ),
    brute: choiceSchema.and(z.object({ note: text })),
    complexity: z.object({ time: choiceSchema, space: choiceSchema, derivation: choiceSchema }),
  }),
});
export type PackageMeta = z.infer<typeof metaSchema>;

export const MAX_COMPONENT_LINES = 6;

export const componentSchema = z.object({
  id: slug,
  title: text,
  lines: z.array(z.string()).min(1).max(MAX_COMPONENT_LINES),
  /** Edge-guard components must be placed cleanly for the edge hidden group to pass in battle. */
  edge: z.boolean(),
  why: choiceSchema,
  mistake: text,
});
export type PackageComponent = z.infer<typeof componentSchema>;

const tier = z.array(componentSchema).min(1);
export const componentsSchema = z.object({ tiers: z.object({ brute: tier.optional(), better: tier.optional(), optimal: tier }) });
export type PackageComponents = z.infer<typeof componentsSchema>;

export const recognitionSchema = z.object({
  cues: z.array(text).min(1),
  misleadingCues: z.array(text),
  cards: z.array(slug).min(1),
  threats: z.array(text),
});

export const followupSchema = z
  .object({
    twist: text,
    changedConstraint: text,
    newApproach: text,
    newComplexity: text,
    variantSlug: slug.optional(),
    options: z.array(text).min(2),
    answer: z.number().int().min(0),
  })
  .refine((f) => f.answer < f.options.length, { message: "answer is out of range of options" });
export const followupsSchema = z.array(followupSchema).min(1);
export type PackageFollowup = z.infer<typeof followupSchema>;

/**
 * Inputs longer than this are not stored: tests.json keeps their sha256 and the loader regenerates them from gen.ts
 * with the stored seed. That keeps a perf group of 10⁵ values from adding megabytes to a phone download.
 */
export const INLINE_INPUT_MAX = 4096;
const testSchema = z.union([
  z.object({ input: z.string().max(INLINE_INPUT_MAX), expected: z.string() }),
  z.object({ inputSha256: z.string().regex(/^[0-9a-f]{64}$/), expected: z.string() }),
]);
export type StoredTest = z.infer<typeof testSchema>;
const groupTests = z.array(testSchema).min(1);
export const testsSchema = z.object({
  formatVersion: z.literal(1),
  seed: z.number().int().min(0),
  groups: z.object({ basic: groupTests, edge: groupTests, random: groupTests, perf: groupTests }),
});
export type PackageTests = z.infer<typeof testsSchema>;

/** What a package's `gen.ts` exports. Inputs are harness text (one LC literal per parameter, one per line). */
export interface PackageGenerator {
  /** The hidden tests, by group. The same seed must give the same inputs. */
  generate(seed: number): Record<PackageGroup, string[]>;
  /** Small random inputs for reference-vs-brute stress testing. */
  stress(seed: number, count: number): string[];
  /**
   * Checks one harness input against the stated constraints (sizes, value ranges, promises such as "exactly one
   * answer"). Returns null when it holds, or what is wrong. `content:verify` runs it on every generated input, so a
   * generator regression cannot slip an input past the statement unseen.
   */
  validate(input: string): string | null;
}

/** Files every package must have (wrong/*.cpp is checked separately). */
export const REQUIRED_FILES = [
  "problem.md",
  "meta.ts",
  "solution.cpp",
  "brute.cpp",
  "gen.ts",
  "tests.json",
  "hints.md",
  "editorial.md",
  "components.json",
  "recognition.json",
  "followups.json",
  "explain.md",
] as const;
