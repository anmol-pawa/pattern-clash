/**
 * Seeded inputs for Relay Lanterns. Expected outputs are never computed here: `npm run content:tests` runs the reference
 * on these inputs and stores the result in tests.json.
 *
 * The edge group plants each trap on purpose: one runner (a carry that stops at runner 1 loses their lantern), 12
 * runners (the last count whose orders are still below the modulus), 13 runners (the first count where the orders
 * need the modulus, and where 32-bit products start to wrap), and the 2,000-runner maximum, which is also the deepest
 * recursion the package allows (2,001 frames). The perf group repeats near-maximum relays.
 */
import { nextRandom } from "@/lib/battle/rng";
import type { PackageGenerator, PackageGroup } from "@/lib/content/schema";
import { checkInput, inputLines, intIn } from "@/lib/content/validate";

/** At most 2,000 runners, so each recursion stays near 2,000 frames, well under the ~4,000-frame budget. */
export const MAX_RUNNERS = 2_000;

class Rng {
  constructor(private state: number) {}
  /** Integer in [lo, hi]. */
  int(lo: number, hi: number): number {
    const [r, next] = nextRandom(this.state);
    this.state = next;
    return lo + Math.floor(r * (hi - lo + 1));
  }
}

const toInput = (n: number): string => String(n);

/** The edge relays, exported so tests can check each one stays inside the stated constraints. */
export const EDGE_CASES: readonly number[] = [
  1, // one runner: a carry that stops at runner 1 never adds their lantern
  2,
  12, // 12! is the largest factorial below the modulus
  13, // 13! is the first that needs the modulus; 32-bit products wrap from here on
  MAX_RUNNERS, // the deepest allowed recursion
];

export function cases(seed: number): Record<PackageGroup, number[]> {
  const rng = new Rng((seed ^ 0x510e527f) >>> 0);
  return {
    basic: Array.from({ length: 6 }, () => rng.int(1, 10)),
    edge: [...EDGE_CASES],
    random: Array.from({ length: 16 }, () => rng.int(1, MAX_RUNNERS)),
    perf: [MAX_RUNNERS, MAX_RUNNERS - 11, rng.int(MAX_RUNNERS - 100, MAX_RUNNERS)],
  };
}

/** The stated constraint: 1 ≤ n ≤ 2,000 runners. */
export function validate(input: string): string | null {
  return checkInput(() => {
    const [line] = inputLines(input, 1);
    intIn(line, 1, MAX_RUNNERS, "n");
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
    return Array.from({ length: count }, () => toInput(rng.int(1, rng.int(0, 1) === 0 ? 20 : MAX_RUNNERS)));
  },
};
