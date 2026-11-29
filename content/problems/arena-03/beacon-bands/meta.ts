import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "beacon-bands",
  title: "Beacon Bands",
  arena: 3,
  difficulty: "medium",
  patterns: ["two-pointers", "linear-scan"],
  similar: [{ name: "LeetCode 75. Sort Colors", url: "https://leetcode.com/problems/sort-colors/" }],
  sheetRef: { sheetNo: [54], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "bandBeacons",
    returns: "void",
    params: [{ type: "vector<int>&", name: "beacons" }],
    outParam: "beacons",
  },
  constraints: ["1 ≤ n ≤ 100,000", "beacons[i] is 0, 1 or 2", "Regroup beacons in place; return nothing"],
  samples: [
    { input: "beacons = [2, 0, 1, 2, 0]", output: "[0, 0, 1, 2, 2]", note: "both 0s lead, the 1 sits in the middle, both 2s close the row" },
    { input: "beacons = [1, 1]", output: "[1, 1]", note: "a colour can be missing entirely" },
    { input: "beacons = [1, 2, 0]", output: "[0, 1, 2]", note: "the 0 starts at the far end and has to travel to the front" },
  ],
  wrong: { "advance-after-back-swap.cpp": "WA", "stops-one-early.cpp": "WA", "insertion-shift.cpp": "TLE" },
  battle: {
    deck: [
      { id: "two-pointers", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "sliding-window", cost: 3 },
      { id: "binary-search", cost: 2 },
      { id: "heap-top-k", cost: 4 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "unread-swap", kind: "twin", lane: "right", spawnAtSec: 40, counter: "back-band" },
      { id: "scale", kind: "juggernaut", lane: "left", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Counting each colour and then rewriting the row band by band is correct and O(n). How many passes over the row does it make?",
      options: ["One", "Two", "One per beacon"],
      answer: 1,
      note: "Two: one to count, one to overwrite every beacon. Interviewers usually push for a single pass that settles each beacon's band the moment it is read, with no counts known up front.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], answer: 2 },
      space: { prompt: "Extra space", options: ["O(1)", "O(n)", "O(log n)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "Every step either moves mid forward or moves high back, so the unread window [mid, high] shrinks by one beacon per step; only three indices are stored",
          "Each beacon is shifted left past every larger beacon",
          "The row is split in half and each half is grouped separately",
        ],
        answer: 0,
      },
    },
  },
};
