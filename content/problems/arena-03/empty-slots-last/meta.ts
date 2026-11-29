import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "empty-slots-last",
  title: "Empty Slots Last",
  arena: 3,
  difficulty: "easy",
  patterns: ["two-pointers", "linear-scan"],
  similar: [{ name: "LeetCode 283. Move Zeroes", url: "https://leetcode.com/problems/move-zeroes/" }],
  sheetRef: { sheetNo: [45], step: 3 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "emptySlotsLast",
    returns: "void",
    params: [{ type: "vector<int>&", name: "slots" }],
    outParam: "slots",
  },
  constraints: ["1 ≤ n ≤ 100,000", "−10⁹ ≤ slots[i] ≤ 10⁹", "Rearrange slots in place; return nothing"],
  samples: [
    { input: "slots = [0, 4, 0, 7, 2]", output: "[4, 7, 2, 0, 0]", note: "4, 7 and 2 keep their order; both empty slots move to the back" },
    { input: "slots = [-3, 0, 0, -3]", output: "[-3, -3, 0, 0]", note: "negative tags are parcels too; only 0 marks an empty slot" },
    { input: "slots = [0]", output: "[0]", note: "a single empty slot is already at the back" },
  ],
  wrong: { "ends-swap.cpp": "WA", "no-zero-fill.cpp": "WA", "erase-in-loop.cpp": "TLE" },
  battle: {
    deck: [
      { id: "two-pointers", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "sliding-window", cost: 3 },
      { id: "hashing", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "binary-search", cost: 2 },
      { id: "heap-top-k", cost: 4 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "trailing-junk", kind: "twin", lane: "right", spawnAtSec: 40, counter: "fill-tail" },
      { id: "scale", kind: "juggernaut", lane: "left", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Copying the parcels into a fresh array, padding it with zeros and copying it back works. How much extra memory does that take?",
      options: ["O(1)", "O(n)", "O(n²)"],
      answer: 1,
      note: "The time is already O(n), but the helper array holds up to n values: about 400 KB at n = 100,000, when the shelf itself has room to do the job.",
    },
    complexity: {
      time: { prompt: "Time complexity", options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], answer: 2 },
      space: { prompt: "Extra space", options: ["O(1)", "O(n)", "O(log n)"], answer: 0 },
      derivation: {
        prompt: "Why?",
        options: [
          "The read index visits each slot once, the write index only moves forward, and the tail fill touches each remaining slot once; only two indices are stored",
          "Every empty slot is erased and the rest of the array shifts left",
          "The slots are sorted so that zeros come last",
        ],
        answer: 0,
      },
    },
  },
};
