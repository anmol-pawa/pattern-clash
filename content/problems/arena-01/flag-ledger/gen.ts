/**
 * Seeded inputs for Flag Ledger. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: flags asked about that never entered (including 0 when no ship flew 0),
 * the same flag asked several times in a row and far apart (a table that forgets answered flags), flags seen many times
 * (a "seen or not" set answers 1), negative and extreme flag numbers, and one-value arrays. The perf group pairs 10⁵
 * sightings with 10⁵ questions, so rescanning the log per question does 10¹⁰ steps.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const LIMIT = 1_000_000_000;
const MAX_N = 100_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

export interface LedgerCase {
  readonly sightings: readonly number[];
  readonly queries: readonly number[];
}

const toInput = ({ sightings, queries }: LedgerCase): string => `[${sightings.join(",")}]\n[${queries.join(",")}]`;

function randomList(rng: Rng, n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => rng.int(lo, hi));
}

/** A log in [lo, hi] and questions drawn from a slightly wider band, so some flags asked about never entered. */
function randomCase(rng: Rng, n: number, q: number, band: number): LedgerCase {
  const sightings = randomList(rng, n, -band, band);
  const wide = Math.min(LIMIT, band + Math.max(2, Math.floor(band / 4)));
  // Half the questions repeat a sighted flag, half are anywhere in the wider band.
  const queries = Array.from({ length: q }, () => (rng.int(0, 1) === 0 ? sightings[rng.int(0, n - 1)] : rng.int(-wide, wide)));
  return { sightings, queries };
}

/** The edge cases, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly LedgerCase[] = [
  { sightings: [4], queries: [4] }, // one sighting, asked once
  { sightings: [4], queries: [9] }, // one sighting, asked about a flag that never entered
  { sightings: [3, 1, 3], queries: [0] }, // flag 0 never entered
  { sightings: [0, 0, 5], queries: [0, 5, 0] }, // flag 0 really was flown, and is asked twice
  { sightings: [6, 6, 6, 6], queries: [6, 6, 6] }, // one flag, many sightings, asked three times in a row
  { sightings: [2, 7, 2, 7, 2], queries: [7, 3, 2, 7, 2] }, // repeats that are far apart, with a miss between
  { sightings: [-5, -5, -1], queries: [-5, -1, 1, 5] }, // negative flags; their positive twins never entered
  { sightings: [LIMIT, -LIMIT, LIMIT], queries: [-LIMIT, LIMIT, 0, LIMIT - 1] }, // the extremes
  { sightings: [8, 9, 10], queries: [11, 12, 13] }, // every question misses
  { sightings: [1, 2, 3, 4, 5], queries: [5, 4, 3, 2, 1] }, // every flag seen exactly once
];

export function cases(seed: number): Record<PackageGroup, LedgerCase[]> {
  const rng = new Rng((seed ^ 0x510e527f) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => randomCase(rng, rng.int(1, 10), rng.int(1, 8), 6)),
    edge: EDGE_CASES.map((c) => ({ sightings: [...c.sightings], queries: [...c.queries] })),
    // Narrow bands make repeats common; the last few use the full range, where most questions about new flags miss.
    random: Array.from({ length: 20 }, (_, i) => randomCase(rng, rng.int(10, 2000), rng.int(10, 2000), i < 16 ? rng.int(3, 60) : LIMIT)),
    perf: [randomCase(rng, MAX_N, MAX_N, 500), randomCase(rng, MAX_N, MAX_N, LIMIT)],
  };
}

/** The stated constraints: 1 ≤ n, q ≤ 100,000 and every flag within ±10⁹. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [log, asks] = inputLines(input, 2);
    intArrayIn(log, { min: 1, max: MAX_N }, { lo: -LIMIT, hi: LIMIT }, "sightings");
    intArrayIn(asks, { min: 1, max: MAX_N }, { lo: -LIMIT, hi: LIMIT }, "queries");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0x9b05688c) >>> 0);
    // A tiny band makes repeated flags, repeated questions and misses all common.
    return Array.from({ length: count }, () => toInput(randomCase(rng, rng.int(1, 12), rng.int(1, 8), 4)));
  },
};
