/**
 * Seeded inputs for Lantern Census. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The street is a shuffle of 0..n with one number removed; the slip is a shuffle of distinct pair codes, each twice,
 * plus one stray. The edge group plants each trap: an empty street, the dark lantern at 0 and at n, a one-pane slip,
 * a stray of 0, negative codes and a stray that is the largest code (which a sort-and-pair scan defaulting to the
 * front gets wrong). Every perf case keeps the dark lantern in the upper half of the street and the stray in the back
 * half of the slip, so a search per lantern number and a count per pane both cost about 10¹⁰ steps.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const LIMIT = 1_000_000_000;
const MAX_STREET = 200_000;
const MAX_SLIP = 199_999;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
  /** Fisher-Yates shuffle of a fresh copy. */
  shuffle<T>(xs: readonly T[]): T[] {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; --i) {
      const j = this.int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
}

interface CensusCase {
  lit: number[];
  panes: number[];
}

const toInput = ({ lit, panes }: CensusCase): string => `[${lit.join(",")}]\n[${panes.join(",")}]`;

/** The burning lanterns of a street 0..n whose lantern `dark` is out, in watch order. */
function street(rng: Rng, n: number, dark: number): number[] {
  return rng.shuffle(Array.from({ length: n + 1 }, (_, v) => v).filter((v) => v !== dark));
}

/** `pairs` distinct codes from [lo, hi], all different from `stray`. Requires the range to hold enough codes. */
function distinctCodes(rng: Rng, pairs: number, lo: number, hi: number, stray: number): number[] {
  const seen = new Set<number>([stray]);
  while (seen.size < pairs + 1) seen.add(rng.int(lo, hi));
  seen.delete(stray);
  return [...seen];
}

/** A shuffled slip of `pairs` twin codes plus the stray. */
function slip(rng: Rng, pairs: number, lo: number, hi: number, stray: number): number[] {
  const codes = distinctCodes(rng, pairs, lo, hi, stray);
  return rng.shuffle([...codes, ...codes, stray]);
}

/** A random case with up to `nMax` lanterns and `pairsMax` twin codes, from a narrow or a wide code range. */
function smallCase(rng: Rng, nMax: number, pairsMax: number, narrow: boolean): CensusCase {
  const n = rng.int(0, nMax);
  const pairs = rng.int(0, pairsMax);
  const span = narrow ? pairs + 5 : LIMIT;
  const stray = rng.int(-span, span);
  return { lit: street(rng, n, rng.int(0, n)), panes: slip(rng, pairs, -span, span, stray) };
}

/** A perf case: the dark lantern sits in the upper half, the stray in the back half of the slip. */
function perfCase(rng: Rng, dark: number, strayAtEnd: boolean, lo: number, hi: number): CensusCase {
  const pairs = (MAX_SLIP - 1) / 2;
  const stray = rng.int(lo, hi);
  const codes = distinctCodes(rng, pairs, lo, hi, stray);
  const twins = rng.shuffle([...codes, ...codes]);
  const at = strayAtEnd ? twins.length : rng.int(twins.length / 2, twins.length);
  return { lit: street(rng, MAX_STREET, dark), panes: [...twins.slice(0, at), stray, ...twins.slice(at)] };
}

/** The edge cases, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly CensusCase[] = [
  { lit: [], panes: [5] }, // empty street: lantern 0 is dark; one pane is its own stray
  { lit: [0], panes: [0] }, // the dark lantern is n = 1; the stray code is 0
  { lit: [1], panes: [-3] }, // the dark lantern is 0; a negative stray
  { lit: [0, 1, 2, 3], panes: [2, 2, 9] }, // listed in order, n is dark; the stray is the largest code
  { lit: [3, 2, 1], panes: [9, 2, 2] }, // listed backwards, 0 is dark; largest stray first on the slip
  { lit: [4, 2, 0, 1], panes: [-7, 4, -7, 4, 8] }, // the dark lantern sits in the middle; the largest code is the stray
  { lit: [2, 0], panes: [0, 6, 6] }, // the dark lantern is 1; the stray 0 cancels nothing visible
  { lit: [5, 1, 4, 0, 2], panes: [-LIMIT, LIMIT, -LIMIT] }, // both extremes; the stray is 10⁹
  { lit: [1, 2, 3, 4, 5, 6, 7], panes: [LIMIT, -1, LIMIT, -2, -1] }, // dark 0 on a longer street; negative stray
  { lit: [0, 1, 2, 3, 4, 5, 6], panes: [3, 1, 3, 1, 2] }, // dark n; stray in the middle of the values
];

export function cases(seed: number): Record<PackageGroup, CensusCase[]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => smallCase(rng, 8, 4, true)),
    edge: EDGE_CASES.map((c) => ({ lit: [...c.lit], panes: [...c.panes] })),
    random: Array.from({ length: 20 }, (_, i) => smallCase(rng, i % 2 === 0 ? 30 : 2000, i % 2 === 0 ? 15 : 999, i % 3 !== 2)),
    perf: [
      perfCase(rng, MAX_STREET, true, -LIMIT, LIMIT), // the last lantern is dark, the stray is the last pane
      perfCase(rng, rng.int(MAX_STREET / 2, MAX_STREET - 1), false, -LIMIT, LIMIT),
      perfCase(rng, rng.int(MAX_STREET / 2, MAX_STREET), true, 0, 200_000), // dense small codes
      perfCase(rng, MAX_STREET - 1, false, -LIMIT, -1), // every code negative
    ],
  };
}

/** The stated constraints: a street of distinct numbers from 0..n, and an odd slip where exactly one code is alone. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [litLine, paneLine] = inputLines(input, 2);
    const lit = intArrayIn(litLine, { min: 0, max: MAX_STREET }, { lo: 0, hi: MAX_STREET }, "lit");
    const seenLit = new Set<number>();
    for (const v of lit) {
      if (v > lit.length) throw new Error(`lit holds ${v}, above n = ${lit.length}`);
      if (seenLit.has(v)) throw new Error(`lit holds ${v} twice`);
      seenLit.add(v);
    }
    const panes = intArrayIn(paneLine, { min: 1, max: MAX_SLIP }, { lo: -LIMIT, hi: LIMIT }, "panes");
    const counts = new Map<number, number>();
    for (const p of panes) counts.set(p, (counts.get(p) ?? 0) + 1);
    let alone = 0;
    for (const [code, c] of counts) {
      if (c === 1) ++alone;
      else if (c !== 2) throw new Error(`pane ${code} appears ${c} times`);
    }
    if (alone !== 1) throw new Error(`${alone} codes appear once, expected exactly 1`);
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
    // Short streets and slips over a narrow code range: dark 0 and n, stray 0 and negative strays are all common.
    return Array.from({ length: count }, () => smallCase(rng, 8, 4, true)).map(toInput);
  },
};
