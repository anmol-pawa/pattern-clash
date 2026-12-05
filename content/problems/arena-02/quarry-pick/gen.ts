/**
 * Seeded inputs for Quarry Pick. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * Basic, edge and random stay at n ≤ 2,000, so a quickselect with a bad pivot is still fast there and only the perf
 * quarries (n = 200,000) expose it: a row already in order (first-stone pivot), a row in reverse with k = 1, and a
 * quarry of one weight (any two-way split). Many quarries repeat weights on purpose: the k-th lightest counts repeats.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn, intIn } from "@/lib/content/validate";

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
  /** "random": any order; "sorted": lightest first; "reversed": heaviest first; "equal": one weight. */
  order: "random" | "sorted" | "reversed" | "equal";
  /** Weights are drawn from [1, top]; a small top forces repeats. */
  top: number;
  /** The rank asked for: "low" = 1, "high" = n, "mid" = about n / 2, "any" = random. */
  rank: "low" | "high" | "mid" | "any";
}

export interface QuarryCase {
  stones: number[];
  k: number;
}

function build(rng: Rng, s: Shape): QuarryCase {
  let stones: number[];
  if (s.order === "equal") {
    const w = rng.int(1, s.top);
    stones = Array.from({ length: s.n }, () => w);
  } else {
    stones = Array.from({ length: s.n }, () => rng.int(1, s.top));
    if (s.order === "sorted") stones.sort((a, b) => a - b);
    if (s.order === "reversed") stones.sort((a, b) => b - a);
  }
  const k = s.rank === "low" ? 1 : s.rank === "high" ? s.n : s.rank === "mid" ? Math.ceil(s.n / 2) : rng.int(1, s.n);
  return { stones, k };
}

const toInput = ({ stones, k }: QuarryCase): string => `[${stones.join(",")}]\n${k}`;

/** The edge quarries, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_SHAPES: readonly Shape[] = [
  { n: 1, order: "random", top: LIMIT, rank: "low" }, // a lone stone: it is the answer
  { n: 2, order: "reversed", top: LIMIT, rank: "low" }, // two stones, heaviest first, lightest asked
  { n: 2, order: "reversed", top: LIMIT, rank: "high" }, // the same, heaviest asked
  { n: 50, order: "equal", top: LIMIT, rank: "any" }, // one weight: every rank has the same answer
  { n: 40, order: "random", top: 3, rank: "any" }, // three weights, heavy repeats: repeats count
  { n: 60, order: "sorted", top: LIMIT, rank: "high" }, // already in order, heaviest asked
  { n: 60, order: "reversed", top: LIMIT, rank: "low" }, // reverse order, lightest asked
  { n: 2000, order: "random", top: LIMIT, rank: "mid" }, // the largest small quarry, the median
];

export function cases(seed: number): Record<PackageGroup, QuarryCase[]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  const random = (n: number): Shape => {
    const roll = rng.int(0, 5);
    const order = roll === 0 ? "sorted" : roll === 1 ? "reversed" : "random";
    return { n, order, top: rng.int(0, 2) === 0 ? rng.int(2, 12) : LIMIT, rank: "any" };
  };
  return {
    basic: Array.from({ length: 6 }, () => build(rng, random(rng.int(3, 9)))),
    edge: EDGE_SHAPES.map((s) => build(rng, s)),
    random: Array.from({ length: 16 }, () => build(rng, random(rng.int(10, 2000)))),
    perf: [
      build(rng, { n: MAX_N, order: "sorted", top: LIMIT, rank: "high" }), // first-stone pivot peels one per round
      build(rng, { n: MAX_N, order: "equal", top: LIMIT, rank: "high" }), // one weight: a two-way split peels one per round
      build(rng, { n: MAX_N, order: "reversed", top: LIMIT, rank: "low" }),
      build(rng, { n: MAX_N, order: "random", top: LIMIT, rank: "mid" }),
      build(rng, { n: MAX_N, order: "random", top: 3, rank: "any" }), // three weights at full size
    ],
  };
}

/** The stated constraints. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [stonesLine, kLine] = inputLines(input, 2);
    const stones = intArrayIn(stonesLine, { min: 1, max: MAX_N }, { lo: 1, hi: LIMIT }, "stones");
    intIn(kLine, 1, stones.length, "k");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0x510e527f) >>> 0);
    return Array.from({ length: count }, () => {
      const n = rng.int(1, 16);
      const roll = rng.int(0, 7);
      const order = roll === 0 ? "equal" : roll === 1 ? "reversed" : roll === 2 ? "sorted" : "random";
      return toInput(build(rng, { n, order, top: rng.int(0, 1) === 0 ? rng.int(1, 4) : 100, rank: "any" }));
    });
  },
};
