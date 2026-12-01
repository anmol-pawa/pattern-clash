import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "night-regatta",
  title: "Night Regatta",
  arena: 2,
  difficulty: "medium",
  patterns: ["divide-conquer", "sorting"],
  similar: [],
  sheetRef: { sheetNo: [35], step: 2 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "nightRegatta",
    returns: "long long",
    params: [{ type: "vector<int>&", name: "times" }],
  },
  constraints: ["1 ≤ n ≤ 200,000", "1 ≤ times[i] ≤ 10⁹", "Paces may repeat; equal paces never pass"],
  samples: [
    { input: "times = [5, 3, 4, 1]", output: "5", note: "the last boat passes all three ahead of it" },
    { input: "times = [7, 7, 2]", output: "2", note: "the two 7s stay side by side" },
    { input: "times = [1, 2, 3]", output: "0" },
  ],
  wrong: { "insertion-count.cpp": "TLE", "narrow-tally.cpp": "WA", "one-too-many.cpp": "WA", "tie-passes.cpp": "WA" },
  battle: {
    deck: [
      { id: "divide-conquer", cost: 3 },
      { id: "sorting", cost: 2 },
      { id: "nested-loops", cost: 2 },
      { id: "two-pointers", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "binary-search", cost: 3 },
      { id: "heap-top-k", cost: 4 },
    ],
    threats: [
      { id: "level-pair", kind: "twin", lane: "left", spawnAtSec: 35, counter: "merge-ties" },
      { id: "flotilla-tally", kind: "overflow", lane: "right", spawnAtSec: 60, counter: "split-halves" },
      { id: "lone-lantern", kind: "void", lane: "left", spawnAtSec: 80, counter: "split-base" },
      { id: "full-fleet", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "A later boat passes an earlier one exactly when it is strictly faster, so check every pair i < j. What does that cost?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 2,
      note: "There are n(n − 1)/2 pairs, so O(n²): about 2 × 10¹⁰ checks for 200,000 boats. Insertion sort counting its slides is no better here, because with no drift limit the answer itself can be that large.",
    },
    complexity: {
      time: {
        prompt: "Time for a fleet of n boats",
        options: ["O(n)", "O(n log n)", "O(n · answer)", "O(n²)"],
        answer: 1,
      },
      space: {
        prompt: "Extra space",
        options: ["O(1)", "O(log n) for the recursion only", "O(n) for the merge buffer"],
        answer: 2,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "log n levels of halving, and each level merges all n boats once, adding a whole block of passings per step",
          "Each boat is compared with every boat before it, but only once",
          "The count is found by one binary search per boat on an unsorted list",
        ],
        answer: 0,
      },
    },
  },
};
