import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "tide-motto",
  title: "Tide Motto",
  arena: 1,
  difficulty: "easy",
  patterns: ["recursion-tree", "two-pointers"],
  similar: [
    { name: "LeetCode 125. Valid Palindrome", url: "https://leetcode.com/problems/valid-palindrome/" },
    { name: "LeetCode 344. Reverse String", url: "https://leetcode.com/problems/reverse-string/" },
  ],
  sheetRef: { sheetNo: [26, 27], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "tideMotto",
    returns: "bool",
    params: [{ type: "string", name: "motto" }],
  },
  constraints: [
    "1 ≤ motto length ≤ 6,000",
    "Printable ASCII only, with no double quotes or backslashes",
    "Only letters and digits count, and upper and lower case count as the same letter",
  ],
  samples: [
    {
      input: 'motto = "Raw tide, 3 3 edit war!"',
      output: "true",
      note: "keeping letters and digits gives rawtide33editwar, which reads the same both ways",
    },
    { input: 'motto = "Tide 34 edit"', output: "false", note: "tide34edit reversed is tide43edit: the middle pair differs" },
    { input: 'motto = "?!"', output: "true", note: "nothing is kept, so nothing can disagree" },
  ],
  wrong: { "case-blind.cpp": "WA", "loose-marks.cpp": "WA", "short-meet.cpp": "WA" },
  battle: {
    deck: [
      { id: "recursion-tree", cost: 3 },
      { id: "two-pointers", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "sliding-window", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "digit-math", cost: 2 },
      { id: "backtracking", cost: 3 },
    ],
    threats: [
      { id: "bare-marks", kind: "void", lane: "left", spawnAtSec: 35, counter: "skip-marks" },
      { id: "close-neighbours", kind: "twin", lane: "right", spawnAtSec: 60, counter: "meet-base" },
      { id: "shouting-tide", kind: "overflow", lane: "left", spawnAtSec: 80, counter: "pair-check" },
      { id: "long-motto", kind: "deepdiver", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt:
        "The harbour clerk copies the letters and digits of the motto in lower case, writes a reversed copy beside it, and compares the two. How much extra memory does that take for a motto of n characters?",
      options: ["O(1)", "O(n)", "O(n²)"],
      answer: 1,
      note: "Both copies hold up to n characters, so the clerk needs O(n) extra memory. Walking two indices in from the ends compares the motto where it stands; only the call stack grows, and a loop would remove even that.",
    },
    complexity: {
      time: {
        prompt: "Time for a motto of n characters",
        options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
        answer: 1,
      },
      space: {
        prompt: "Extra space",
        options: ["O(1)", "O(n) for the call stack, one frame per matched pair", "O(n²)"],
        answer: 1,
      },
      derivation: {
        prompt: "Why?",
        options: [
          "Each index only moves inward, so every character is looked at once; each call settles one pair, so the stack is at most about n / 2 frames deep",
          "Every call copies the inside of the motto",
          "Each call branches into two smaller calls",
        ],
        answer: 0,
      },
    },
  },
};
