import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "relay-lanterns",
  title: "Relay Lanterns",
  arena: 1,
  difficulty: "easy",
  patterns: ["recursion-tree", "number-theory"],
  similar: [],
  sheetRef: { sheetNo: [24, 25], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "relayLanterns",
    returns: "vector<long long>",
    params: [{ type: "int", name: "n" }],
  },
  constraints: ["1 ≤ n ≤ 2,000 runners", "Running orders are reported modulo 1,000,000,007"],
  samples: [
    { input: "n = 3", output: "[6, 6]", note: "1 + 2 + 3 lanterns; three runners can line up in 6 orders" },
    { input: "n = 1", output: "[1, 1]", note: "one runner, one lantern, one order" },
    { input: "n = 13", output: "[91, 227020758]", note: "13! is larger than the modulus, so only its remainder is reported" },
  ],
  wrong: { "narrow-orders.cpp": "WA", "empty-start.cpp": "WA", "early-handoff.cpp": "WA" },
  battle: {
    deck: [
      { id: "recursion-tree", cost: 3 },
      { id: "number-theory", cost: 2 },
      { id: "linear-scan", cost: 2 },
      { id: "prefix-sum", cost: 2 },
      { id: "digit-math", cost: 2 },
      { id: "two-pointers", cost: 3 },
      { id: "backtracking", cost: 3 },
      { id: "hashing", cost: 3 },
    ],
    threats: [
      { id: "lost-first-lantern", kind: "void", lane: "left", spawnAtSec: 35, counter: "carry-base" },
      { id: "zero-orders", kind: "subzero", lane: "right", spawnAtSec: 60, counter: "orders-base" },
      { id: "wrapped-product", kind: "overflow", lane: "left", spawnAtSec: 80, counter: "orders-step" },
      { id: "long-relay", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt:
        "The organiser counts the lanterns one at a time as each runner hands them over: runner k adds k single lanterns. What does a relay of n runners cost?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 2,
      note: "Runner k costs k additions, so the whole relay costs 1 + 2 + … + n, about n² / 2. Adding each runner's k in one step, carried down a recursion, brings it to n additions.",
    },
    complexity: {
      time: {
        prompt: "Time for a relay of n runners",
        options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
        answer: 1,
      },
      space: {
        prompt: "Extra space",
        options: ["O(1)", "O(n) for the call stack, one frame per runner", "O(n²)"],
        answer: 1,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "Each recursion makes n + 1 calls with O(1) work, and each nests n + 1 frames deep before it unwinds",
          "The orders recursion calls itself twice per runner",
          "The modulo makes every multiplication O(log n)",
        ],
        answer: 0,
      },
    },
  },
};
