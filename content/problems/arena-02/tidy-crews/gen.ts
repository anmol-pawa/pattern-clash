/**
 * Seeded inputs for Tidy Crews. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * Every row is at most 3,000 crates so both recursive crews stay under about 3,000 frames. Most cases stop the crews
 * part-way (0 < p < n − 1), because that is where the two rows differ from each other and from a plain sort; the edge
 * group also covers p = 0 (nothing moves), p = n − 1 (both rows fully sorted) and rows of one repeated weight.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn, intIn } from "@/lib/content/validate";

export const MAX_N = 3_000;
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

export interface RowCase {
  crates: number[];
  p: number;
}

export interface Shape {
  n: number;
  /** "random": any order; "reversed": heaviest first; "sorted": lightest first; "equal": one weight. */
  order: "random" | "reversed" | "sorted" | "equal";
  /** Weights are drawn from [1, top]; a small top forces repeats. */
  top: number;
  /** Rounds: a number, or "mid" for a random p strictly inside (0, n − 1) when n ≥ 3. */
  p: number | "mid";
}

function build(rng: Rng, s: Shape): RowCase {
  const crates =
    s.order === "equal"
      ? Array.from({ length: s.n }, () => s.top)
      : Array.from({ length: s.n }, () => rng.int(1, s.top));
  if (s.order === "reversed") crates.sort((a, b) => b - a);
  if (s.order === "sorted") crates.sort((a, b) => a - b);
  const p = s.p === "mid" ? (s.n >= 3 ? rng.int(1, s.n - 2) : 0) : s.p;
  return { crates, p };
}

const toInput = ({ crates, p }: RowCase): string => `[${crates.join(",")}]\n${p}`;

/** The edge rows, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_SHAPES: readonly Shape[] = [
  { n: 1, order: "random", top: LIMIT, p: 0 }, // a single crate: no rounds possible
  { n: 2, order: "reversed", top: 50, p: 1 }, // one round finishes a two-crate row for both crews
  { n: 30, order: "random", top: LIMIT, p: 0 }, // p = 0: both rows come back untouched
  { n: 50, order: "equal", top: 7, p: 20 }, // one weight everywhere: strict comparisons never move a crate
  { n: 40, order: "sorted", top: 25, p: 39 }, // already tidy, every round: nothing moves
  { n: 35, order: "reversed", top: LIMIT, p: 9 }, // heaviest first, stopped early: the two crews disagree most
  { n: 25, order: "random", top: 4, p: "mid" }, // heavy repeats part-way through
  { n: MAX_N, order: "random", top: LIMIT, p: MAX_N - 1 }, // the deepest recursion: both crews finish the row
];

export function cases(seed: number): Record<PackageGroup, RowCase[]> {
  const rng = new Rng((seed ^ 0x2c1b3c6d) >>> 0);
  const random = (n: number): Shape => {
    const roll = rng.int(0, 5);
    return { n, order: roll === 0 ? "reversed" : "random", top: roll <= 2 ? rng.int(2, 20) : LIMIT, p: "mid" };
  };
  return {
    basic: Array.from({ length: 6 }, () => build(rng, random(rng.int(4, 9)))),
    edge: EDGE_SHAPES.map((s) => build(rng, s)),
    random: Array.from({ length: 16 }, () => build(rng, random(rng.int(10, 600)))),
    perf: [
      build(rng, { n: MAX_N, order: "reversed", top: LIMIT, p: MAX_N - 1 }), // every round does the most work
      build(rng, { n: MAX_N, order: "random", top: LIMIT, p: 1_500 }),
      build(rng, { n: MAX_N, order: "random", top: 5, p: MAX_N - 2 }), // heavy repeats, stopped one round early
      build(rng, { n: MAX_N, order: "reversed", top: 1_000, p: 2_000 }),
    ],
  };
}

/** The stated constraints. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [cratesLine, pLine] = inputLines(input, 2);
    const crates = intArrayIn(cratesLine, { min: 1, max: MAX_N }, { lo: 1, hi: LIMIT }, "crates");
    intIn(pLine, 0, crates.length - 1, "p");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0x6a09e667) >>> 0);
    return Array.from({ length: count }, () => {
      const n = rng.int(1, 14);
      const roll = rng.int(0, 7);
      const order = roll === 0 ? "equal" : roll === 1 ? "reversed" : roll === 2 ? "sorted" : "random";
      const top = rng.int(0, 1) === 0 ? rng.int(1, 5) : 100;
      return toInput(build(rng, { n, order, top, p: rng.int(0, n - 1) }));
    });
  },
};
