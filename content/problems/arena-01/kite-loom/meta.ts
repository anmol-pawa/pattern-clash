import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "kite-loom",
  title: "Kite Loom",
  arena: 1,
  difficulty: "easy",
  patterns: ["nested-loops", "linear-scan"],
  similar: [],
  sheetRef: { sheetNo: [10], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "kiteLoom",
    returns: "vector<string>",
    params: [{ type: "int", name: "n" }],
  },
  constraints: ["1 ≤ n ≤ 100", "2n − 1 rows, each exactly 2n − 1 characters", "Dye k is written as k mod 10"],
  samples: [
    { input: "n = 3", output: '["..1..", ".121.", "12321", ".121.", "..1.."]', note: "heights 1, 2, 3, 2, 1" },
    { input: "n = 1", output: '["1"]', note: "a one-row loom is a single dye" },
    { input: "n = 2", output: '[".1.", "121", ".1."]' },
  ],
  wrong: { "tip-shy.cpp": "WA", "bare-right.cpp": "WA", "doubled-waist.cpp": "WA", "whole-number.cpp": "WA" },
  battle: {
    deck: [
      { id: "nested-loops", cost: 2 },
      { id: "linear-scan", cost: 2 },
      { id: "two-pointers", cost: 3 },
      { id: "recursion-tree", cost: 3 },
      { id: "digit-math", cost: 2 },
      { id: "prefix-sum", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "dp-2d", cost: 4 },
    ],
    threats: [
      { id: "doubled-waist", kind: "twin", lane: "left", spawnAtSec: 35, counter: "row-height" },
      { id: "ragged-edge", kind: "void", lane: "right", spawnAtSec: 60, counter: "right-margin" },
      { id: "tenth-dye", kind: "overflow", lane: "left", spawnAtSec: 80, counter: "rising-dyes" },
      { id: "wide-loom", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt:
        "Fill a full (2n − 1) × (2n − 1) grid of bare cloth, then visit every cell and write a dye when the cell is close enough to the centre. What does that cost?",
      options: ["O(n)", "O(n²)", "O(n³)"],
      answer: 1,
      note: "There are (2n − 1)² cells and each one is a constant-time test, so O(n²). The answer itself holds (2n − 1)² characters, so no method can beat that: the row-by-row build wins on clarity, because each row's three counts come straight from its height instead of a distance formula.",
    },
    complexity: {
      time: {
        prompt: "Time for a loom of size n",
        options: ["O(n)", "O(n log n)", "O(n²)", "O(n³)"],
        answer: 2,
      },
      space: {
        prompt: "Extra space beyond the returned rows",
        options: ["O(1)", "O(n) for the row being built", "O(n²) for a scratch grid"],
        answer: 1,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "There are 2n − 1 rows and each one writes exactly 2n − 1 characters, once each",
          "Each row is sorted after it is built",
          "Every row rescans all the rows above it",
        ],
        answer: 0,
      },
    },
  },
};
