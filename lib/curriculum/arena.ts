/** Pure helpers joining the A2Z index (content/a2z-index.json) with the shipped packages. */
import type { IndexRow } from "./summary";

/** The slice of a package's meta the arena views need. */
export interface PackageRef {
  slug: string;
  title: string;
  arena: number;
  difficulty: "easy" | "medium" | "hard";
  sheetRef: { sheetNo: readonly number[] };
}

export interface ArenaBattle {
  slug: string;
  title: string;
  difficulty: PackageRef["difficulty"];
  /** The first sheet row the package covers: battles are listed in sheet order. */
  sheetNo: number;
}

export interface ArenaView {
  arena: number;
  /** The A2Z step title, e.g. "Arrays". */
  name: string;
  /** Problem rows the arena holds in the index. */
  problems: number;
  battles: ArenaBattle[];
}

/** One arena's playable battles in sheet order, or null when the index has no such arena. */
export function arenaView(rows: readonly IndexRow[], packages: readonly PackageRef[], arena: number): ArenaView | null {
  const arenaRows = rows.filter((r) => r.arena === arena);
  if (arenaRows.length === 0) return null;
  const battles = packages
    .filter((p) => p.arena === arena)
    .map((p) => ({ slug: p.slug, title: p.title, difficulty: p.difficulty, sheetNo: Math.min(...p.sheetRef.sheetNo) }))
    .sort((a, b) => a.sheetNo - b.sheetNo || a.slug.localeCompare(b.slug));
  return {
    arena,
    name: arenaRows[0].stepTitle,
    problems: arenaRows.filter((r) => r.kind === "problem").length,
    battles,
  };
}

/**
 * Every arena that has at least one shipped battle, in arena order. Until the trophy road (ROADMAP P2.3) gates them,
 * an arena opens on the title screen as soon as its first package ships.
 */
export function openArenas(rows: readonly IndexRow[], packages: readonly PackageRef[]): ArenaView[] {
  const arenas = [...new Set(packages.map((p) => p.arena))].sort((a, b) => a - b);
  return arenas.flatMap((a) => {
    const view = arenaView(rows, packages, a);
    return view ? [view] : [];
  });
}

/**
 * Disagreements between the index and the packages. Empty when every row a package claims is a problem row in the
 * package's arena marked shipped with the package's slug, and every row carrying a slug is claimed by that package.
 */
export function indexMismatches(rows: readonly IndexRow[], packages: readonly PackageRef[]): string[] {
  const bySheet = new Map(rows.map((r) => [r.sheetNo, r]));
  const claims = new Map<number, string>();
  const problems: string[] = [];
  for (const p of packages) {
    for (const no of p.sheetRef.sheetNo) {
      const other = claims.get(no);
      if (other) problems.push(`row ${no} is claimed by both ${other} and ${p.slug}`);
      claims.set(no, p.slug);
      const row = bySheet.get(no);
      if (!row) {
        problems.push(`${p.slug} claims row ${no}, which is not in the index`);
        continue;
      }
      if (row.kind !== "problem") problems.push(`${p.slug} claims row ${no}, a ${row.kind} row`);
      if (row.arena !== p.arena) problems.push(`${p.slug} is in arena ${p.arena} but row ${no} is in arena ${row.arena}`);
      if (row.slug !== p.slug) problems.push(`row ${no} has slug ${String(row.slug)}, expected ${p.slug}`);
      if (row.status !== "shipped") problems.push(`row ${no} (${p.slug}) is ${row.status}, expected shipped`);
    }
  }
  for (const row of rows) {
    if (row.slug !== null && claims.get(row.sheetNo) !== row.slug) {
      problems.push(`row ${row.sheetNo} names ${row.slug}, but no package with that slug claims it`);
    }
    if (row.status === "shipped" && !claims.has(row.sheetNo)) problems.push(`row ${row.sheetNo} is shipped with no package`);
  }
  return problems;
}
