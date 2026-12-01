import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "drift-shelf",
  title: "Drift Shelf",
  arena: 2,
  difficulty: "easy",
  patterns: ["sorting", "nested-loops"],
  similar: [],
  sheetRef: { sheetNo: [32, 33, 34], step: 2 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "driftShelf",
    returns: "long long",
    params: [
      { type: "vector<int>&", name: "books" },
      { type: "int", name: "k" },
    ],
  },
  constraints: [
    "1 ≤ n ≤ 200,000",
    "0 ≤ k ≤ min(20, n − 1)",
    "1 ≤ books[i] ≤ 10⁹, all different",
    "Every book is at most k slots from its place on the sorted shelf",
  ],
  samples: [
    { input: "books = [30, 20, 10], k = 2", output: "3", note: "the middle book has to step aside twice" },
    { input: "books = [12, 15, 14, 18, 21], k = 1", output: "1", note: "one neighbour pair is flipped" },
    { input: "books = [8], k = 0", output: "0" },
  ],
  wrong: { "full-passes.cpp": "TLE", "selection-count.cpp": "WA", "half-drift.cpp": "WA" },
  battle: {
    deck: [
      { id: "sorting", cost: 2 },
      { id: "nested-loops", cost: 2 },
      { id: "heap-top-k", cost: 4 },
      { id: "two-pointers", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "binary-search", cost: 3 },
      { id: "prefix-sum", cost: 2 },
    ],
    threats: [
      { id: "long-jump", kind: "twin", lane: "left", spawnAtSec: 35, counter: "count-shift" },
      { id: "front-wall", kind: "subzero", lane: "right", spawnAtSec: 60, counter: "slide-larger" },
      { id: "lone-book", kind: "void", lane: "left", spawnAtSec: 80, counter: "swap-tally" },
      { id: "full-shelf", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt:
        "Every neighbour swap fixes exactly one pair of books that are out of order, so count those pairs: check every i < j. What does that cost?",
      options: ["O(n)", "O(n · k)", "O(n²)"],
      answer: 2,
      note: "There are n(n − 1)/2 pairs, so O(n²): about 2 × 10¹⁰ checks on a full shelf. It never uses the promise that each book drifted at most k slots, and that promise is exactly what makes insertion sort fast here.",
    },
    complexity: {
      time: {
        prompt: "Time for a shelf of n books that drifted at most k slots",
        options: ["O(n)", "O(n · k)", "O(n log n)", "O(n²)"],
        answer: 1,
      },
      space: {
        prompt: "Extra space",
        options: ["O(1): the shelf is sorted in place", "O(k) for a window", "O(n) for a sorted copy"],
        answer: 0,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "Each shift fixes one out-of-order pair, and a book that drifted at most k slots is out of order with at most 2k others",
          "Each book is compared with every book before it",
          "Insertion sort halves the unsorted part on every pass",
        ],
        answer: 0,
      },
    },
  },
};
