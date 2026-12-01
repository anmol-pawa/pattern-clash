/**
 * Seeded inputs for Drill Ranks. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: a squad of 1 (one width, not stubborn), 2 (the smallest stubborn
 * squad), perfect squares (the root pairs with itself and must be listed once), 12 (pairing order is not increasing
 * order), the largest prime below 10⁶ and squads with many widths. Edge and random squads stay at or below 10⁶ so the
 * O(n) brute force and the slow stubborn test still finish; only the perf group holds squads near 10⁹, where a large
 * prime makes a trial division up to n take about a billion steps. Every prime here comes from `isPrime`, not a list.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const LIMIT = 1_000_000_000;
const MAX_Q = 100;
const SMALL = 1_000_000;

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

/** Trial division up to √n: fast enough for every n this generator touches. */
export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

/** The `count` largest primes at or below `top`, largest first. */
function primesBelow(top: number, count: number): number[] {
  const found: number[] = [];
  for (let n = top; found.length < count && n >= 2; n--) if (isPrime(n)) found.push(n);
  return found;
}

/** The product of the first primes while it stays at or below `limit` (2·3·5·…·23 = 223,092,870 for 10⁹). */
function primorial(limit: number): number {
  let product = 1;
  for (let p = 2; product * p <= limit; p++) if (isPrime(p)) product *= p;
  return product;
}

const toInput = (squads: readonly number[]): string => `[${squads.join(",")}]`;

/** A squad up to `top`: random, a square, or a prime, in roughly equal measure. */
function squad(rng: Rng, top: number): number {
  const kind = rng.int(0, 2);
  if (kind === 0) return rng.int(1, top);
  if (kind === 1) {
    const root = rng.int(1, Math.floor(Math.sqrt(top)));
    return root * root;
  }
  let n = rng.int(2, top);
  while (!isPrime(n)) n--;
  return n;
}

const batch = (rng: Rng, q: number, top: number): number[] => Array.from({ length: q }, () => squad(rng, top));

/** The edge batches, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly (readonly number[])[] = [
  [1], // one width only: not stubborn
  [2], // the smallest stubborn squad
  [3, 4], // stubborn, then the smallest square
  [12], // pairs come out as (1,12), (2,6), (3,4): pairing order is not increasing order
  [36, 49, 961], // perfect squares: the root is its own partner and appears once
  primesBelow(SMALL, 1), // the largest prime below 10⁶
  [SMALL], // 10⁶ = 2⁶·5⁶: 49 widths, and its root 1,000 is one of them
  [720_720], // many widths below 10⁶ (240)
  [997 * 991], // two primes near 1,000: only four widths
  [1, 1, 2, 2, 12], // repeated squads in one batch
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x6a09e667) >>> 0);
  const root = Math.floor(Math.sqrt(LIMIT));
  return {
    basic: Array.from({ length: 6 }, () => batch(rng, rng.int(1, 5), 100)),
    edge: EDGE_CASES.map((c) => [...c]),
    random: Array.from({ length: 16 }, () => batch(rng, rng.int(5, 30), 100_000)),
    // The reference costs O(√n) per squad, about 3 · 10⁴ steps at 10⁹. Each perf batch is full and near the limit:
    // the largest primes (where an O(n) stubborn test never stops early), squares of the largest primes below √10⁹,
    // and random large squads with a few planted ones that have many widths.
    perf: [
      primesBelow(LIMIT, MAX_Q),
      primesBelow(root, MAX_Q).map((p) => p * p),
      [
        primorial(LIMIT),
        735_134_400, // 1,344 widths, the most of any squad up to 10⁹
        root * root,
        LIMIT,
        ...Array.from({ length: MAX_Q - 4 }, () => rng.int(LIMIT - 10_000_000, LIMIT)),
      ],
    ],
  };
}

/** The stated constraints: 1 ≤ q ≤ 100 squads, each of 1 to 10⁹ recruits. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_Q }, { lo: 1, hi: LIMIT }, "squads");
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
    return Array.from({ length: count }, () => toInput(batch(rng, rng.int(1, 8), rng.pick([10, 100, 5_000]))));
  },
};
