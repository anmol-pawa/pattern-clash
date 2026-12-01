import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "mirror-plate",
  title: "Mirror Plate",
  arena: 1,
  difficulty: "easy",
  patterns: ["digit-math", "two-pointers"],
  similar: [
    { name: "LeetCode 7. Reverse Integer", url: "https://leetcode.com/problems/reverse-integer/" },
    { name: "LeetCode 9. Palindrome Number", url: "https://leetcode.com/problems/palindrome-number/" },
  ],
  sheetRef: { sheetNo: [13, 14, 15], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "mirrorPlate",
    returns: "vector<int>",
    params: [{ type: "int", name: "x" }],
  },
  constraints: [
    "−2³¹ ≤ x ≤ 2³¹ − 1",
    "A mirror outside the 32-bit range shows 0",
    "Negative readings never read the same both ways",
  ],
  samples: [
    { input: "x = 121", output: "[3, 121, 1]", note: "three digits, and 121 is its own mirror" },
    { input: "x = -450", output: "[3, -54, 0]", note: "the leading zero of 054 vanishes and the sign stays in front" },
    { input: "x = 2147483647", output: "[10, 0, 0]", note: "the mirror 7,463,847,412 does not fit in 32 bits" },
  ],
  wrong: { "while-loop-zero.cpp": "WA", "sign-blind-same.cpp": "WA", "no-range-check.cpp": "WA" },
  battle: {
    deck: [
      { id: "digit-math", cost: 2 },
      { id: "two-pointers", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "recursion-tree", cost: 3 },
      { id: "binary-search", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "zero-reading", kind: "void", lane: "left", spawnAtSec: 35, counter: "peel-digits" },
      { id: "int-floor", kind: "subzero", lane: "right", spawnAtSec: 60, counter: "widen" },
      { id: "minus-mirror", kind: "twin", lane: "left", spawnAtSec: 80, counter: "same-check" },
      { id: "ten-digit-mirror", kind: "juggernaut", lane: "right", spawnAtSec: 100, counter: "range-guard" },
    ],
    brute: {
      prompt: "Turning x into text and reversing the string is correct. What does it cost for a d-digit reading?",
      options: ["O(1) time and space", "O(d) time and O(d) extra space", "O(x) time"],
      answer: 1,
      note: "d is at most 10 here, so the text version is fast. The catch is the O(d) string and the interviewer's usual rule: no conversion to text. Peeling digits with % 10 and / 10 does the same work in O(1) extra space.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(x)", "O(log₁₀ |x|)", "O(1)", "O(|x| log |x|)"], answer: 1 },
      space: { prompt: "Extra space", options: ["O(1)", "O(d)", "O(log n) for the call stack"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "Each loop step removes one decimal digit, and |x| has ⌊log₁₀ |x|⌋ + 1 of them; only a few 64-bit scalars are kept",
          "The loop counts down from x to 0 one step at a time",
          "The digits are stored in an array before they are reversed",
        ],
        answer: 0,
      },
    },
  },
};
