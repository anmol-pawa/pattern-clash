/**
 * Seeded inputs for Empty Slots Last. Expected outputs are never computed here: `npm run content:tests` runs the
 * reference on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: an empty slot before parcels whose order a front/back swap would scramble,
 * a parcel after an empty slot (a compaction that never clears the tail leaves a stale copy), all-empty and
 * all-parcel shelves, and negative tags (only 0 marks an empty slot). One perf shelf is empty except for its last 1,000 slots, so
 * erasing each empty slot shifts about n² values.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intArrayIn } from "@/lib/content/validate";

const LIMIT = 1_000_000_000;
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

const toInput = (slots: readonly number[]): string => `[${slots.join(",")}]`;

/** Each slot is empty with probability `emptyPct`%, otherwise a non-zero tag in [-bound, bound]. */
function randomShelf(rng: Rng, n: number, bound: number, emptyPct: number): number[] {
  return Array.from({ length: n }, () => {
    if (rng.int(1, 100) <= emptyPct) return 0;
    const v = rng.int(1, bound);
    return rng.int(0, 1) === 0 ? v : -v;
  });
}

/** The edge shelves, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_SHELVES: readonly (readonly number[])[] = [
  [0], // a single empty slot
  [7], // a single parcel
  [0, 0, 0, 0], // every slot empty
  [1, 2, 3, 4], // no empty slot: nothing may move
  [0, 1, 2, 3], // a front/back swap would reverse the parcels
  [1, 0], // the empty slot is already at the back: nothing may change
  [0, 0, 5], // a parcel after empty slots must not leave a stale copy at the end
  [4, 0, -4, 0, 4, 0], // duplicate and negative tags, alternating with empty slots
  [-LIMIT, 0, LIMIT, 0, -1], // both extremes
  [3, 1, 4, 1, 5, 0, 0, 0], // empty slots already at the back
];

export function cases(seed: number): Record<PackageGroup, number[][]> {
  const rng = new Rng((seed ^ 0x3c6ef372) >>> 0);
  const mostlyEmpty = [...Array.from({ length: MAX_N - 1000 }, () => 0), ...randomShelf(rng, 1000, LIMIT, 0)];
  return {
    basic: Array.from({ length: 6 }, () => randomShelf(rng, rng.int(1, 8), 9, 40)),
    edge: EDGE_SHELVES.map((shelf) => [...shelf]),
    random: Array.from({ length: 20 }, () => randomShelf(rng, rng.int(10, 2000), LIMIT, rng.int(10, 70))),
    perf: [mostlyEmpty, randomShelf(rng, MAX_N, LIMIT, 30)],
  };
}

/** The stated constraints: 1 ≤ n ≤ 100,000 and every tag within ±10⁹. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intArrayIn(line, { min: 1, max: MAX_N }, { lo: -LIMIT, hi: LIMIT }, "slots");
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
    // Short shelves with a narrow tag band and many empty slots make duplicates and runs of zeros common.
    return Array.from({ length: count }, () => toInput(randomShelf(rng, rng.int(1, 12), 3, 45)));
  },
};
