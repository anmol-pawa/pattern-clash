import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "tidy-crews",
  title: "Tidy Crews",
  arena: 2,
  difficulty: "easy",
  patterns: ["sorting", "recursion-tree"],
  similar: [],
  sheetRef: { sheetNo: [36, 37], step: 2 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "tidyCrews",
    returns: "vector<vector<int>>",
    params: [
      { type: "vector<int>&", name: "crates" },
      { type: "int", name: "p" },
    ],
  },
  constraints: ["1 ≤ n ≤ 3,000", "0 ≤ p ≤ n − 1", "1 ≤ crates[i] ≤ 10⁹; weights may repeat"],
  samples: [
    {
      input: "crates = [5, 2, 4, 1, 3], p = 2",
      output: "[[2, 1, 3, 4, 5], [2, 4, 5, 1, 3]]",
      note: "the sweep crew has settled 4 and 5 at the back; the slide crew has tidied the first three slots",
    },
    {
      input: "crates = [3, 3, 1, 2], p = 1",
      output: "[[3, 1, 2, 3], [3, 3, 1, 2]]",
      note: "equal crates never swap, so the slide crew's first round moves nothing",
    },
    { input: "crates = [6, 1, 5, 2], p = 3", output: "[[1, 2, 5, 6], [1, 2, 5, 6]]", note: "after n − 1 rounds both rows are sorted" },
  ],
  wrong: { "full-tidy.cpp": "WA", "slide-short.cpp": "WA", "sink-left.cpp": "WA", "frozen-front.cpp": "WA" },
  battle: {
    deck: [
      { id: "sorting", cost: 2 },
      { id: "recursion-tree", cost: 3 },
      { id: "nested-loops", cost: 2 },
      { id: "divide-conquer", cost: 3 },
      { id: "two-pointers", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "heap-top-k", cost: 4 },
    ],
    threats: [
      { id: "featherweight", kind: "juggernaut", lane: "left", spawnAtSec: 35, counter: "slide-insert" },
      { id: "idle-shift", kind: "void", lane: "right", spawnAtSec: 60, counter: "sweep-stop" },
      { id: "first-slot", kind: "subzero", lane: "left", spawnAtSec: 80, counter: "slide-base" },
      { id: "long-row", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Replay both crews with plain loops: p rounds, and each round walks up to n crates. What does that cost?",
      options: ["O(n)", "O(n · p)", "O(n log n)"],
      answer: 1,
      note: "Each round is one pass of at most n steps for either crew, so O(n · p), at most about 9 × 10⁶ steps at n = 3,000. The rows must be replayed round by round, never just sorted, so this is already the right amount of work; the recursive version expresses the same rounds as calls.",
    },
    complexity: {
      time: {
        prompt: "Time for p rounds on a row of n crates",
        options: ["O(n)", "O(n log n)", "O(n · p)", "O(n² · p)"],
        answer: 2,
      },
      space: {
        prompt: "Extra space",
        options: ["O(1)", "O(n) for the two copies plus O(p) call stack", "O(n²)"],
        answer: 1,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "Each of the p rounds is one call doing one pass of at most n steps, and the calls nest p deep, so the stack holds p + 1 frames",
          "Every round sorts the whole row again",
          "Recursion halves the row each call",
        ],
        answer: 0,
      },
    },
  },
};
