import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "pair-to-target",
  title: "Pair to Target",
  arena: 3,
  difficulty: "easy",
  patterns: ["hashing", "two-pointers"],
  similar: [{ name: "LeetCode 1. Two Sum", url: "https://leetcode.com/problems/two-sum/" }],
  sheetRef: { sheetNo: [53], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "pairToTarget",
    returns: "vector<int>",
    params: [
      { type: "vector<int>&", name: "nums" },
      { type: "int", name: "target" },
    ],
  },
  constraints: ["2 ≤ n ≤ 100,000", "−10⁹ ≤ nums[i], target ≤ 10⁹", "Exactly one valid pair exists"],
  samples: [
    { input: "nums = [3, 8, 5, 12], target = 17", output: "[2, 3]", note: "5 + 12 = 17" },
    { input: "nums = [-2, 7, 4], target = 2", output: "[0, 2]", note: "−2 + 4 = 2" },
    { input: "nums = [6, 6], target = 12", output: "[0, 1]", note: "two equal values at different positions" },
  ],
  wrong: { "insert-first.cpp": "WA", "sorted-positions.cpp": "WA", "all-pairs.cpp": "TLE" },
  battle: {
    deck: [
      { id: "two-pointers", cost: 3 },
      { id: "sliding-window", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "binary-search", cost: 2 },
      { id: "monotonic-stack", cost: 4 },
      { id: "heap-top-k", cost: 4 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "dupes", kind: "twin", lane: "right", spawnAtSec: 45, counter: "check-before-insert" },
      { id: "scale", kind: "juggernaut", lane: "left", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "The obvious approach checks every pair of positions. How does it grow?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 2,
      note: "Every pair is n(n−1)/2 checks: at n = 100,000 that is about 5 × 10⁹, far beyond a one-second budget.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], answer: 2 },
      space: { prompt: "Space complexity", options: ["O(1)", "O(n)", "O(n²)"], answer: 1 },
      derivation: {
        prompt: "Why?",
        options: [
          "One pass; each step does one average O(1) lookup and one insert, and the map holds at most n entries",
          "The map keeps its keys sorted, so lookups are logarithmic",
          "Two nested loops over the array",
        ],
        answer: 0,
      },
    },
  },
};
