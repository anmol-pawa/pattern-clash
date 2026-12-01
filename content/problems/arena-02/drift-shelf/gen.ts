/**
 * Seeded inputs for Drift Shelf. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * Every shelf is built so the promise holds: start from distinct values in order, then apply moves that keep each
 * book within k slots of its sorted place (neighbour-window swaps that are re-checked, or whole blocks of k + 1
 * reversed, which is the most disorder the promise allows). Basic, edge and random stay at n ≤ 2,000, so the
 * full-pass bubble sort is correct there and only the perf shelves (n = 200,000) expose it.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn, intIn } from "@/lib/content/validate";

export const MAX_N = 200_000;
export const MAX_K = 20;
const LIMIT = 1_000_000_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

export interface ShelfCase {
  books: number[];
  k: number;
}

export interface Shape {
  n: number;
  k: number;
  /** "scatter": random swaps that keep the promise; "blocks": reverse every run of k + 1; "sorted"; "reversed" (needs k ≥ n − 1). */
  mix: "scatter" | "blocks" | "sorted" | "reversed";
  /** Largest gap between neighbouring values once sorted (values stay ≤ 10⁹). */
  gap: number;
}

/** n distinct values in increasing order, starting at a random low point that leaves room for every gap. */
function increasing(rng: Rng, n: number, gap: number): number[] {
  const out: number[] = [];
  let v = rng.int(1, Math.max(1, LIMIT - n * gap));
  for (let i = 0; i < n; i += 1) {
    out.push(v);
    v += rng.int(1, gap);
  }
  return out;
}

/** Reorders `rank` (rank[i] = sorted place of the book at slot i) so every |rank[i] − i| ≤ k still holds. */
function scatter(rng: Rng, rank: number[], k: number): void {
  const n = rank.length;
  if (k === 0 || n < 2) return;
  for (let t = 0; t < 3 * n; t += 1) {
    const i = rng.int(0, n - 2);
    const j = Math.min(n - 1, i + rng.int(1, k));
    if (Math.abs(rank[i] - j) <= k && Math.abs(rank[j] - i) <= k) [rank[i], rank[j]] = [rank[j], rank[i]];
  }
}

function build(rng: Rng, s: Shape): ShelfCase {
  const values = increasing(rng, s.n, s.gap);
  const rank = Array.from({ length: s.n }, (_, i) => i);
  if (s.mix === "scatter") scatter(rng, rank, s.k);
  if (s.mix === "reversed") rank.reverse();
  if (s.mix === "blocks") {
    for (let start = 0; start < s.n; start += s.k + 1) {
      const end = Math.min(s.n, start + s.k + 1);
      const block = rank.slice(start, end).reverse();
      for (let i = 0; i < block.length; i += 1) rank[start + i] = block[i];
    }
  }
  return { books: rank.map((r) => values[r]), k: s.k };
}

const toInput = ({ books, k }: ShelfCase): string => `[${books.join(",")}]\n${k}`;

/** The edge shelves, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_SHAPES: readonly Shape[] = [
  { n: 1, k: 0, mix: "sorted", gap: 5 }, // a single book: nothing to swap
  { n: 7, k: 0, mix: "sorted", gap: 5 }, // k = 0 promises a sorted shelf
  { n: 3, k: 2, mix: "reversed", gap: 3 }, // [c, b, a]: 3 swaps, where halved drift says 2 and selection says 1
  { n: 21, k: 20, mix: "reversed", gap: 10 }, // the widest drift fully used: 210 swaps
  { n: 12, k: 1, mix: "blocks", gap: 4 }, // neighbour pairs flipped: 6 swaps
  { n: 40, k: 3, mix: "blocks", gap: LIMIT / 50 }, // values spread up to 10⁹
];

export function cases(seed: number): Record<PackageGroup, ShelfCase[]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  const random = (n: number, kMax: number): Shape => ({
    n,
    k: rng.int(1, Math.min(kMax, n - 1)),
    mix: rng.int(0, 3) === 0 ? "blocks" : "scatter",
    gap: rng.int(1, 1000),
  });
  return {
    basic: Array.from({ length: 6 }, () => build(rng, random(rng.int(3, 9), 4))),
    edge: EDGE_SHAPES.map((s) => build(rng, s)),
    random: Array.from({ length: 16 }, () => build(rng, random(rng.int(10, 2000), MAX_K))),
    perf: [
      build(rng, { n: MAX_N, k: MAX_K, mix: "blocks", gap: 1000 }),
      build(rng, { n: MAX_N, k: MAX_K, mix: "scatter", gap: 1000 }),
      build(rng, { n: MAX_N, k: 0, mix: "sorted", gap: 1000 }),
    ],
  };
}

/** The stated constraints, including the promise that every book is within k slots of its sorted place. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [booksLine, kLine] = inputLines(input, 2);
    const books = intArrayIn(booksLine, { min: 1, max: MAX_N }, { lo: 1, hi: LIMIT }, "books");
    const k = intIn(kLine, 0, Math.min(MAX_K, books.length - 1), "k");
    const sorted = [...books].sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i += 1) {
      if (sorted[i] === sorted[i - 1]) throw new Error(`catalogue number ${sorted[i]} appears twice`);
    }
    const place = new Map(sorted.map((v, i) => [v, i] as const));
    books.forEach((v, i) => {
      const p = place.get(v) ?? i;
      if (Math.abs(p - i) > k) throw new Error(`books[${i}] = ${v} is ${Math.abs(p - i)} slots from its place, more than k = ${k}`);
    });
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
    return Array.from({ length: count }, () => {
      const n = rng.int(1, 14);
      const k = rng.int(0, Math.min(6, n - 1));
      const mix = k === n - 1 && rng.int(0, 2) === 0 ? "reversed" : rng.int(0, 3) === 0 ? "blocks" : "scatter";
      return toInput(build(rng, { n, k, mix, gap: rng.int(1, 4) }));
    });
  },
};
