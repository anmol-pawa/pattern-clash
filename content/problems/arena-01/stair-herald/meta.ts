import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "stair-herald",
  title: "Stair Herald",
  arena: 1,
  difficulty: "easy",
  patterns: ["recursion-tree", "linear-scan"],
  similar: [],
  sheetRef: { sheetNo: [21, 22, 23], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "stairHerald",
    returns: "vector<vector<int>>",
    params: [{ type: "int", name: "n" }],
  },
  constraints: ["1 ≤ n ≤ 2,000 steps", "Each list holds exactly n calls"],
  samples: [
    { input: "n = 3", output: "[[1, 2, 3], [3, 2, 1]]", note: "up from the bottom step, then down from the top" },
    { input: "n = 1", output: "[[1], [1]]", note: "a one-step stair is called once each way" },
    { input: "n = 5", output: "[[1, 2, 3, 4, 5], [5, 4, 3, 2, 1]]" },
  ],
  wrong: { "echo-order.cpp": "WA", "short-stair.cpp": "WA", "ground-floor.cpp": "WA" },
  battle: {
    deck: [
      { id: "recursion-tree", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "two-pointers", cost: 3 },
      { id: "backtracking", cost: 3 },
      { id: "digit-math", cost: 2 },
      { id: "number-theory", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "prefix-sum", cost: 2 },
    ],
    threats: [
      { id: "ground-step", kind: "subzero", lane: "left", spawnAtSec: 35, counter: "first-call" },
      { id: "missing-summit", kind: "void", lane: "right", spawnAtSec: 60, counter: "base-case" },
      { id: "echo-descent", kind: "twin", lane: "left", spawnAtSec: 80, counter: "on-the-way-down" },
      { id: "tall-tower", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt:
        "The climb is recursive, and the descent list is built by inserting each step at the front of it as the herald climbs. What does a stair of n steps cost?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 2,
      note: "Each front insert shifts every call already in the list, so the k-th step moves k − 1 calls: about n² / 2 moves. The call stack already visits the steps in reverse as it unwinds, so the descent can be recorded for free.",
    },
    complexity: {
      time: {
        prompt: "Time for a stair of n steps",
        options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
        answer: 1,
      },
      space: {
        prompt: "Extra space beyond the two output lists",
        options: ["O(1)", "O(n) for the call stack, one frame per step", "O(n²)"],
        answer: 1,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "Each step makes exactly one call with two O(1) pushes, and the calls nest n + 1 deep before the first one returns",
          "Every call makes two calls, so the stair is walked twice",
          "The descent is sorted after the climb finishes",
        ],
        answer: 0,
      },
    },
  },
};
