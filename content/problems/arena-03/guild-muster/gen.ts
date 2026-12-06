/**
 * Seeded inputs for Guild Muster. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * Rolls are sorted on generation. Narrow value ranges make repeats on one roll and shared badges common. The edge
 * group plants each trap on purpose: an empty roll, a roll that is one badge called many times, identical rolls,
 * disjoint rolls, and leftover tails that repeat themselves or start with the badge just called. Perf holds 200,000
 * distinct badges, where checking each badge against the whole parade costs about 2 × 10¹⁰ comparisons.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const LIMIT = 1_000_000_000;
const MAX_ROLL = 100_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

interface MusterCase {
  east: number[];
  west: number[];
}

const toInput = ({ east, west }: MusterCase): string => `[${east.join(",")}]\n[${west.join(",")}]`;

/** A non-decreasing roll of `n` badges drawn from [lo, hi]. */
function roll(rng: Rng, n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => rng.int(lo, hi)).sort((a, b) => a - b);
}

/** Two rolls of up to `nMax` badges each (one may be empty, never both), from a narrow or a wide value range. */
function smallCase(rng: Rng, nMax: number, narrow: boolean): MusterCase {
  const hi = narrow ? rng.int(0, 6) : LIMIT;
  const lo = narrow ? -rng.int(0, 6) : -LIMIT;
  const n = rng.int(0, nMax);
  const m = n === 0 ? rng.int(1, nMax) : rng.int(0, nMax);
  return { east: roll(rng, n, lo, hi), west: roll(rng, m, lo, hi) };
}

const range = (from: number, count: number, step: number): number[] => Array.from({ length: count }, (_, i) => from + i * step);

/** The edge rolls, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly MusterCase[] = [
  { east: [], west: [5] }, // East sent nobody
  { east: [1, 1, 1, 1], west: [] }, // one member called four times
  { east: [0], west: [0] }, // the same single badge on both rolls
  { east: [2, 4, 6], west: [2, 4, 6] }, // identical rolls
  { east: [1, 2, 3], west: [7, 8, 9] }, // every East badge comes first
  { east: [7, 8, 9], west: [1, 2, 3] }, // every West badge comes first
  { east: [1, 3, 5], west: [2, 4, 6] }, // perfectly interleaved
  { east: [7, 7, 7], west: [7, 7] }, // one badge, five calls
  { east: [1, 2], west: [2, 2, 2, 5, 5] }, // West's tail starts with the badge just called and repeats itself
  { east: [4, 9, 9, 10, 10], west: [2] }, // East's tail repeats
  { east: [-LIMIT, -1, 0], west: [-1, 0, LIMIT] }, // both extremes, negatives and zero
  { east: [-5, -5, -3], west: [-5] }, // a negative badge called three times
  { east: [3], west: [1, 3, 3, 4, 8, 8] }, // the shared badge is East's last
];

export function cases(seed: number): Record<PackageGroup, MusterCase[]> {
  const rng = new Rng((seed ^ 0x510e527f) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => {
      const n = rng.int(1, 6);
      return { east: roll(rng, n, 0, 12), west: roll(rng, rng.int(1, 6), 0, 12) };
    }),
    edge: EDGE_CASES.map((c) => ({ east: [...c.east], west: [...c.west] })),
    random: Array.from({ length: 20 }, (_, i) => smallCase(rng, i % 2 === 0 ? 30 : 2000, i % 3 !== 2)),
    perf: [
      { east: range(-LIMIT, MAX_ROLL, 2), west: range(-LIMIT + 1, MAX_ROLL, 2) }, // 200,000 distinct badges, interleaved
      { east: [], west: range(-50_000_000, MAX_ROLL, 997) }, // one roll, 100,000 distinct badges
      { east: roll(rng, MAX_ROLL, -LIMIT, LIMIT), west: roll(rng, MAX_ROLL, -LIMIT, LIMIT) },
      { east: Array.from({ length: MAX_ROLL }, () => 42), west: Array.from({ length: MAX_ROLL }, () => 42) }, // one member
      { east: roll(rng, MAX_ROLL, 0, 300), west: roll(rng, MAX_ROLL, 200, 500) }, // heavy repeats, overlapping ranges
    ],
  };
}

/** The stated constraints: each roll holds 0..100,000 badges in −10⁹..10⁹, non-decreasing, and not both empty. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [eastLine, westLine] = inputLines(input, 2);
    const east = intArrayIn(eastLine, { min: 0, max: MAX_ROLL }, { lo: -LIMIT, hi: LIMIT }, "east");
    const west = intArrayIn(westLine, { min: 0, max: MAX_ROLL }, { lo: -LIMIT, hi: LIMIT }, "west");
    if (east.length + west.length === 0) throw new Error("both rolls are empty");
    for (const [name, r] of [["east", east], ["west", west]] as const) {
      for (let i = 1; i < r.length; ++i) {
        if (r[i] < r[i - 1]) throw new Error(`${name}[${i}] = ${r[i]} is below ${name}[${i - 1}] = ${r[i - 1]}`);
      }
    }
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
    // Short rolls over a narrow value range: repeats on one roll, shared badges and empty rolls are all common.
    return Array.from({ length: count }, () => smallCase(rng, 8, true)).map(toInput);
  },
};
