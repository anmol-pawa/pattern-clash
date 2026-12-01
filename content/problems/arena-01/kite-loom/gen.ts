/**
 * Seeded inputs for Kite Loom. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: n = 1 (a single dye and no cloth), n = 2 (the smallest loom with
 * margins and a falling half), n = 9 (the last loom whose dyes need no wrap), and n = 10 and 11 (the first looms whose
 * peak dye wraps to 0 and 1). Basic stays at n ≤ 9 so a wrap bug shows up only where the edge group aims for it.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intIn } from "@/lib/content/validate";

/** At most 100: the widest answer is 199 rows of 199 characters, about 40 KB, which keeps tests.json phone-sized. */
export const MAX_N = 100;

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

/** The edge looms, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly number[] = [
  1, // a single dye, no cloth at all
  2, // the smallest loom with margins and a falling half
  9, // the last loom with no wrapped dye
  10, // the peak dye wraps to 0
  11,
];

export function cases(seed: number): Record<PackageGroup, number[]> {
  const rng = new Rng((seed ^ 0x6a09e667) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => rng.int(1, 9)),
    edge: [...EDGE_CASES],
    random: Array.from({ length: 16 }, () => rng.int(1, 40)),
    perf: [MAX_N, MAX_N - 1, rng.int(MAX_N - 10, MAX_N)],
  };
}

/** The stated constraint: 1 ≤ n ≤ 100. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intIn(line, 1, MAX_N, "n");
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
    return Array.from({ length: count }, () => toInput(rng.int(1, rng.int(0, 1) === 0 ? 12 : MAX_N)));
  },
};
