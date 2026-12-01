import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "moss-rings",
  title: "Moss Rings",
  arena: 1,
  difficulty: "easy",
  patterns: ["recursion-tree", "dp-1d"],
  similar: [{ name: "LeetCode 509. Fibonacci Number", url: "https://leetcode.com/problems/fibonacci-number/" }],
  sheetRef: { sheetNo: [28], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "mossRings",
    returns: "int",
    params: [{ type: "int", name: "n" }],
  },
  constraints: ["0 ≤ n ≤ 3,000", "Tuft counts are reported modulo 1,000,000,007"],
  samples: [
    { input: "n = 6", output: "8", note: "rings 0 to 6 hold 0, 1, 1, 2, 3, 5 and 8 tufts" },
    { input: "n = 0", output: "0", note: "the centre of the garden is bare" },
    { input: "n = 50", output: "586268941", note: "ring 50 holds 12,586,269,025 tufts, so only the remainder is reported" },
  ],
  wrong: { "plain-split.cpp": "TLE", "unstored-memo.cpp": "TLE", "shifted-seed.cpp": "WA", "late-reduce.cpp": "WA" },
  battle: {
    deck: [
      { id: "recursion-tree", cost: 3 },
      { id: "dp-1d", cost: 3 },
      { id: "backtracking", cost: 3 },
      { id: "number-theory", cost: 2 },
      { id: "linear-scan", cost: 2 },
      { id: "prefix-sum", cost: 2 },
      { id: "digit-math", cost: 2 },
      { id: "two-pointers", cost: 3 },
    ],
    threats: [
      { id: "bare-centre", kind: "void", lane: "left", spawnAtSec: 35, counter: "ring-base" },
      { id: "recount-swarm", kind: "juggernaut", lane: "right", spawnAtSec: 60, counter: "memo-check" },
      { id: "wrapped-tufts", kind: "overflow", lane: "left", spawnAtSec: 80, counter: "ring-step" },
      { id: "outer-ring", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt:
        "The first gardener counts ring n by asking for ring n − 1 and ring n − 2, and each of those asks for its own two inner rings, all from scratch. How does the number of calls grow?",
      options: ["O(n)", "O(n²)", "O(2ⁿ)"],
      answer: 2,
      note: "The calls form a tree that branches twice per ring, so they grow exponentially: about 1.6ⁿ, bounded by 2ⁿ. Ring 30 already takes about 2.7 million calls, and ring 50 about 40 billion.",
    },
    complexity: {
      time: {
        prompt: "Time with the memo, for ring n",
        options: ["O(log n)", "O(n)", "O(n²)", "O(2ⁿ)"],
        answer: 1,
      },
      space: {
        prompt: "Extra space",
        options: ["O(1)", "O(n): the memo plus a call stack n frames deep", "O(2ⁿ)"],
        answer: 1,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "Each ring is worked out once, with O(1) work besides its two lookups; every repeated request is a memo hit",
          "The recursion still branches twice per ring, but the modulo keeps each call cheap",
          "The memo halves the number of rings on every call",
        ],
        answer: 0,
      },
    },
  },
};
