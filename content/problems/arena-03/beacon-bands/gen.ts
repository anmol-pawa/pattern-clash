/**
 * Seeded inputs for Beacon Bands. Expected outputs are never computed here: `npm run content:tests` runs the
 * reference on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: a 0 that only reaches mid by being swapped in from the back (a solution
 * that advances mid after that swap never reads it), a final unread beacon left when mid meets high (a loop that stops
 * at mid < high skips it), single beacons, single-colour rows and rows already grouped. One perf row is fully reversed
 * (all 2s, then 1s, then 0s), so an insertion sort makes about n²/3 moves.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const MAX_N = 100_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

const toInput = (beacons: readonly number[]): string => `[${beacons.join(",")}]`;

/** A row of n beacons, each colour drawn uniformly from 0..maxColour (so maxColour < 2 leaves colours out). */
function randomRow(rng: Rng, n: number, maxColour = 2): number[] {
  return Array.from({ length: n }, () => rng.int(0, maxColour));
}

/** The edge rows, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_ROWS: readonly (readonly number[])[] = [
  [0], // a single beacon of each colour
  [1],
  [2],
  [1, 0], // the last unread beacon is classified only when the loop runs while mid <= high
  [2, 0], // a 2 at the front swaps a 0 in from the back
  [1, 2, 0], // the swapped-in 0 must be read before mid moves on
  [2, 2, 0, 0], // regression row: both 0s reach mid only by swaps from the back
  [0, 0, 0], // single-colour rows: nothing may change
  [2, 2, 2, 2],
  [0, 1, 2, 0, 1, 2], // all colours, interleaved
  [0, 0, 1, 1, 2, 2], // already grouped
  [2, 1, 0], // fully reversed
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x510e527f) >>> 0);
  const third = Math.floor(MAX_N / 3);
  const reversed = [
    ...Array.from({ length: MAX_N - 2 * third }, () => 2),
    ...Array.from({ length: third }, () => 1),
    ...Array.from({ length: third }, () => 0),
  ];
  return {
    basic: Array.from({ length: 6 }, () => randomRow(rng, rng.int(1, 8))),
    edge: EDGE_ROWS.map((row) => [...row]),
    random: Array.from({ length: 20 }, (_, i) => randomRow(rng, rng.int(10, 2000), i % 5 === 0 ? 1 : 2)),
    perf: [reversed, randomRow(rng, MAX_N)],
  };
}

/** The stated constraints: 1 ≤ n ≤ 100,000 and every beacon is 0, 1 or 2. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_N }, { lo: 0, hi: 2 }, "beacons");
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
    // Short rows hit every arrangement of the swap traps; some rows leave out the colour 2.
    return Array.from({ length: count }, () => toInput(randomRow(rng, rng.int(1, 10), rng.int(1, 2))));
  },
};
