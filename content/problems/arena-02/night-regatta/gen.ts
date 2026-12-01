/**
 * Seeded inputs for Night Regatta. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * Basic, edge and random stay at n ≤ 2,000 (at most about 2 × 10⁶ passings), so insertion sort is correct and fast
 * there and only the perf fleets (n = 200,000) expose it. Many fleets repeat paces on purpose: equal paces never pass,
 * and a merge that breaks ties the wrong way only shows up when values repeat. The reversed perf fleet has about
 * 2 × 10¹⁰ passings, well past 2³², so a 32-bit tally wraps there.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

export const MAX_N = 200_000;
const LIMIT = 1_000_000_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

export interface Shape {
  n: number;
  /** "random": any order; "reversed": slowest first (non-increasing); "sorted": fastest first (non-decreasing); "equal": one pace. */
  order: "random" | "reversed" | "sorted" | "equal";
  /** Paces are drawn from [1, top]; a small top forces repeats. */
  top: number;
}

function build(rng: Rng, s: Shape): number[] {
  if (s.order === "equal") {
    const pace = rng.int(1, s.top);
    return Array.from({ length: s.n }, () => pace);
  }
  const times = Array.from({ length: s.n }, () => rng.int(1, s.top));
  if (s.order === "reversed") times.sort((a, b) => b - a);
  if (s.order === "sorted") times.sort((a, b) => a - b);
  return times;
}

/** n distinct paces, slowest first: every pair is a passing, n(n − 1)/2 in all. */
function strictlyReversed(rng: Rng, n: number): number[] {
  const step = Math.floor(LIMIT / (n + 1));
  const start = rng.int(0, step - 1);
  return Array.from({ length: n }, (_, i) => LIMIT - start - i * step);
}

const toInput = (times: readonly number[]): string => `[${times.join(",")}]`;

/** The edge fleets, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_SHAPES: readonly Shape[] = [
  { n: 1, order: "random", top: LIMIT }, // a lone boat: nobody to pass
  { n: 2, order: "equal", top: 50 }, // two equal paces never pass: 0
  { n: 60, order: "equal", top: LIMIT }, // a whole fleet at one pace: 0, where a tie-breaking slip counts 1,770
  { n: 40, order: "sorted", top: 30 }, // fastest first with repeats: 0
  { n: 45, order: "reversed", top: 6 }, // slowest first in six pace bands: only boats in different bands pass
  { n: 2000, order: "random", top: LIMIT }, // the largest small fleet, paces up to 10⁹
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x1f83d9ab) >>> 0);
  const random = (n: number): Shape => {
    const roll = rng.int(0, 5);
    return { n, order: roll === 0 ? "reversed" : "random", top: roll <= 2 ? rng.int(2, 20) : LIMIT };
  };
  return {
    basic: Array.from({ length: 6 }, () => build(rng, random(rng.int(3, 9)))),
    edge: [...EDGE_SHAPES.map((s) => build(rng, s)), strictlyReversed(rng, 21)],
    random: Array.from({ length: 16 }, () => build(rng, random(rng.int(10, 2000)))),
    perf: [
      strictlyReversed(rng, MAX_N), // about 2 × 10¹⁰ passings: wraps a 32-bit tally, and insertion slides that often
      build(rng, { n: MAX_N, order: "random", top: LIMIT }),
      build(rng, { n: MAX_N, order: "reversed", top: 1000 }), // slowest first in a thousand pace bands
      build(rng, { n: MAX_N, order: "random", top: 50 }), // heavy repeats at full size
    ],
  };
}

/** The stated constraints. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_N }, { lo: 1, hi: LIMIT }, "times");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0x5be0cd19) >>> 0);
    return Array.from({ length: count }, () => {
      const n = rng.int(1, 16);
      const roll = rng.int(0, 7);
      const order = roll === 0 ? "equal" : roll === 1 ? "reversed" : roll === 2 ? "sorted" : "random";
      return toInput(build(rng, { n, order, top: rng.int(0, 1) === 0 ? rng.int(1, 5) : 100 }));
    });
  },
};
