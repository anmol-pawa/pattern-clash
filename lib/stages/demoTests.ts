/**
 * Seeded hidden tests for the demo problem, in the four groups of GDD §6. Expected outputs come from running the
 * reference below, never from typing them. P1.4 moves this into the package's `gen.ts`.
 *
 * Construction keeps the answer unique: every filler value is strictly above ⌊target/2⌋, so two fillers always
 * overshoot; the answer pair is (a, target − a) with a ≤ ⌊target/2⌋, and no filler equals target − a.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { HiddenGroup } from "@/lib/battle/types";
import type { TestCase } from "@/lib/judge/verdict";

const LIMIT = 1_000_000_000;
export const HIDDEN_GROUPS: readonly HiddenGroup[] = ["basic", "edge", "random", "perf"];

export interface HiddenTests {
  group: HiddenGroup;
  tests: TestCase[];
}

/** The reference: one pass, look up the partner before inserting the current value. */
export function pairToTargetReference(nums: readonly number[], target: number): [number, number] | null {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }
  return null;
}

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

interface Shape {
  n: number;
  target: number;
  /** Distance of a below ⌊target/2⌋ (0 makes a and its partner equal when target is even). */
  gap: number;
  /** Width of the filler value band above ⌊target/2⌋. */
  spread: number;
  /** Plant a lone ⌊target/2⌋ that only an insert-before-check bug pairs with itself (needs gap ≥ 1). */
  selfTrap?: boolean;
  /** Put the answer in the last 1,000 positions (perf only). */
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
  // Late answers make an all-pairs scan do about n²/2 checks before it finds them.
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

function toCase(group: HiddenGroup, { nums, target }: PairCase): TestCase {
  const answer = pairToTargetReference(nums, target);
  if (!answer) throw new Error("generator produced a case with no pair");
  return { group, input: `[${nums.join(",")}]\n${target}`, expected: `[${answer.join(",")}]` };
}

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

export function pairToTargetHidden(seed: number): HiddenTests[] {
  const rng = new Rng((seed ^ 0x2c1b3c6d) >>> 0);
  const many = (group: HiddenGroup, count: number, n: () => number, spread: number): TestCase[] =>
    Array.from({ length: count }, () => toCase(group, build(rng, { ...randomShape(rng, n(), spread), late: group === "perf" })));
  return [
    { group: "basic", tests: many("basic", 6, () => rng.int(2, 8), 20) },
    { group: "edge", tests: EDGE_SHAPES.map((s) => toCase("edge", build(rng, s))) },
    { group: "random", tests: many("random", 20, () => rng.int(10, 2000), 1_000_000) },
    { group: "perf", tests: many("perf", 2, () => 100_000, 50_000_000) },
  ];
}
