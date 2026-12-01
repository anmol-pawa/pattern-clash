import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "tile-yard",
  title: "Tile Yard",
  arena: 1,
  difficulty: "easy",
  patterns: ["number-theory", "digit-math"],
  similar: [
    {
      name: "LeetCode 1979. Find Greatest Common Divisor of Array",
      url: "https://leetcode.com/problems/find-greatest-common-divisor-of-array/",
    },
  ],
  sheetRef: { sheetNo: [16], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "tileYard",
    returns: "vector<vector<long long>>",
    params: [
      { type: "vector<int>&", name: "widths" },
      { type: "vector<int>&", name: "heights" },
    ],
  },
  constraints: [
    "1 ≤ q ≤ 10,000 yards; widths and heights have the same length",
    "1 ≤ widths[i], heights[i] ≤ 10⁹ metres",
    "Tiles are whole-metre squares and are never cut",
  ],
  samples: [
    { input: "widths = [12], heights = [18]", output: "[[6, 6]]", note: "6 divides both walls; nothing larger does" },
    { input: "widths = [7, 5], heights = [7, 3]", output: "[[7, 1], [1, 15]]", note: "a square yard takes one tile; 5 and 3 share only 1" },
    {
      input: "widths = [50000], heights = [49999]",
      output: "[[1, 2499950000]]",
      note: "the tile count is larger than a 32-bit int can hold",
    },
  ],
  wrong: { "int-tiles.cpp": "WA", "root-cutoff.cpp": "WA", "subtract-walls.cpp": "TLE" },
  battle: {
    deck: [
      { id: "number-theory", cost: 2 },
      { id: "digit-math", cost: 2 },
      { id: "linear-scan", cost: 2 },
      { id: "binary-search", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "greedy", cost: 2 },
      { id: "recursion-tree", cost: 3 },
    ],
    threats: [
      { id: "root-blind-side", kind: "twin", lane: "left", spawnAtSec: 35, counter: "euclid" },
      { id: "coprime-count", kind: "overflow", lane: "right", spawnAtSec: 60, counter: "count-tiles" },
      { id: "sliver-yard", kind: "juggernaut", lane: "left", spawnAtSec: 90, counter: "test:perf" },
    ],
    brute: {
      prompt: "Trying every side from the shorter wall down until one divides both walls is correct. What does one yard cost?",
      options: ["O(log min(w, h))", "O(min(w, h)) divisions", "O(w · h)"],
      answer: 1,
      note: "For two coprime walls near 10⁹ the search walks all the way down to 1: about a billion divisions for a single yard. Euclid's remainder step reaches the same answer in a few dozen steps.",
    },
    complexity: {
      time: {
        prompt: "Time for q yards",
        options: ["O(q · min(w, h))", "O(q · log min(w, h))", "O(q · √min(w, h))", "O(q)"],
        answer: 1,
      },
      space: { prompt: "Extra space beyond the output", options: ["O(1)", "O(q)", "O(log min(w, h)) for recursion"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "After two remainder steps the larger value is at most half of what it was, so each yard takes O(log min(w, h)) steps with two scalars",
          "Each step subtracts the smaller wall from the larger one",
          "The loop tries every divisor up to the square root",
        ],
        answer: 0,
      },
    },
  },
};
