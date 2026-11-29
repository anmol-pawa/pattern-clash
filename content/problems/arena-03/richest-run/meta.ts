import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "richest-run",
  title: "Richest Run",
  arena: 3,
  difficulty: "medium",
  patterns: ["kadane", "prefix-sum"],
  similar: [{ name: "LeetCode 53. Maximum Subarray", url: "https://leetcode.com/problems/maximum-subarray/" }],
  sheetRef: { sheetNo: [56], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "richestRun",
    returns: "long long",
    params: [{ type: "vector<int>&", name: "ledger" }],
  },
  constraints: ["1 ≤ n ≤ 100,000", "−10⁹ ≤ ledger[i] ≤ 10⁹", "A run is one or more consecutive days"],
  samples: [
    { input: "ledger = [4, -10, 3, 3]", output: "6", note: "the −10 is too deep to carry: start again after it" },
    { input: "ledger = [5, -1, 5]", output: "9", note: "a small dip between two gains is worth keeping" },
    { input: "ledger = [-7, -3, -12]", output: "-3", note: "every day is a loss, and the run must hold at least one day" },
  ],
  wrong: { "zero-floor.cpp": "WA", "cut-at-dip.cpp": "WA", "int-total.cpp": "WA", "prefix-pairs.cpp": "TLE" },
  battle: {
    deck: [
      { id: "kadane", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "sliding-window", cost: 3 },
      { id: "two-pointers", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "dp-2d", cost: 4 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "all-losses", kind: "subzero", lane: "right", spawnAtSec: 35, counter: "seed-best" },
      { id: "worth-the-dip", kind: "twin", lane: "left", spawnAtSec: 65, counter: "carry-or-restart" },
      { id: "scale", kind: "juggernaut", lane: "left", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Trying every first day and extending the last day with a running total is correct. How does that grow?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 2,
      note: "About n²/2 = 5 × 10⁹ additions at n = 100,000: at or beyond a 2-second limit, and slower graders fail it outright. The fix is to stop re-adding the same days for every start.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], answer: 2 },
      space: { prompt: "Extra space", options: ["O(1)", "O(n)", "O(log n)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "Each day is read once and makes one carry-or-restart choice; only two running totals are stored",
          "Every (start, end) pair is checked once using prefix totals",
          "The ledger is split in half and the best run crossing the middle is combined",
        ],
        answer: 0,
      },
    },
  },
};
