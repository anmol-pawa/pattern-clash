/**
 * Seeded inputs for Second Summit. Expected outputs are never computed here: `npm run content:tests` runs the
 * reference on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: a repeated highest height (a tie allowed into second place), a rising
 * log (the old top never dropping to second), the highest height first (silver seeded from peaks[0]), a silver height
 * of 0 (a sentinel mixed up with a real height) and logs with no silver at all. Perf includes a 100,000-entry log of
 * one height, where a "who is above me?" scan cannot stop early.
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

const toInput = (peaks: readonly number[]): string => `[${peaks.join(",")}]`;

function randomLog(rng: Rng, n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => rng.int(lo, hi));
}

/** Strictly rising heights spread across the full range. */
function risingLog(rng: Rng, n: number): number[] {
  const step = Math.floor(LIMIT / n);
  return Array.from({ length: n }, (_, i) => i * step + rng.int(0, step - 1));
}

/** The edge logs, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_LOGS: readonly (readonly number[])[] = [
  [5], // a single height: no silver
  [7, 7, 7, 7], // all equal: no silver
  [0, 0], // all equal at the lowest height
  [0, 3], // the silver height is 0, a real height and not "none"
  [3, 0], // ... with the top first
  [9, 9, 4, 9], // the top repeats around the answer
  [1, 2, 3, 4, 5, 6], // rising: every new top pushes the old one down
  [10, 1, 2, 3], // the top comes first
  [3, 10, 10, 1, 10], // the top repeats after the answer
  [LIMIT, 0, LIMIT - 1], // both extremes
  [0, LIMIT], // the widest gap
  [8, 8, 8, 2, 8, 8], // one height below a crowd of tops
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => randomLog(rng, rng.int(1, 8), 0, 20)),
    edge: EDGE_LOGS.map((log) => [...log]),
    // Mixed value bands: narrow bands make repeated tops and all-equal logs common.
    random: Array.from({ length: 20 }, (_, i) => randomLog(rng, rng.int(2, 2000), 0, i % 3 === 0 ? 3 : i % 3 === 1 ? 1000 : LIMIT)),
    perf: [
      Array.from({ length: MAX_N }, () => LIMIT), // one height: no early exit for an all-pairs scan
      risingLog(rng, MAX_N),
      randomLog(rng, MAX_N, 0, LIMIT),
      randomLog(rng, MAX_N, LIMIT - 1, LIMIT), // two heights, both crowded
    ],
  };
}

/** The stated constraints: 1 ≤ n ≤ 100,000 and every height within 0..10⁹. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_N }, { lo: 0, hi: LIMIT }, "peaks");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0xa54ff53a) >>> 0);
    // A narrow band makes ties at the top, zeros and single-height logs common.
    return Array.from({ length: count }, () => toInput(randomLog(rng, rng.int(1, 12), 0, 6)));
  },
};
