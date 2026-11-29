/**
 * A package's hidden tests for the battle judge. tests.json stores small inputs inline and large ones only as a
 * sha256 (schema.ts INLINE_INPUT_MAX); those are regenerated from gen.ts at the stored seed and must hash to the
 * stored value, so a generator that drifted from tests.json can never judge against the wrong input.
 */
import type { HiddenGroup } from "@/lib/battle/types";
import type { TestCase } from "@/lib/judge/verdict";
import { PACKAGE_GROUPS, testsSchema, type PackageGenerator } from "./schema";

export const HIDDEN_GROUPS: readonly HiddenGroup[] = PACKAGE_GROUPS;

export interface HiddenTests {
  group: HiddenGroup;
  tests: TestCase[];
}

/** What the generated `TEST_LOADERS` return for a slug: tests.json (unparsed) and the package's generator. */
export type TestLoader = () => Promise<{ tests: unknown; generator: PackageGenerator }>;

export async function sha256Hex(s: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function resolveHiddenTests(rawTests: unknown, generator: PackageGenerator): Promise<HiddenTests[]> {
  const stored = testsSchema.parse(rawTests);
  let generated: Record<HiddenGroup, string[]> | null = null;
  const out: HiddenTests[] = [];
  for (const group of HIDDEN_GROUPS) {
    const tests: TestCase[] = [];
    for (const [i, t] of stored.groups[group].entries()) {
      if ("input" in t) {
        tests.push({ group, input: t.input, expected: t.expected });
        continue;
      }
      generated ??= generator.generate(stored.seed);
      const input = generated[group]?.[i];
      if (input === undefined) throw new Error(`hidden ${group} test ${i + 1}: gen.ts produced no input`);
      if ((await sha256Hex(input)) !== t.inputSha256) throw new Error(`hidden ${group} test ${i + 1}: gen.ts input does not match tests.json`);
      tests.push({ group, input, expected: t.expected });
    }
    out.push({ group, tests });
  }
  return out;
}

/** Loads one package's hidden tests through the generated lazy loaders (client side, only when the judge runs). */
export async function loadHiddenTests(slug: string, loaders: Readonly<Record<string, TestLoader>>): Promise<HiddenTests[]> {
  if (!Object.hasOwn(loaders, slug)) return [];
  const { tests, generator } = await loaders[slug]();
  return resolveHiddenTests(tests, generator);
}
