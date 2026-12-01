import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "drill-ranks",
  title: "Drill Ranks",
  arena: 1,
  difficulty: "easy",
  patterns: ["number-theory", "digit-math"],
  similar: [
    { name: "LeetCode 1492. The kth Factor of n", url: "https://leetcode.com/problems/the-kth-factor-of-n/" },
    { name: "LeetCode 204. Count Primes", url: "https://leetcode.com/problems/count-primes/" },
  ],
  sheetRef: { sheetNo: [18, 19], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "drillRanks",
    returns: "vector<vector<int>>",
    params: [{ type: "vector<int>&", name: "squads" }],
  },
  constraints: ["1 ≤ q ≤ 100 squads", "1 ≤ squads[i] ≤ 10⁹ recruits"],
  samples: [
    { input: "squads = [12]", output: "[[0, 1, 2, 3, 4, 6, 12]]", note: "six widths, so 12 is not stubborn" },
    {
      input: "squads = [7, 1]",
      output: "[[1, 1, 7], [0, 1]]",
      note: "7 recruits stand only in one rank or one file; a lone recruit has a single width",
    },
    {
      input: "squads = [36]",
      output: "[[0, 1, 2, 3, 4, 6, 9, 12, 18, 36]]",
      note: "6 ranks of 6 is one formation, so 6 is listed once",
    },
  ],
  wrong: { "slow-stubborn.cpp": "TLE", "pair-order.cpp": "WA", "root-twice.cpp": "WA", "lone-stubborn.cpp": "WA" },
  battle: {
    deck: [
      { id: "number-theory", cost: 2 },
      { id: "digit-math", cost: 2 },
      { id: "linear-scan", cost: 2 },
      { id: "binary-search", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "two-pointers", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "recursion-tree", cost: 3 },
    ],
    threats: [
      { id: "lone-recruit", kind: "void", lane: "left", spawnAtSec: 35, counter: "stubborn-check" },
      { id: "square-squad", kind: "twin", lane: "right", spawnAtSec: 60, counter: "pair-walk" },
      { id: "crossed-pairs", kind: "subzero", lane: "left", spawnAtSec: 80, counter: "merge-halves" },
      { id: "giant-prime", kind: "juggernaut", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Trying every width from 1 to n and keeping the ones that divide n is correct. What does one squad of n recruits cost?",
      options: ["O(log n)", "O(√n)", "O(n)"],
      answer: 2,
      note: "At n = 10⁹ that is a billion remainders for one squad. Widths come in pairs w and n / w, and the smaller of each pair is at most √n, so only about 31,623 candidates ever need a test.",
    },
    complexity: {
      time: {
        prompt: "Time for q squads of at most N recruits",
        options: ["O(q · N)", "O(q · √N)", "O(q · log N)", "O(q · √N · log N)"],
        answer: 1,
      },
      space: {
        prompt: "Extra space beyond the output",
        options: ["O(1)", "O(d(N)) for the two halves, where d(N) is the number of widths", "O(N)"],
        answer: 1,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "Each pair (w, n / w) has its smaller member at or below √n, so i stops at √n; the two halves come out already sorted, so joining them needs no sort",
          "Every width is a prime, and there are about √n primes below n",
          "Sorting the widths costs O(√N log N)",
        ],
        answer: 0,
      },
    },
  },
};
