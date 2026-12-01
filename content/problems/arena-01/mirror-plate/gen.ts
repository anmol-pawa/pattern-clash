/**
 * Seeded inputs for Mirror Plate. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: 0 (a while loop counts no digits), INT_MIN (negating it in int
 * overflows), negative mirrors of positive palindromes (a sign-blind check calls them the same), trailing zeros (the
 * mirror loses them), and 10-digit readings whose mirror leaves the 32-bit range, next to ones whose mirror just fits.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intIn } from "@/lib/content/validate";

const INT_MIN = -2_147_483_648;
const INT_MAX = 2_147_483_647;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

/** A reading with exactly `d` digits (1..10), either sign, clamped into the 32-bit range. */
function readingWithDigits(rng: Rng, d: number): number {
  const lo = d === 1 ? 0 : 10 ** (d - 1);
  const hi = Math.min(10 ** d - 1, INT_MAX);
  const v = rng.int(lo, hi);
  return rng.int(0, 1) === 0 ? v : -v;
}

/** A non-negative palindrome with `d` digits (d ≤ 9, so it always fits). */
function palindrome(rng: Rng, d: number): number {
  const half = Array.from({ length: Math.ceil(d / 2) }, (_, i) => rng.int(i === 0 && d > 1 ? 1 : 0, 9));
  const tail = half.slice(0, Math.floor(d / 2)).reverse();
  return Number([...half, ...tail].join(""));
}

/** The edge readings, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_READINGS: readonly number[] = [
  0, // one digit, its own mirror; a while loop reports zero digits
  7, // a single digit is always the same both ways
  -7, // ...unless it carries a minus sign
  -121, // a sign-blind check calls this the same
  1200, // trailing zeros vanish: mirror 21
  -450, // the sign stays in front: mirror -54
  10, // mirror 1, not the same
  INT_MAX, // mirror 7,463,847,412 overflows: 0
  INT_MIN, // negating in int overflows; mirror -8,463,847,412 overflows: 0
  1_463_847_412, // mirror 2,147,483,641 just fits
  -1_463_847_412, // mirror -2,147,483,641 just fits
  1_000_000_003, // mirror 3,000,000,001 overflows: 0
  2_147_447_412, // a 10-digit palindrome: its mirror is itself and fits
  1_000_000_001, // a 10-digit palindrome made of zeros inside
];

export function cases(seed: number): Record<PackageGroup, number[]> {
  const rng = new Rng((seed ^ 0x6a09e667) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => readingWithDigits(rng, rng.int(1, 4))),
    edge: [...EDGE_READINGS],
    // Every digit length, plus palindromes, so "same" is 1 often enough to matter.
    random: [
      ...Array.from({ length: 20 }, (_, i) => readingWithDigits(rng, (i % 10) + 1)),
      ...Array.from({ length: 8 }, (_, i) => palindrome(rng, (i % 9) + 1)),
    ],
    // One call is O(10) work, so "perf" holds the widest readings: every 10-digit shape near both ends.
    perf: [INT_MAX - 1, INT_MIN + 1, ...Array.from({ length: 10 }, () => readingWithDigits(rng, 10))],
  };
}

/** The stated constraint: x fits in a signed 32-bit integer. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intIn(line, INT_MIN, INT_MAX, "x");
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(String), edge: c.edge.map(String), random: c.random.map(String), perf: c.perf.map(String) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0xbb67ae85) >>> 0);
    // Mix every digit length with small palindromes and the two extremes.
    return Array.from({ length: count }, (_, i) => {
      if (i % 25 === 0) return String(i % 50 === 0 ? INT_MIN : INT_MAX);
      if (i % 5 === 0) return String(palindrome(rng, rng.int(1, 9)) * (rng.int(0, 1) === 0 ? 1 : -1));
      return String(readingWithDigits(rng, rng.int(1, 10)));
    });
  },
};
