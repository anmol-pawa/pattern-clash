/**
 * Seeded inputs for Tide Motto. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * Mottos are built three ways: mirrored (a true motto with random case and marks sprinkled in), near-miss (a mirrored
 * motto with one kept character changed) and plain random text. The edge group plants each trap on purpose: one
 * character, marks only (nothing kept, so it reads the same), two different neighbours (a walk that stops one step
 * early never compares them), case twins, a digit facing a letter, and a true and a false motto whose only difference
 * is the middle pair. The perf group reaches the 6,000-character maximum, which is also the deepest recursion the
 * package allows (3,001 frames when every character is kept).
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines } from "@/lib/content/validate";

/** At most 6,000 characters, so at most 3,001 nested calls, under the ~4,000-frame budget. */
export const MAX_LENGTH = 6_000;

const KEPT = "abcdefghijklmnopqrstuvwxyz0123456789";
/** Marks the reading ignores. Quotes and backslashes are left out so every motto is a plain string literal. */
export const MARKS = " ,.!?:;-'";

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
  pick(chars: string): string {
    return chars[this.int(0, chars.length - 1)];
  }
}

const toInput = (motto: string): string => `"${motto}"`;

/** Gives each letter a random case and inserts marks (each slot with chance `markPct`%), never past `maxLen`. */
function dress(rng: Rng, core: string, markPct: number, maxLen: number): string {
  let out = "";
  for (let i = 0; i < core.length; ++i) {
    const remaining = core.length - i;
    while (out.length + remaining < maxLen && rng.int(1, 100) <= markPct) out += rng.pick(MARKS);
    out += rng.int(0, 1) === 0 ? core[i] : core[i].toUpperCase();
  }
  return out;
}

/** A mirrored core of `kept` lower-case letters and digits drawn from `alphabet`. */
function mirroredCore(rng: Rng, kept: number, alphabet: string): string {
  const half = Array.from({ length: Math.floor(kept / 2) }, () => rng.pick(alphabet)).join("");
  const middle = kept % 2 === 1 ? rng.pick(alphabet) : "";
  return half + middle + [...half].reverse().join("");
}

/** Changes the kept character at `at` (in the first half) so it no longer matches its mirror. */
function breakAt(rng: Rng, core: string, at: number, alphabet: string): string {
  const mirror = core[core.length - 1 - at];
  let c = mirror;
  while (c === mirror) c = rng.pick(alphabet);
  return core.slice(0, at) + c + core.slice(at + 1);
}

type Shape = "mirror" | "miss" | "random";
const SHAPES: readonly Shape[] = ["mirror", "miss", "random"];

/** One motto of at most `maxLen` characters with kept characters from `alphabet`. */
function motto(rng: Rng, shape: Shape, maxLen: number, alphabet: string): string {
  const markPct = rng.int(0, 30);
  if (shape === "random") {
    const len = rng.int(1, maxLen);
    return Array.from({ length: len }, () => {
      if (rng.int(1, 100) <= markPct) return rng.pick(MARKS);
      const c = rng.pick(alphabet);
      return rng.int(0, 1) === 0 ? c : c.toUpperCase();
    }).join("");
  }
  let core = mirroredCore(rng, rng.int(1, Math.max(1, Math.floor(maxLen * 0.8))), alphabet);
  if (shape === "miss" && core.length >= 2) core = breakAt(rng, core, rng.int(0, Math.floor(core.length / 2) - 1), alphabet);
  return dress(rng, core, markPct, maxLen);
}

/** The edge mottos, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly string[] = [
  "q", // one character reads the same both ways
  "?! ...", // nothing is kept, so there is nothing to disagree
  "ab", // two different neighbours: a walk that stops one step early never compares them
  "Aa", // case twins: they match once both are folded to lower case
  "0P", // a digit facing a letter never matches
  "Raw tide, 3 3 edit war!", // marks and spaces sit in different places on each side
  "Raw tide, 3 4 edit war!", // only the middle pair differs
  "7", // a lone digit
];

export function cases(seed: number): Record<PackageGroup, string[]> {
  const rng = new Rng((seed ^ 0x1f83d9ab) >>> 0);
  const deepMiss = breakAt(rng, mirroredCore(rng, MAX_LENGTH, KEPT), MAX_LENGTH / 2 - 1, KEPT);
  return {
    basic: Array.from({ length: 6 }, (_, i) => motto(rng, SHAPES[i % 3], 12, "ab12")),
    edge: [...EDGE_CASES],
    random: Array.from({ length: 18 }, (_, i) => motto(rng, SHAPES[i % 3], rng.int(20, 400), i % 2 === 0 ? "ab1" : KEPT)),
    perf: [
      mirroredCore(rng, MAX_LENGTH, KEPT), // every character kept: 3,001 nested calls
      deepMiss, // the only mismatch is the middle pair, reached after 3,000 calls
      dress(rng, mirroredCore(rng, 4_000, "xy7"), 40, MAX_LENGTH),
      Array.from({ length: MAX_LENGTH }, () => rng.pick(MARKS)).join(""), // marks only: the first call skips them all
    ],
  };
}

/** The stated constraint: 1 to 6,000 printable ASCII characters, with no quotes or backslashes. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    if (line.length < 2 || !line.startsWith('"') || !line.endsWith('"')) throw new Error("motto is not a string literal");
    const body = line.slice(1, -1);
    if (body.length < 1 || body.length > MAX_LENGTH) throw new Error(`motto has ${body.length} characters, outside [1, ${MAX_LENGTH}]`);
    for (const c of body) {
      const code = c.charCodeAt(0);
      if (code < 32 || code > 126 || c === '"' || c === "\\") throw new Error(`motto has a character outside the allowed set: ${JSON.stringify(c)}`);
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
    const rng = new Rng((seed ^ 0x5be0cd19) >>> 0);
    // Mostly short mottos over a tiny alphabet, so true and false answers both come up often; every tenth is long.
    return Array.from({ length: count }, (_, i) =>
      toInput(i % 10 === 9 ? motto(rng, SHAPES[i % 3], MAX_LENGTH, KEPT) : motto(rng, SHAPES[i % 3], rng.int(1, 16), "ab1")),
    );
  },
};
