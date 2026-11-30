import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "gate-tally",
  title: "Gate Tally",
  arena: 1,
  difficulty: "easy",
  patterns: ["hashing", "linear-scan"],
  similar: [
    {
      name: "LeetCode 1636. Sort Array by Increasing Frequency (counting step)",
      url: "https://leetcode.com/problems/sort-array-by-increasing-frequency/",
    },
  ],
  sheetRef: { sheetNo: [31], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "gateTally",
    returns: "vector<int>",
    params: [{ type: "vector<int>&", name: "passes" }],
  },
  constraints: ["1 ≤ n ≤ 100,000", "−10⁹ ≤ passes[i] ≤ 10⁹", "Ties at either end go to the smaller id"],
  samples: [
    { input: "passes = [4, 2, 4, 9, 2, 4]", output: "[4, 9]", note: "gate 4 passes three times, gate 9 once" },
    { input: "passes = [9, 4, 4, 9, 6]", output: "[4, 6]", note: "9 and 4 tie on two passes; 4 is the smaller id" },
    { input: "passes = [-3]", output: "[-3, -3]", note: "one gate is both the busiest and the quietest" },
  ],
  wrong: { "first-seen-tie.cpp": "WA", "zero-quiet.cpp": "WA", "rescan-each.cpp": "TLE" },
  battle: {
    deck: [
      { id: "hashing", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "two-pointers", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "heap-top-k", cost: 4 },
      { id: "sliding-window", cost: 3 },
      { id: "recursion-tree", cost: 3 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "tied-crowd", kind: "twin", lane: "left", spawnAtSec: 35, counter: "pick-busiest" },
      { id: "no-gate-zero", kind: "void", lane: "right", spawnAtSec: 65, counter: "seed-extremes" },
      { id: "scale", kind: "juggernaut", lane: "left", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Recounting each pass's gate by scanning the whole log is correct. How does it grow?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 2,
      note: "n passes, each recounted with a scan of n: 10¹⁰ comparisons at n = 100,000. Counting once and remembering the counts removes the repeated work.",
    },
    complexity: {
      time: { prompt: "Time complexity (average)", options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], answer: 2 },
      space: { prompt: "Extra space", options: ["O(1)", "O(n)", "O(log n)"], answer: 1 },
      derivation: {
        prompt: "Why?",
        options: [
          "One pass makes an average O(1) map update per pass, a second pass reads each distinct id once, and the map holds up to n ids",
          "Sorting the ids first costs n log n, then one sweep counts the runs",
          "Each id is recounted by scanning the log",
        ],
        answer: 0,
      },
    },
  },
};
