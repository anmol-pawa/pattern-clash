/**
 * Seeded inputs for Highest Reading. Expected outputs are never computed here: `npm run content:tests` runs the
 * reference on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: an all-negative log (a running best seeded at 0), a unique highest
 * reading in the last position (a loop that stops one early), and a single reading. One perf log rises steadily, so a
 * "does anyone beat me?" scan does about n²/2 comparisons.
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

const toInput = (readings: readonly number[]): string => `[${readings.join(",")}]`;

function randomLog(rng: Rng, n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => rng.int(lo, hi));
}

/** Strictly rising values spread across the full range. */
function risingLog(rng: Rng, n: number): number[] {
  const step = Math.floor((2 * LIMIT) / n);
  return Array.from({ length: n }, (_, i) => -LIMIT + i * step + rng.int(0, step - 1));
}

/** The edge logs, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_LOGS: readonly (readonly number[])[] = [
  [5], // a single reading
  [-LIMIT], // the smallest allowed value, alone
  [LIMIT], // the largest allowed value, alone
  [-7, -3, -12, -3], // every reading negative; the answer repeats
  [-9, -8, -5], // negative and rising: the answer is last
  [3, 1, 4, 1, 5, 2, 6, 11], // a unique highest reading in the last position
  [11, 6, 2, 5, 1, 4, 1, 3], // ... and in the first
  [4, 4, 4, 4], // all equal
  [-LIMIT, LIMIT, 0, -1, LIMIT - 1], // both extremes
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x6a09e667) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => randomLog(rng, rng.int(1, 8), -20, 20)),
    edge: EDGE_LOGS.map((log) => [...log]),
    random: Array.from({ length: 20 }, () => randomLog(rng, rng.int(10, 2000), -LIMIT, LIMIT)),
    perf: [risingLog(rng, MAX_N), randomLog(rng, MAX_N, -LIMIT, LIMIT)],
  };
}

/** The stated constraints: 1 ≤ n ≤ 100,000 and every reading within ±10⁹. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_N }, { lo: -LIMIT, hi: LIMIT }, "readings");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0xbb67ae85) >>> 0);
    // A narrow value band makes duplicates and all-negative logs common.
    return Array.from({ length: count }, () => toInput(randomLog(rng, rng.int(1, 12), -10, 10)));
  },
};
