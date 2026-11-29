/** Test helpers: shipped packages, loaded exactly as the battle loads them. */
import type { StageProblem } from "@/lib/stages/types";
import { TEST_LOADERS } from "./generated/testLoaders";
import { loadHiddenTests, type HiddenTests } from "./hiddenTests";
import { getProblem } from "./problems";

export function problemOrThrow(slug: string): StageProblem {
  const p = getProblem(slug);
  if (!p) throw new Error(`no package "${slug}" in the generated registry`);
  return p;
}

export function packageHiddenTests(slug: string): Promise<HiddenTests[]> {
  return loadHiddenTests(slug, TEST_LOADERS);
}
