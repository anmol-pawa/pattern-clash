import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "guild-muster",
  title: "Guild Muster",
  arena: 3,
  difficulty: "easy",
  patterns: ["two-pointers", "linear-scan"],
  similar: [{ name: "LeetCode 88. Merge Sorted Array", url: "https://leetcode.com/problems/merge-sorted-array/" }],
  sheetRef: { sheetNo: [46, 47], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "guildMuster",
    returns: "vector<int>",
    params: [
      { type: "const vector<int>&", name: "east" },
      { type: "const vector<int>&", name: "west" },
    ],
  },
  constraints: [
    "0 ≤ n, m ≤ 100,000 and n + m ≥ 1 (n = east.size(), m = west.size())",
    "−10⁹ ≤ east[i], west[j] ≤ 10⁹",
    "Each roll is in non-decreasing order",
    "Return the distinct badges in ascending order",
  ],
  samples: [
    { input: "east = [2, 5, 5, 9], west = [1, 5, 9, 12]", output: "[1, 2, 5, 9, 12]", note: "5 is called twice by East and once by West, but marches once" },
    { input: "east = [3, 3, 3], west = []", output: "[3]", note: "West sent nobody; East's three calls are one member" },
    { input: "east = [-4, 0], west = [-7, -4, 6, 6, 8]", output: "[-7, -4, 0, 6, 8]", note: "once East runs out, West's last badges still need the repeat check" },
  ],
  wrong: { "inner-repeats.cpp": "WA", "tail-dropped.cpp": "WA", "tail-unchecked.cpp": "WA", "look-back-all.cpp": "TLE" },
  battle: {
    deck: [
      { id: "two-pointers", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "sorting", cost: 3 },
      { id: "number-theory", cost: 2 },
      { id: "prefix-sum", cost: 2 },
      { id: "nested-loops", cost: 2 },
      { id: "heap-top-k", cost: 4 },
    ],
    threats: [
      { id: "echo-call", kind: "twin", lane: "left", spawnAtSec: 35, counter: "skip-repeats" },
      { id: "shared-badge", kind: "juggernaut", lane: "right", spawnAtSec: 60, counter: "merge-heads" },
      { id: "left-behind", kind: "void", lane: "left", spawnAtSec: 85, counter: "drain-rest" },
      { id: "long-muster", kind: "deepdiver", lane: "right", spawnAtSec: 110, counter: "test:perf" },
    ],
    brute: {
      prompt: "Pouring both rolls into a std::set and listing it works. What does it cost?",
      options: ["O(n + m) time, O(1) extra space", "O((n + m) log(n + m)) time, O(n + m) extra space", "O((n + m)²) time, O(1) extra space"],
      answer: 1,
      note: "The set pays a log factor per insert and stores every distinct badge a second time, and it throws away the order the clerks already wrote. Checking each badge with a linear search of the parade so far is worse: about 2 × 10¹⁰ comparisons when all 200,000 badges differ.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O((n + m) log(n + m))", "O(n + m)", "O(n · m)", "O(u²), u = distinct badges"], answer: 1 },
      space: { prompt: "Extra space besides the returned parade", options: ["O(1)", "O(n + m)", "O(u)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "Each step moves one pointer forward and does O(1) work, so there are at most n + m steps; only two indices are kept beside the answer",
          "Every badge is compared with every badge on the other roll",
          "The repeat check scans the parade, but the parade is short",
        ],
        answer: 0,
      },
    },
  },
};
