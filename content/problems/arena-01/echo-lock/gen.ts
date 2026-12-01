/**
 * Seeded inputs for Echo Lock. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: 0 (a while loop counts no digits), single digits (each is its own
 * echo), codes longer than three digits that do open (a solution that always cubes misses them), near misses next to
 * them, and nine- and ten-digit codes whose echo leaves the 32-bit range. Every code that opens is found by
 * `armstrongCodes`, which searches digit multisets instead of typing the list by hand.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const INT_MAX = 2_147_483_647;
const MAX_Q = 10_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
  pick<T>(items: readonly T[]): T {
    return items[this.int(0, items.length - 1)];
  }
}

/** The echo of x: each decimal digit raised to the number of digits, summed. Exact in doubles below 2^53. */
export function echoOf(x: number): number {
  const s = String(x);
  return [...s].reduce((sum, c) => sum + Number(c) ** s.length, 0);
}

/**
 * Every code in [0, limit] whose echo equals itself. The echo depends only on the multiset of digits and the length,
 * so for each length d it tries every multiset of d digits (at most C(19, 9) = 92,378 for d = 10) and keeps the sums
 * whose own digits are that multiset. That is the same search the first follow-up asks about.
 */
export function armstrongCodes(limit: number): number[] {
  const found: number[] = [];
  for (let d = 1; d <= String(limit).length; d++) {
    const counts = new Array<number>(10).fill(0);
    const visit = (digit: number, left: number, sum: number): void => {
      if (digit === 9) {
        counts[9] = left;
        const total = sum + left * 9 ** d;
        const s = String(total);
        if (total <= limit && s.length === d) {
          const seen = new Array<number>(10).fill(0);
          for (const c of s) seen[Number(c)]++;
          if (seen.every((n, k) => n === counts[k])) found.push(total);
        }
        return;
      }
      for (let c = 0; c <= left; c++) {
        counts[digit] = c;
        visit(digit + 1, left - c, sum + c * digit ** d);
      }
      counts[digit] = 0;
    };
    visit(0, d, 0);
  }
  return found.sort((a, b) => a - b);
}

const OPENING: readonly number[] = armstrongCodes(INT_MAX);

/** A code with exactly `d` digits (1..10), clamped into the 32-bit range. */
function codeWithDigits(rng: Rng, d: number): number {
  const lo = d === 1 ? 0 : 10 ** (d - 1);
  return rng.int(lo, Math.min(10 ** d - 1, INT_MAX));
}

/** A batch of `q` codes: mostly random lengths, with an opening code (or a neighbour of one) every few slots. */
function batch(rng: Rng, q: number, maxDigits: number): number[] {
  const opening = OPENING.filter((x) => String(x).length <= maxDigits);
  return Array.from({ length: q }, (_, i) => {
    if (i % 4 === 0) return rng.pick(opening);
    if (i % 4 === 1) return Math.max(0, rng.pick(opening) + rng.int(-1, 1));
    return codeWithDigits(rng, rng.int(1, maxDigits));
  });
}

const toInput = (codes: readonly number[]): string => `[${codes.join(",")}]`;

/** The edge batches, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly (readonly number[])[] = [
  [0], // one digit: 0^1 = 0 opens; a while loop counts no digits
  [1, 5, 9], // every single digit is its own echo
  [10, 100, 1_000_000_000], // a lone 1 among zeros: echo 1, never opens
  [153, 370, 371, 407], // the three-digit codes that open
  [152, 154, 406, 408], // their neighbours do not
  [1634, 8208, 9474], // four-digit codes that open: cubing every digit misses them
  [9475, 1633], // near misses
  OPENING.filter((x) => x >= 10_000), // every code from five to nine digits that opens
  [999_999_999], // echo 3,486,784,401: past INT_MAX already at nine digits
  [1_999_999_999, INT_MAX], // ten-digit codes: echoes 31,381,059,610 (the largest possible) and 1,702,364,300
  [153, 153, 0, 0], // repeated codes in one batch
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x510e527f) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => batch(rng, rng.int(1, 5), 4)),
    edge: EDGE_CASES.map((c) => [...c]),
    random: Array.from({ length: 16 }, () => batch(rng, rng.int(5, 60), 10)),
    // One call is O(q · d) with d ≤ 10: the perf group holds full batches of the longest codes.
    perf: [
      Array.from({ length: MAX_Q }, () => codeWithDigits(rng, 10)),
      batch(rng, MAX_Q, 10),
    ],
  };
}

/** The stated constraints: 1 ≤ q ≤ 10,000 codes, each in [0, 2³¹ − 1]. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_Q }, { lo: 0, hi: INT_MAX }, "codes");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0x9b05688c) >>> 0);
    return Array.from({ length: count }, () => toInput(batch(rng, rng.int(1, 12), rng.int(1, 10))));
  },
};
