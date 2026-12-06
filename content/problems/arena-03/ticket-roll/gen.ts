/**
 * Seeded inputs for Ticket Roll. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: reprints that a strict audit would reject, a drop in the very last slot
 * (an audit that stops one pair early), a drop right after a run of reprints, and rolls whose kept prefix is shorter
 * than the roll (a missing resize). Perf includes 200,000 copies of one number, where erasing each reprint on the spot
 * costs about n²/2 moves.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const LIMIT = 1_000_000_000;
const MAX_N = 200_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

const toInput = (tickets: readonly number[]): string => `[${tickets.join(",")}]`;

/** A roll that never goes down: each step either reprints (repeat chance in percent) or jumps up by 1..maxStep. */
function orderedRoll(rng: Rng, n: number, repeatPct: number, maxStep: number): number[] {
  const roll: number[] = [rng.int(0, 10)];
  while (roll.length < n) {
    const last = roll[roll.length - 1];
    const next = rng.int(1, 100) <= repeatPct ? last : Math.min(LIMIT, last + rng.int(1, maxStep));
    roll.push(next);
  }
  return roll;
}

/** Plant one drop: pick a slot whose predecessor is above 0 and push its number below that predecessor. */
function splice(rng: Rng, roll: number[]): number[] {
  const out = [...roll];
  const n = out.length;
  if (n < 2) return out;
  const slots = out.map((_, i) => (i > 0 && out[i - 1] > 0 ? i : -1)).filter((i) => i > 0);
  if (slots.length > 0) {
    const at = slots[rng.int(0, slots.length - 1)];
    out[at] = rng.int(0, out[at - 1] - 1);
    return out;
  }
  // Every ticket but the last is 0: raise the second-to-last one above the last instead.
  const last = out[n - 1];
  if (last < LIMIT) out[n - 2] = last + 1;
  else [out[n - 2], out[n - 1]] = [LIMIT, LIMIT - 1];
  return out;
}

/** A small roll: ordered most of the time, spliced otherwise. */
function smallRoll(rng: Rng, nMax: number, valueStep: number): number[] {
  const roll = orderedRoll(rng, rng.int(1, nMax), rng.int(20, 70), valueStep);
  return rng.int(1, 4) === 1 ? splice(rng, roll) : roll;
}

/** The edge rolls, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_ROLLS: readonly (readonly number[])[] = [
  [6], // one ticket
  [0], // one ticket numbered 0
  [4, 4, 4, 4], // one number, reprinted: a strict audit voids it
  [1, 2, 3, 5, 8], // no reprints at all
  [2, 1], // a two-ticket splice
  [1, 2, 3, 0], // the drop is in the last slot
  [3, 3, 3, 2], // the drop follows a run of reprints, in the last slot
  [0, 0, 1, 1, 2, 2], // pairs of reprints: the kept prefix is half the roll
  [5, 5, 6], // [5, 6, 6] if the tail is not cut
  [7, 7, 9, 9, 8, 10], // a drop in the middle after reprints
  [0, LIMIT], // both extremes
  [LIMIT, LIMIT], // a reprint at the top of the range
  [LIMIT, 0], // the widest drop
  [1, 1, 2, 3, 3, 3, 4, 9, 9], // mixed runs
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x6a09e667) >>> 0);
  const spliceLast = (roll: number[]): number[] => {
    const out = [...roll];
    const last = out.length - 1;
    out[last] = out[last - 1] === 0 ? out[last] : out[last - 1] - 1; // keep inside the range
    return out;
  };
  return {
    basic: Array.from({ length: 6 }, () => smallRoll(rng, 8, 3)),
    edge: EDGE_ROLLS.map((roll) => [...roll]),
    random: Array.from({ length: 20 }, (_, i) => smallRoll(rng, 2000, i % 2 === 0 ? 2 : 50_000)),
    perf: [
      Array.from({ length: MAX_N }, () => 777), // one number: erasing each reprint is quadratic
      orderedRoll(rng, MAX_N, 50, 3), // about half reprints
      orderedRoll(rng, MAX_N, 0, 5000), // strictly rising: nothing to fold
      spliceLast(orderedRoll(rng, MAX_N, 60, 2)), // the audit has to reach the last pair
      orderedRoll(rng, MAX_N, 99, 1), // a few long runs
    ],
  };
}

/** The stated constraints: 1 ≤ n ≤ 200,000 and every number within 0..10⁹. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_N }, { lo: 0, hi: LIMIT }, "tickets");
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
    // Short rolls with a narrow range make reprints, flat rolls and late splices common.
    return Array.from({ length: count }, () => smallRoll(rng, 12, 2)).map(toInput);
  },
};
