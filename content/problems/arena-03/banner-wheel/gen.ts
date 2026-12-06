/**
 * Seeded inputs for Banner Wheel. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * Crank counts reach 10¹⁸, beyond a double's exact range, so they are built and printed as bigint. The edge group
 * plants each trap on purpose: counts that are exact multiples of n (no visible turn), counts above 2³¹ whose low 32
 * bits give a different remainder (an int cast), k = 1 and k = n − 1 (the flip boundaries), and a single banner.
 * Perf turns a 200,000-banner wheel by about n / 2, where turning one slot at a time costs about 2 × 10¹⁰ moves.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const LIMIT = 1_000_000_000;
const MAX_N = 200_000;
const MAX_TURNS = BigInt(10) ** BigInt(18);

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
  /** A crank count in [0, 10¹⁸): two 9-digit halves. */
  bigTurns(): bigint {
    return BigInt(this.int(0, LIMIT - 1)) * BigInt(LIMIT) + BigInt(this.int(0, LIMIT - 1));
  }
}

interface WheelCase {
  banners: number[];
  turns: bigint;
}

const toInput = ({ banners, turns }: WheelCase): string => `[${banners.join(",")}]\n${turns.toString()}`;

function wheel(rng: Rng, n: number, hi: number): number[] {
  return Array.from({ length: n }, () => rng.int(0, hi));
}

/** Small or huge crank counts, about evenly. */
function anyTurns(rng: Rng, n: number): bigint {
  switch (rng.int(0, 3)) {
    case 0:
      return BigInt(rng.int(0, 3 * n));
    case 1:
      return rng.bigTurns();
    case 2:
      return BigInt(n) * BigInt(rng.int(0, 1000)) + BigInt(rng.int(0, n - 1)); // a few full laps plus a remainder
    default:
      return BigInt(2) ** BigInt(31) + BigInt(rng.int(0, LIMIT)); // past an int: the low 32 bits disagree with the true count
  }
}

function smallCase(rng: Rng, nMax: number, hi: number): WheelCase {
  const n = rng.int(1, nMax);
  return { banners: wheel(rng, n, hi), turns: anyTurns(rng, n) };
}

const iota = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);

/** The edge wheels, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly WheelCase[] = [
  { banners: [9], turns: MAX_TURNS }, // one banner never moves
  { banners: [9], turns: BigInt(0) },
  { banners: iota(5), turns: BigInt(0) }, // no turns
  { banners: iota(5), turns: BigInt(1) }, // one slot: the gate banner goes last
  { banners: iota(5), turns: BigInt(4) }, // k = n - 1: the last banner comes to the gate
  { banners: iota(5), turns: BigInt(5) }, // one full lap
  { banners: iota(6), turns: BigInt(6) * BigInt(10) ** BigInt(17) }, // an exact multiple of n near the top of the range
  { banners: iota(7), turns: MAX_TURNS }, // 10^18 itself
  { banners: iota(7), turns: BigInt(4_294_967_297) }, // 2^32 + 1: an int cast reads 1, which is not the true remainder
  { banners: iota(10), turns: BigInt(2_147_483_648) }, // 2^31: an int cast goes negative
  { banners: [0, LIMIT], turns: BigInt(1) }, // both extremes swap
  { banners: [3, 3, 3, 1, 3], turns: BigInt(3) }, // repeats: only the 1 shows where the wheel stopped
  { banners: iota(2), turns: MAX_TURNS - BigInt(1) }, // odd count on two banners
  { banners: iota(8), turns: BigInt(12) }, // k = 4 = n / 2: the blocks are the same size
];

export function cases(seed: number): Record<PackageGroup, WheelCase[]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  const half = (n: number, offset: number): bigint => BigInt(n) * BigInt(5_000_000_000) + BigInt(Math.floor(n / 2) + offset);
  return {
    basic: Array.from({ length: 6 }, () => {
      const n = rng.int(2, 8);
      return { banners: wheel(rng, n, 30), turns: BigInt(rng.int(0, 2 * n)) };
    }),
    edge: EDGE_CASES.map((c) => ({ banners: [...c.banners], turns: c.turns })),
    random: Array.from({ length: 20 }, (_, i) => smallCase(rng, i % 2 === 0 ? 50 : 2000, i % 3 === 0 ? 5 : LIMIT)),
    perf: [
      { banners: wheel(rng, MAX_N, LIMIT), turns: half(MAX_N, 0) }, // k = n / 2: the worst case for slot-by-slot turning
      { banners: wheel(rng, MAX_N, LIMIT), turns: half(MAX_N, 1) }, // k = n / 2 + 1
      { banners: iota(MAX_N), turns: rng.bigTurns() },
      { banners: wheel(rng, MAX_N, 3), turns: MAX_TURNS }, // 10^18 mod 200,000 = 0: no visible turn
      { banners: wheel(rng, MAX_N - 1, LIMIT), turns: BigInt(2) ** BigInt(40) + BigInt(7) },
    ],
  };
}

/** The stated constraints: 1 ≤ n ≤ 200,000, every banner within 0..10⁹ and 0 ≤ turns ≤ 10¹⁸. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [bannersLine, turnsLine] = inputLines(input, 2);
    intArrayIn(bannersLine, { min: 1, max: MAX_N }, { lo: 0, hi: LIMIT }, "banners");
    const t = turnsLine.trim();
    if (!/^(0|[1-9]\d*)$/.test(t)) throw new Error(`turns is not a canonical non-negative integer: ${t.slice(0, 40)}`);
    if (BigInt(t) > MAX_TURNS) throw new Error(`turns = ${t} is above 10^18`);
  });
}

export const generator: PackageGenerator = {
  validate,
  generate(seed) {
    const c = cases(seed);
    return { basic: c.basic.map(toInput), edge: c.edge.map(toInput), random: c.random.map(toInput), perf: c.perf.map(toInput) };
  },
  stress(seed, count) {
    const rng = new Rng((seed ^ 0xa54ff53a) >>> 0);
    // Short wheels with a narrow value range; crank counts mix small, lap-sized and past-int values.
    return Array.from({ length: count }, () => smallCase(rng, 12, 4)).map(toInput);
  },
};
