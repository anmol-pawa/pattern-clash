/**
 * Every package under content/problems as a battle problem (GDD §6). Server code and tests only: client components
 * receive one problem as a prop, so the generated table of statements never ships in the battle bundle.
 */
import type { PackageRef } from "@/lib/curriculum/arena";
import type { StageProblem } from "@/lib/stages/types";
import { PACKAGES } from "./generated/packages";
import { buildProblems } from "./load";

let problems: ReadonlyMap<string, StageProblem> | null = null;
const all = (): ReadonlyMap<string, StageProblem> => (problems ??= buildProblems(PACKAGES));

export function problemSlugs(): string[] {
  return [...all().keys()];
}

export function getProblem(slug: string): StageProblem | undefined {
  return all().get(slug);
}

/** Every package's listing fields (title, arena, difficulty, sheet rows) for arena pickers and index checks. */
export function packageRefs(): PackageRef[] {
  return PACKAGES.map(({ meta }) => ({
    slug: meta.slug,
    title: meta.title,
    arena: meta.arena,
    difficulty: meta.difficulty,
    sheetRef: { sheetNo: meta.sheetRef.sheetNo },
  }));
}
