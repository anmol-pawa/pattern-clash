/**
 * Seeded inputs for Tile Yard. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: a square yard and a 1-metre wall (the answer is a whole wall), a common
 * divisor above the square root of the shorter wall (12 by 18 has side 6, which a root-bounded search never tries),
 * coprime walls whose tile count leaves the 32-bit range, consecutive Fibonacci walls (Euclid's slowest input), and
 * the largest walls. Every edge and random yard keeps min(w, h) and the wall ratio small enough that the O(min) brute
 * force and the subtraction form of Euclid still finish; only the perf group has 10⁹-metre walls next to tiny ones.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const LIMIT = 1_000_000_000;
const MAX_Q = 10_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

export interface YardCase {
  readonly widths: readonly number[];
  readonly heights: readonly number[];
}

const toInput = ({ widths, heights }: YardCase): string => `[${widths.join(",")}]\n[${heights.join(",")}]`;

/** Builds a case from [w, h] pairs. */
const yards = (pairs: readonly (readonly [number, number])[]): YardCase => ({
  widths: pairs.map(([w]) => w),
  heights: pairs.map(([, h]) => h),
});

/** A yard with a planted common factor: walls g·x and g·y, so the side is g·gcd(x, y). */
function factoredYard(rng: Rng, maxFactor: number, maxPart: number): [number, number] {
  const g = rng.int(1, maxFactor);
  return [g * rng.int(1, maxPart), g * rng.int(1, maxPart)];
}

function randomCase(rng: Rng, q: number, maxFactor: number, maxPart: number): YardCase {
  return yards(Array.from({ length: q }, () => factoredYard(rng, maxFactor, maxPart)));
}

/** Fibonacci numbers up to 10⁹: consecutive pairs make Euclid take the most steps for their size. */
const FIB: readonly number[] = (() => {
  const f = [1, 2];
  while (f[f.length - 1] + f[f.length - 2] <= LIMIT) f.push(f[f.length - 1] + f[f.length - 2]);
  return f;
})();

/** The edge cases, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly YardCase[] = [
  yards([[7, 7]]), // a square yard: one tile the size of the yard
  yards([[1, 1]]), // the smallest yard
  yards([[1, 100_000]]), // a 1-metre wall forces 1-metre tiles
  yards([[100_000, 1]]), // ...in either order
  yards([[12, 36]]), // the shorter wall divides the longer one
  yards([[12, 18]]), // side 6 is above sqrt(12): a root-bounded search stops at 3
  yards([[30, 45], [45, 30]]), // side 15, both orders
  yards([[50_000, 49_999]]), // coprime: 2,499,950,000 tiles, past INT_MAX
  yards([[99_991, 99_989]]), // two primes: 9,998,000,099 tiles
  yards([[832_040, 514_229]]), // consecutive Fibonacci walls: Euclid's longest run for their size
  yards([[LIMIT, LIMIT]]), // the largest square yard
  yards([[LIMIT, LIMIT / 2], [LIMIT / 4, LIMIT]]), // huge walls, huge sides, few tiles
  yards([[6, 4], [6, 4], [4, 6], [9, 9], [8, 12]]), // repeated and mirrored yards in one batch
];

export function cases(seed: number): Record<PackageGroup, YardCase[]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  const fibPairs: [number, number][] = FIB.slice(1).map((f, i) => [f, FIB[i]]);
  return {
    basic: Array.from({ length: 6 }, () => randomCase(rng, rng.int(1, 5), 6, 12)),
    edge: EDGE_CASES.map((c) => ({ widths: [...c.widths], heights: [...c.heights] })),
    // Planted common factors make large sides common; the last cases have coprime-heavy walls up to 10⁵.
    random: Array.from({ length: 16 }, (_, i) =>
      i < 12 ? randomCase(rng, rng.int(5, 40), rng.int(2, 1000), rng.int(10, 1000)) : randomCase(rng, rng.int(5, 40), 1, 100_000),
    ),
    perf: [
      // Uniform walls across the whole range.
      yards(Array.from({ length: MAX_Q }, () => [rng.int(1, LIMIT), rng.int(1, LIMIT)] as [number, number])),
      // The cases that sink slower methods: a 10⁹ wall against a tiny one, Fibonacci neighbours, planted giant sides.
      yards(
        Array.from({ length: MAX_Q }, (_, i): [number, number] => {
          if (i % 3 === 0) return [LIMIT - rng.int(0, 1000), rng.int(1, 9)];
          if (i % 3 === 1) return fibPairs[fibPairs.length - 1 - (i % 5)];
          return factoredYard(rng, 1_000_000, 1000);
        }),
      ),
    ],
  };
}

/** The stated constraints: 1 ≤ q ≤ 10,000 yards, both lists the same length, every wall in [1, 10⁹]. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [w, h] = inputLines(input, 2);
    const widths = intArrayIn(w, { min: 1, max: MAX_Q }, { lo: 1, hi: LIMIT }, "widths");
    const heights = intArrayIn(h, { min: 1, max: MAX_Q }, { lo: 1, hi: LIMIT }, "heights");
    if (widths.length !== heights.length) throw new Error(`widths has ${widths.length} values, heights ${heights.length}`);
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
    // Small planted factors make every relation common: equal walls, one dividing the other, coprime walls.
    return Array.from({ length: count }, (_, i) =>
      toInput(i % 10 === 0 ? randomCase(rng, rng.int(1, 4), 1, 60_000) : randomCase(rng, rng.int(1, 8), 30, 30)),
    );
  },
};
