import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "quarry-pick",
  title: "Quarry Pick",
  arena: 2,
  difficulty: "medium",
  patterns: ["partition", "sorting"],
  similar: [],
  sheetRef: { sheetNo: [38], step: 2 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "quarryPick",
    returns: "int",
    params: [
      { type: "vector<int>&", name: "stones" },
      { type: "int", name: "k" },
    ],
  },
  constraints: ["1 ≤ n ≤ 200,000", "1 ≤ stones[i] ≤ 10⁹", "1 ≤ k ≤ n; repeated weights count as separate stones"],
  samples: [
    { input: "stones = [7, 2, 9, 2, 5], k = 3", output: "5", note: "lined up: 2, 2, 5, 7, 9" },
    { input: "stones = [7, 2, 9, 2, 5], k = 2", output: "2", note: "the two 2s are separate stones" },
    { input: "stones = [4, 4, 4], k = 3", output: "4" },
  ],
  wrong: { "first-pivot.cpp": "TLE", "two-way-random.cpp": "TLE", "heaviest-first.cpp": "WA", "distinct-rank.cpp": "WA" },
  battle: {
    deck: [
      { id: "partition", cost: 3 },
      { id: "sorting", cost: 2 },
      { id: "divide-conquer", cost: 3 },
      { id: "heap-top-k", cost: 4 },
      { id: "binary-search", cost: 3 },
      { id: "two-pointers", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "nested-loops", cost: 2 },
    ],
    threats: [
      { id: "lined-up", kind: "juggernaut", lane: "left", spawnAtSec: 35, counter: "random-pivot" },
      { id: "flat-pile", kind: "twin", lane: "right", spawnAtSec: 60, counter: "three-way-split" },
      { id: "lone-stone", kind: "void", lane: "left", spawnAtSec: 80, counter: "narrow-window" },
      { id: "full-quarry", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Line up the whole row with std::sort and read slot k − 1. What does that cost?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 1,
      note: "O(n log n): it puts every stone in order when only one slot matters. A partition can throw away the side that cannot hold the answer.",
    },
    complexity: {
      time: {
        prompt: "Expected time for a row of n stones",
        options: ["O(n)", "O(n log n)", "O(k log n)", "O(n²)"],
        answer: 0,
      },
      space: {
        prompt: "Extra space",
        options: ["O(1)", "O(log n) for recursion", "O(n) for a sorted copy"],
        answer: 0,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "Each round scans the window once, and a random pivot shrinks it to about three quarters on average, so the scans add up to a constant times n",
          "Each round halves the window exactly, like binary search, so there are log n rounds of O(1) work",
          "Every stone is compared with every other stone once",
        ],
        answer: 0,
      },
    },
  },
};
