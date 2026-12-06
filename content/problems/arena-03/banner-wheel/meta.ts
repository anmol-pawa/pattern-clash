import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "banner-wheel",
  title: "Banner Wheel",
  arena: 3,
  difficulty: "easy",
  patterns: ["two-pointers", "linear-scan"],
  similar: [{ name: "LeetCode 189. Rotate Array", url: "https://leetcode.com/problems/rotate-array/" }],
  sheetRef: { sheetNo: [43, 44], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "bannerWheel",
    returns: "void",
    params: [
      { type: "vector<int>&", name: "banners" },
      { type: "long long", name: "turns" },
    ],
    outParam: "banners",
  },
  constraints: [
    "1 ≤ n ≤ 200,000",
    "0 ≤ banners[i] ≤ 10⁹",
    "0 ≤ turns ≤ 10¹⁸",
    "Change banners in place with O(1) extra memory; return nothing",
  ],
  samples: [
    { input: "banners = [4, 8, 15, 16, 23], turns = 1", output: "[8, 15, 16, 23, 4]", note: "one turn: the gate banner swings round to the last slot" },
    { input: "banners = [4, 8, 15, 16, 23], turns = 7", output: "[15, 16, 23, 4, 8]", note: "five of the seven turns bring every banner home, so it looks like two" },
    { input: "banners = [9], turns = 1000000000000000000", output: "[9]", note: "a single banner never moves" },
  ],
  wrong: { "right-turn.cpp": "WA", "narrow-crank.cpp": "WA", "wide-front.cpp": "WA", "step-by-step.cpp": "TLE" },
  battle: {
    deck: [
      { id: "two-pointers", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "number-theory", cost: 2 },
      { id: "sorting", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "nested-loops", cost: 2 },
      { id: "heap-top-k", cost: 4 },
    ],
    threats: [
      { id: "mirror-spin", kind: "twin", lane: "left", spawnAtSec: 35, counter: "flip-whole" },
      { id: "endless-crank", kind: "overflow", lane: "right", spawnAtSec: 60, counter: "fold-turns" },
      { id: "overreach", kind: "void", lane: "left", spawnAtSec: 85, counter: "flip-blocks" },
      { id: "long-parade", kind: "deepdiver", lane: "right", spawnAtSec: 110, counter: "test:perf" },
    ],
    brute: {
      prompt: "Copying each banner from slot (i + k) mod n into a second wheel works. What does it cost?",
      options: ["O(n) time, O(1) space", "O(n) time, O(n) space", "O(n·k) time, O(1) space"],
      answer: 1,
      note: "One pass of 200,000 reads is fast, but the second wheel is another n numbers, and the booth only has room for a few. Turning one slot at a time keeps the memory down but costs n moves per turn: about 2 × 10¹⁰ moves when k is near n / 2.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n·k)", "O(n log n)", "O(n)", "O(k)"], answer: 2 },
      space: { prompt: "Extra space", options: ["O(1)", "O(n)", "O(k)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "Three flips, each swapping at most n / 2 pairs in place; only k and two indices are stored",
          "Every banner is moved k times",
          "The modulo makes the work constant",
        ],
        answer: 0,
      },
    },
  },
};
