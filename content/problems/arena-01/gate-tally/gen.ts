/**
 * Seeded inputs for Gate Tally. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: ties whose first-seen id is the larger one (a "first to reach the count
 * wins" tie-break), logs with no id 0 (a quietest count seeded at 0 reports the made-up id 0), negative ids, and a
 * single pass. One perf log has every id distinct, so recounting each id with a full scan does n² = 10¹⁰ steps.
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

const toInput = (passes: readonly number[]): string => `[${passes.join(",")}]`;

function randomLog(rng: Rng, n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => rng.int(lo, hi));
}

/** n distinct ids spread over the full range, in shuffled order. */
function distinctLog(rng: Rng, n: number): number[] {
  const step = Math.floor((2 * LIMIT) / n);
  const ids = Array.from({ length: n }, (_, i) => -LIMIT + i * step + rng.int(0, step - 1));
  for (let i = n - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

/** The edge logs, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_LOGS: readonly (readonly number[])[] = [
  [7], // a single pass: the same id is busiest and quietest
  [-LIMIT], // the smallest id, alone
  [LIMIT, LIMIT, LIMIT], // one gate, many passes, the largest id
  [9, 4, 4, 9], // a tie at the top: the first-seen id (9) is the larger one
  [8, 3, 8, 3, 6, 5], // ties at both ends: 8 is seen before 3 at the top, 6 before 5 at the bottom
  [12, 30, 12, 30, 30, 12, 20, 11], // quietest tie between 20 and 11, where 20 is seen first
  [-5, -2, -2, -5, -9], // negative ids with ties on both ends
  [2, 1, 3], // all distinct: both answers are the smallest id
  [3, 3, 3, 1, 2, 2], // a clean busiest, a clean quietest, no zero anywhere
  [0, 0, 4, 4, 4], // id 0 really is the quietest
  [-LIMIT, LIMIT, LIMIT, -LIMIT, 0], // both extremes tie at the top
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => randomLog(rng, rng.int(1, 10), -6, 6)),
    edge: EDGE_LOGS.map((log) => [...log]),
    // Narrow bands at every size make repeats and ties common; the last few use the full range.
    random: Array.from({ length: 20 }, (_, i) => {
      const n = rng.int(10, 2000);
      const band = i < 16 ? rng.int(3, 60) : LIMIT;
      return randomLog(rng, n, -band, band);
    }),
    perf: [distinctLog(rng, MAX_N), randomLog(rng, MAX_N, -500, 500), randomLog(rng, MAX_N, -LIMIT, LIMIT)],
  };
}

/** The stated constraints: 1 ≤ n ≤ 100,000 and every id within ±10⁹. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_N }, { lo: -LIMIT, hi: LIMIT }, "passes");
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
    // A tiny id band makes ties at both ends the common case.
    return Array.from({ length: count }, () => toInput(randomLog(rng, rng.int(1, 12), -4, 4)));
  },
};
