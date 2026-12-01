/**
 * Seeded inputs for Moss Rings. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * Every group except perf stays at ring 30 or below, so a correct but memo-less recursion still passes them and is
 * caught only by growth. The edge group plants the base-case traps (rings 0, 1 and 2) and ring 30, the largest that a
 * plain recursion finishes quickly. The perf group holds the maximum ring (3,001 frames deep with the memo), the rings
 * where an unreduced 64-bit count wraps (94 and just above), and a random near-maximum ring.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intIn } from "@/lib/content/validate";

/** At most ring 3,000, so the memoised recursion nests at most 3,001 frames, under the ~4,000-frame budget. */
export const MAX_RING = 3_000;
/** The largest ring the non-perf groups use: small enough for an exponential recursion to finish in time. */
export const SMALL_RING = 30;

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

/** The edge rings, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly number[] = [
  0, // the bare centre: a base case that seeds ring 0 with a tuft is off from here on
  1,
  2, // the first ring built from two smaller ones
  3,
  SMALL_RING,
];

export function cases(seed: number): Record<PackageGroup, number[]> {
  const rng = new Rng((seed ^ 0x6a09e667) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => rng.int(2, 20)),
    edge: [...EDGE_CASES],
    random: Array.from({ length: 16 }, () => rng.int(0, SMALL_RING - 2)),
    perf: [MAX_RING, 94, 95, MAX_RING - 1, rng.int(MAX_RING - 100, MAX_RING)],
  };
}

/** The stated constraint: 0 ≤ n ≤ 3,000. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intIn(line, 0, MAX_RING, "n");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  // The brute is exponential, so stress stays at ring 25 or below; the large rings are cross-checked separately.
  stress(seed, count) {
    const rng = new Rng((seed ^ 0xbb67ae85) >>> 0);
    return Array.from({ length: count }, () => toInput(rng.int(0, 25)));
  },
};
