import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "echo-lock",
  title: "Echo Lock",
  arena: 1,
  difficulty: "easy",
  patterns: ["digit-math", "number-theory"],
  similar: [{ name: "LeetCode 1134. Armstrong Number", url: "https://leetcode.com/problems/armstrong-number/" }],
  sheetRef: { sheetNo: [17], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "echoLock",
    returns: "vector<vector<long long>>",
    params: [{ type: "vector<int>&", name: "codes" }],
  },
  constraints: [
    "1 ≤ q ≤ 10,000 codes",
    "0 ≤ codes[i] ≤ 2³¹ − 1",
    "The echo can exceed the 32-bit range",
  ],
  samples: [
    { input: "codes = [153]", output: "[[153, 1]]", note: "1³ + 5³ + 3³ = 153, so the door opens" },
    {
      input: "codes = [1634, 154]",
      output: "[[1634, 1], [190, 0]]",
      note: "four digits means fourth powers: 1 + 1296 + 81 + 256 = 1634",
    },
    {
      input: "codes = [999999999]",
      output: "[[3486784401, 0]]",
      note: "nine nines raised to the ninth power add up to more than a 32-bit int holds",
    },
  ],
  wrong: { "int-echo.cpp": "WA", "always-cubes.cpp": "WA", "spent-copy.cpp": "WA" },
  battle: {
    deck: [
      { id: "digit-math", cost: 2 },
      { id: "number-theory", cost: 2 },
      { id: "linear-scan", cost: 2 },
      { id: "hashing", cost: 3 },
      { id: "two-pointers", cost: 3 },
      { id: "binary-search", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "recursion-tree", cost: 3 },
    ],
    threats: [
      { id: "zero-code", kind: "void", lane: "left", spawnAtSec: 35, counter: "count-digits" },
      { id: "fourth-power", kind: "twin", lane: "right", spawnAtSec: 60, counter: "echo-sum" },
      { id: "nine-nines", kind: "overflow", lane: "left", spawnAtSec: 80, counter: "power-table" },
      { id: "full-batch", kind: "juggernaut", lane: "right", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Turning each code into text and raising every digit to the power d by repeated multiplication is correct. What does one d-digit code cost?",
      options: ["O(1)", "O(d²) multiplications and O(d) extra text", "O(x) steps"],
      answer: 1,
      note: "d is at most 10, so this is fast here. The waste is redoing digit^d for every digit of every code: there are only 10 digits and 10 lengths, so a 110-entry table of powers turns each digit into one lookup.",
    },
    complexity: {
      time: {
        prompt: "Time for q codes",
        options: ["O(q · x)", "O(q · log₁₀ X)", "O(q · log²₁₀ X)", "O(q²)"],
        answer: 1,
      },
      space: { prompt: "Extra space beyond the output", options: ["O(1)", "O(q)", "O(d) for the digits"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "A code has at most ⌊log₁₀ X⌋ + 1 digits and each one costs a division and a table lookup; the 11 × 10 power table is a fixed size",
          "Each digit is raised to the power d with d multiplications",
          "The loop counts down from the code to zero",
        ],
        answer: 0,
      },
    },
  },
};
