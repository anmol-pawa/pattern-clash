import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "lantern-census",
  title: "Lantern Census",
  arena: 3,
  difficulty: "easy",
  patterns: ["bitmask", "linear-scan"],
  similar: [
    { name: "LeetCode 268. Missing Number", url: "https://leetcode.com/problems/missing-number/" },
    { name: "LeetCode 136. Single Number", url: "https://leetcode.com/problems/single-number/" },
  ],
  sheetRef: { sheetNo: [48, 50], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "lanternCensus",
    returns: "vector<int>",
    params: [
      { type: "const vector<int>&", name: "lit" },
      { type: "const vector<int>&", name: "panes" },
    ],
  },
  constraints: [
    "0 ≤ n ≤ 200,000 (n = lit.size()); lit holds n distinct numbers from 0..n",
    "1 ≤ m ≤ 199,999 and m is odd (m = panes.size())",
    "−10⁹ ≤ panes[j] ≤ 10⁹; exactly one code appears once, every other code exactly twice",
    "Return [dark, stray]",
  ],
  samples: [
    { input: "lit = [3, 0, 1], panes = [4, 7, 4]", output: "[2, 7]", note: "0, 1 and 3 burn, so lantern 2 is dark; 4 came as a pair, 7 alone" },
    { input: "lit = [1, 0], panes = [-6]", output: "[2, -6]", note: "the dark lantern is the last number, n itself; one pane is its own stray" },
    { input: "lit = [], panes = [9, 0, 5, 9, 5]", output: "[0, 0]", note: "an empty street still has lantern 0; the stray code can be 0" },
  ],
  wrong: { "short-tally.cpp": "WA", "first-pane-skipped.cpp": "WA", "paired-sort-front.cpp": "WA", "head-count.cpp": "TLE" },
  battle: {
    deck: [
      { id: "bitmask", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "sorting", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "number-theory", cost: 2 },
      { id: "two-pointers", cost: 3 },
      { id: "nested-loops", cost: 2 },
    ],
    threats: [
      { id: "twin-panes", kind: "twin", lane: "left", spawnAtSec: 35, counter: "fold-panes" },
      { id: "far-lantern", kind: "void", lane: "right", spawnAtSec: 60, counter: "seed-with-n" },
      { id: "full-street", kind: "overflow", lane: "left", spawnAtSec: 85, counter: "pair-slots" },
      { id: "long-lane", kind: "deepdiver", lane: "right", spawnAtSec: 110, counter: "test:perf" },
    ],
    brute: {
      prompt: "Sorting copies of both lists and reading the first gap and the first unmatched pair works. What does it cost?",
      options: [
        "O(n + m) time, O(1) extra space",
        "O(n log n + m log m) time, O(n + m) extra space",
        "O(n² + m²) time, O(1) extra space",
      ],
      answer: 1,
      note: "The sort is the whole cost, and the copies keep every number a second time. Searching the list for each lantern number and counting each pane against the whole slip is worse: about 2 × 10¹⁰ steps at 200,000.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n log n + m log m)", "O(n + m)", "O(n · m)", "O(n² + m²)"], answer: 1 },
      space: { prompt: "Extra space besides the two-number answer", options: ["O(1)", "O(n + m)", "O(n)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "Each list is read once with one XOR per number, and only two running folds are kept",
          "XOR needs the list sorted first so pairs sit side by side",
          "Every pane is compared with every other pane, but the comparisons are cheap bit operations",
        ],
        answer: 0,
      },
    },
  },
};
