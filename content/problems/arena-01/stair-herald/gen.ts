/**
 * Seeded inputs for Stair Herald. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: a one-step stair (a base case that stops on the top step calls nothing),
 * two and three steps (the smallest stairs where the climb and descent differ), and the 2,000-step maximum, which is
 * also the deepest recursion the package allows (2,001 frames). The perf group repeats near-maximum stairs.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intIn } from "@/lib/content/validate";

/** At most 2,000 steps, so the recursion stays near 2,000 frames, well under the ~4,000-frame budget. */
export const MAX_STEPS = 2_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

const toInput = (n: number): string => String(n);

/** The edge stairs, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly number[] = [
  1, // one step: called once each way
  2, // the smallest stair where up and down differ
  3,
  MAX_STEPS - 1,
  MAX_STEPS, // the deepest allowed recursion
];

export function cases(seed: number): Record<PackageGroup, number[]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => rng.int(1, 10)),
    edge: [...EDGE_CASES],
    random: Array.from({ length: 16 }, () => rng.int(1, MAX_STEPS)),
    perf: [MAX_STEPS, MAX_STEPS - 7, rng.int(MAX_STEPS - 100, MAX_STEPS)],
  };
}

/** The stated constraint: 1 ≤ n ≤ 2,000 steps. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intIn(line, 1, MAX_STEPS, "n");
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
    return Array.from({ length: count }, () => toInput(rng.int(1, rng.int(0, 1) === 0 ? 20 : MAX_STEPS)));
  },
};
