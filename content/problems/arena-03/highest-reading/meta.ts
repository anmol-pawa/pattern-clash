import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "highest-reading",
  title: "Highest Reading",
  arena: 3,
  difficulty: "easy",
  patterns: ["linear-scan", "heap-top-k"],
  // No well-known judge carries this exact task under a stable URL; left empty rather than pointing at an unchecked link.
  similar: [],
  sheetRef: { sheetNo: [39], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "highestReading",
    returns: "int",
    params: [{ type: "vector<int>&", name: "readings" }],
  },
  constraints: ["1 ≤ n ≤ 100,000", "−10⁹ ≤ readings[i] ≤ 10⁹"],
  samples: [
    { input: "readings = [4, 9, 2, 9, 1]", output: "9", note: "the highest value appears twice; report it once" },
    { input: "readings = [-7, -3, -12]", output: "-3", note: "every reading is below zero" },
    { input: "readings = [6]", output: "6", note: "a single reading is its own maximum" },
  ],
  wrong: { "zero-start.cpp": "WA", "skip-last.cpp": "WA", "beats-everyone.cpp": "TLE" },
  battle: {
    deck: [
      { id: "linear-scan", cost: 2 },
      { id: "heap-top-k", cost: 4 },
      { id: "two-pointers", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "binary-search", cost: 2 },
      { id: "sliding-window", cost: 3 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "below-zero", kind: "subzero", lane: "right", spawnAtSec: 45, counter: "seed-from-first" },
      { id: "scale", kind: "juggernaut", lane: "left", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Sorting a copy and taking its last value works. How does that grow?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 1,
      note: "Sorting does about n log₂ n ≈ 1.7 × 10⁶ comparisons at n = 100,000 and copies the array: fast enough, but much more work than one maximum needs.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], answer: 2 },
      space: { prompt: "Extra space", options: ["O(1)", "O(n)", "O(log n)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "One pass compares each reading once with a single running best; nothing else is stored",
          "Sorting dominates the cost",
          "Each reading is compared with every other reading",
        ],
        answer: 0,
      },
    },
  },
};
