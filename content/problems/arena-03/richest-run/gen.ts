/**
 * Seeded inputs for Richest Run. Expected outputs are never computed here: `npm run content:tests` runs the
 * reference on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: an all-loss ledger (a best total seeded at 0), a small dip between two
 * gains (restarting at every losing day) and totals past 2^31 (32-bit sums). It also checks a restart after a deep loss,
 * which guards a never-restart solution; no wrong/ file depends on that row.
 * The perf group holds n = 100,000, where any check of every (start, end) pair does about n²/2 steps.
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

const toInput = (ledger: readonly number[]): string => `[${ledger.join(",")}]`;

function randomLedger(rng: Rng, n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => rng.int(lo, hi));
}

/** Mostly gains with scattered small losses: the best run spans almost the whole ledger and its total passes 2^31. */
function gainHeavy(rng: Rng, n: number): number[] {
  return Array.from({ length: n }, () => (rng.int(0, 9) === 0 ? -rng.int(1, LIMIT / 10) : rng.int(LIMIT / 2, LIMIT)));
}

/** The edge ledgers, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_LEDGERS: readonly (readonly number[])[] = [
  [5], // a single day
  [-LIMIT], // the smallest allowed value, alone
  [LIMIT], // the largest allowed value, alone
  [-7, -3, -12, -3], // every day a loss: the answer is the smallest loss
  [5, -1, 5], // a dip worth keeping: 9, not 5
  [6, -2, -1, 7], // a two-day dip still worth crossing: 10
  [4, -10, 3, 3], // the deep loss must reset the run: 6
  [LIMIT, LIMIT, LIMIT], // 3 × 10⁹ does not fit in 32 bits
  [-1, 0, -2], // a zero day beats every loss
  [0, 0, 0], // all zero
  [3, -4, 2, 2, -1, 3, -6, 1], // the best run sits in the middle: 6
  [-LIMIT, LIMIT, -LIMIT, LIMIT, LIMIT], // both extremes; the best total 2 × 10⁹ is reached by more than one run
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => randomLedger(rng, rng.int(1, 8), -20, 20)),
    edge: EDGE_LEDGERS.map((ledger) => [...ledger]),
    random: [
      ...Array.from({ length: 16 }, () => randomLedger(rng, rng.int(10, 2000), -LIMIT, LIMIT)),
      ...Array.from({ length: 4 }, () => gainHeavy(rng, rng.int(10, 2000))),
    ],
    perf: [randomLedger(rng, MAX_N, -LIMIT, LIMIT), gainHeavy(rng, MAX_N), randomLedger(rng, MAX_N, -LIMIT, -1)],
  };
}

/** The stated constraints: 1 ≤ n ≤ 100,000 and every day within ±10⁹. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_N }, { lo: -LIMIT, hi: LIMIT }, "ledger");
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
    // Mostly a narrow band, so all-loss ledgers and dips are common; one in four uses the full range.
    return Array.from({ length: count }, () =>
      toInput(rng.int(0, 3) === 0 ? randomLedger(rng, rng.int(1, 12), -LIMIT, LIMIT) : randomLedger(rng, rng.int(1, 12), -10, 10)),
    );
  },
};
