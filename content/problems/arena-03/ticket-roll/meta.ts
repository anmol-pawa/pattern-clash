import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "ticket-roll",
  title: "Ticket Roll",
  arena: 3,
  difficulty: "easy",
  patterns: ["two-pointers", "linear-scan"],
  similar: [{ name: "LeetCode 26. Remove Duplicates from Sorted Array", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/" }],
  sheetRef: { sheetNo: [41, 42], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "ticketRoll",
    returns: "void",
    params: [{ type: "vector<int>&", name: "tickets" }],
    outParam: "tickets",
  },
  constraints: [
    "1 ≤ n ≤ 200,000",
    "0 ≤ tickets[i] ≤ 10⁹",
    "Change tickets in place with O(1) extra memory; return nothing",
  ],
  samples: [
    { input: "tickets = [3, 3, 4, 7, 7, 7, 9]", output: "[3, 4, 7, 9]", note: "the roll never goes down; each reprint is folded into one ticket" },
    { input: "tickets = [2, 5, 5, 4]", output: "[]", note: "4 follows 5, so the roll was spliced and is voided" },
    { input: "tickets = [6]", output: "[6]", note: "a single ticket is already in order and has no repeats" },
  ],
  wrong: { "strict-audit.cpp": "WA", "last-pair-missed.cpp": "WA", "stale-tail.cpp": "WA", "erase-repeats.cpp": "TLE" },
  battle: {
    deck: [
      { id: "two-pointers", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "sorting", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "binary-search", cost: 2 },
      { id: "prefix-sum", cost: 2 },
      { id: "greedy", cost: 2 },
      { id: "heap-top-k", cost: 4 },
    ],
    threats: [
      { id: "reprint-run", kind: "twin", lane: "left", spawnAtSec: 35, counter: "keep-new-numbers" },
      { id: "late-splice", kind: "juggernaut", lane: "right", spawnAtSec: 60, counter: "audit-pairs" },
      { id: "stale-copies", kind: "void", lane: "left", spawnAtSec: 85, counter: "trim-roll" },
      { id: "endless-reprint", kind: "deepdiver", lane: "right", spawnAtSec: 110, counter: "test:perf" },
    ],
    brute: {
      prompt: "Comparing with a sorted copy, then rebuilding the roll from a std::set, works. How does that grow?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 1,
      note: "About n log₂ n ≈ 3.5 × 10⁶ steps at n = 200,000, plus a sorted copy and a set of up to n numbers: fast, but it breaks the constant-memory rule and ignores that the roll is already in order.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], answer: 2 },
      space: { prompt: "Extra space", options: ["O(1)", "O(n)", "O(log n)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "Two passes, each touching every ticket once; only two indices are stored and every copy lands on a slot already read",
          "The set keeps the numbers in order",
          "Each reprint is erased, which is constant time",
        ],
        answer: 0,
      },
    },
  },
};
