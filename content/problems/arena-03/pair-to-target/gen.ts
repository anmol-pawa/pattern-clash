/**
 * Seeded inputs for Pair to Target. Expected outputs are never computed here: `content:verify --write` runs the
 * reference on these inputs and stores the result in tests.json.
 *
 * Construction keeps the answer unique: every filler value is strictly above ⌊target/2⌋, so two fillers always
 * overshoot; the answer pair is (a, target − a) with a ≤ ⌊target/2⌋, and no filler equals target − a.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn, intIn } from "@/lib/content/validate";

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
  target: number;
  /** Distance of a below ⌊target/2⌋ (0 makes a and its partner equal when target is even). */
  gap: number;
  /** Width of the filler value band above ⌊target/2⌋. */
  spread: number;
  /** Plant a lone ⌊target/2⌋ that only an insert-before-check bug pairs with itself (needs gap ≥ 1). */
  selfTrap?: boolean;
  /** Put the answer in the last 1,000 positions, so an all-pairs scan does about n²/2 checks. */
  late?: boolean;
}

export interface PairCase {
  nums: number[];
  target: number;
}

function build(rng: Rng, s: Shape): PairCase {
  const half = Math.floor(s.target / 2);
  const a = half - s.gap;
  const b = s.target - a;
  const filler = (): number => {
    for (;;) {
      const v = half + rng.int(1, s.spread);
      if (v !== b) return v;
    }
  };
  const nums = Array.from({ length: s.n }, filler);
  const p = s.late ? rng.int(s.n - 1000, s.n - 2) : rng.int(0, s.n - 2);
  const q = rng.int(p + 1, s.n - 1);
  const swap = rng.int(0, 1) === 1;
  nums[p] = swap ? b : a;
  nums[q] = swap ? a : b;
  if (s.selfTrap && s.gap >= 1 && s.target % 2 === 0 && s.n >= 3) {
    const free = [...nums.keys()].filter((k) => k !== p && k !== q);
    nums[free[rng.int(0, free.length - 1)]] = half;
  }
  return { nums, target: s.target };
}

const toInput = ({ nums, target }: PairCase): string => `[${nums.join(",")}]\n${target}`;

/** A random target and gap that keep every value, the target and the partner inside ±10⁹. */
function randomShape(rng: Rng, n: number, spread: number): Shape {
  const target = rng.int(-LIMIT, Math.min(LIMIT, 2 * (LIMIT - spread)));
  const half = Math.floor(target / 2);
  return { n, target, gap: rng.int(0, Math.min(spread, half + LIMIT, LIMIT - half - 1)), spread };
}

/** The edge shapes, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_SHAPES: readonly Shape[] = [
  { n: 2, target: 14, gap: 0, spread: 5 }, // two equal values
  { n: 2, target: -9, gap: 3, spread: 5 }, // negatives, smallest array
  { n: 6, target: 20, gap: 4, spread: 6, selfTrap: true }, // a lone 10 must not pair with itself
  { n: 9, target: -40, gap: 7, spread: 9, selfTrap: true },
  { n: 5, target: 0, gap: LIMIT, spread: 50 }, // −10⁹ + 10⁹
  { n: 6, target: -LIMIT, gap: LIMIT / 2, spread: (3 * LIMIT) / 2 }, // target − nums[i] reaches −2·10⁹, still an int
  { n: 7, target: LIMIT, gap: 0, spread: LIMIT / 2 }, // values up to +10⁹
];

export function cases(seed: number): Record<PackageGroup, PairCase[]> {
  const rng = new Rng((seed ^ 0x2c1b3c6d) >>> 0);
  const many = (count: number, n: () => number, spread: number, late = false): PairCase[] =>
    Array.from({ length: count }, () => build(rng, { ...randomShape(rng, n(), spread), late }));
  return {
    basic: many(6, () => rng.int(2, 8), 20),
    edge: EDGE_SHAPES.map((s) => build(rng, s)),
    random: many(20, () => rng.int(10, 2000), 1_000_000),
    perf: many(2, () => 100_000, 50_000_000, true),
  };
}

/** The stated constraints, including the promise that exactly one pair of positions reaches target. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [numsLine, targetLine] = inputLines(input, 2);
    const nums = intArrayIn(numsLine, { min: 2, max: 100_000 }, { lo: -LIMIT, hi: LIMIT }, "nums");
    const target = intIn(targetLine, -LIMIT, LIMIT, "target");
    // Pairs i < j with nums[i] + nums[j] = target, counted by how many earlier positions hold each value.
    const before = new Map<number, number>();
    let pairs = 0;
    for (const v of nums) {
      pairs += before.get(target - v) ?? 0;
      before.set(v, (before.get(v) ?? 0) + 1);
    }
    if (pairs !== 1) throw new Error(`${pairs} pairs reach target; exactly one must`);
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0x51ed270b) >>> 0);
    return Array.from({ length: count }, () => {
      // spread >= 2: with a band of one value that equals the partner, the filler loop could never finish.
      const shape = randomShape(rng, rng.int(2, 12), rng.int(2, 6));
      return toInput(build(rng, { ...shape, selfTrap: rng.int(0, 1) === 1 }));
    });
  },
};
