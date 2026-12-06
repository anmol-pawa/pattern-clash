import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "second-summit",
  title: "Second Summit",
  arena: 3,
  difficulty: "easy",
  patterns: ["linear-scan", "sorting"],
  // The closest well-known task (second largest distinct value) has no stable public judge URL; left empty rather than
  // pointing at an unchecked link.
  similar: [],
  sheetRef: { sheetNo: [40], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "secondSummit",
    returns: "int",
    params: [{ type: "vector<int>&", name: "peaks" }],
  },
  constraints: ["1 ≤ n ≤ 100,000", "0 ≤ peaks[i] ≤ 10⁹", "Return −1 when no height sits strictly below the highest"],
  samples: [
    { input: "peaks = [12, 30, 30, 7, 25]", output: "25", note: "30 is logged twice and takes first place once; 25 is the tallest height below it" },
    { input: "peaks = [40, 3, 18, 9]", output: "18", note: "the highest height comes first, so second place is decided later" },
    { input: "peaks = [6, 6, 6]", output: "-1", note: "every height is equal: no silver pin" },
  ],
  wrong: { "tie-climbs.cpp": "WA", "old-top-lost.cpp": "WA", "both-from-first.cpp": "WA", "ask-everyone.cpp": "TLE" },
  battle: {
    deck: [
      { id: "linear-scan", cost: 2 },
      { id: "sorting", cost: 3 },
      { id: "heap-top-k", cost: 4 },
      { id: "two-pointers", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "binary-search", cost: 2 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "tied-top", kind: "twin", lane: "left", spawnAtSec: 35, counter: "below-top-only" },
      { id: "lone-summit", kind: "void", lane: "right", spawnAtSec: 60, counter: "seed-none" },
      { id: "rising-ridge", kind: "juggernaut", lane: "left", spawnAtSec: 85, counter: "drop-old-top" },
      { id: "flat-range", kind: "deepdiver", lane: "right", spawnAtSec: 110, counter: "test:perf" },
    ],
    brute: {
      prompt: "Sorting a copy from highest to lowest and walking past the top works. How does that grow?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 1,
      note: "About n log₂ n ≈ 1.7 × 10⁶ comparisons at n = 100,000, plus a full copy: fast enough, but it orders every height when only two matter.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], answer: 2 },
      space: { prompt: "Extra space", options: ["O(1)", "O(n)", "O(log n)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "One pass; each height is compared with at most two running values, and only those two are stored",
          "Sorting dominates the cost",
          "Each height is checked against every other height",
        ],
        answer: 0,
      },
    },
  },
};
