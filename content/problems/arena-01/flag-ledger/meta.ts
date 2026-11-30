import type { PackageMeta } from "@/lib/content/schema";

export const meta: PackageMeta = {
  formatVersion: 1,
  slug: "flag-ledger",
  title: "Flag Ledger",
  arena: 1,
  difficulty: "easy",
  patterns: ["hashing", "linear-scan"],
  similar: [],
  sheetRef: { sheetNo: [30], step: 1 },
  limits: { timeMs: 2000 },
  driver: {
    kind: "function",
    name: "flagLedger",
    returns: "vector<int>",
    params: [
      { type: "vector<int>&", name: "sightings" },
      { type: "vector<int>&", name: "queries" },
    ],
  },
  constraints: [
    "1 ≤ n, q ≤ 100,000",
    "−10⁹ ≤ sightings[i], queries[j] ≤ 10⁹",
    "A flag that was never sighted has count 0",
  ],
  samples: [
    { input: "sightings = [5, -1, 5, 8, 5], queries = [5, 8, 3]", output: "[3, 1, 0]", note: "flag 3 never entered the harbour" },
    { input: "sightings = [2, 2], queries = [2, 2, 0]", output: "[2, 2, 0]", note: "asking twice gives the same answer twice" },
    { input: "sightings = [-7], queries = [-7]", output: "[1]" },
  ],
  wrong: { "presence-only.cpp": "WA", "erase-after-answer.cpp": "WA", "scan-per-query.cpp": "TLE" },
  battle: {
    deck: [
      { id: "hashing", cost: 3 },
      { id: "linear-scan", cost: 2 },
      { id: "binary-search", cost: 3 },
      { id: "prefix-sum", cost: 2 },
      { id: "two-pointers", cost: 3 },
      { id: "heap-top-k", cost: 4 },
      { id: "sliding-window", cost: 3 },
      { id: "greedy", cost: 2 },
    ],
    threats: [
      { id: "unseen-flag", kind: "void", lane: "left", spawnAtSec: 35, counter: "lookup-missing" },
      { id: "asked-twice", kind: "twin", lane: "right", spawnAtSec: 65, counter: "test:edge" },
      { id: "scale", kind: "juggernaut", lane: "left", spawnAtSec: 100, counter: "test:perf" },
    ],
    brute: {
      prompt: "Answering each question by scanning the whole log is correct. How does it grow with n sightings and q questions?",
      options: ["O(n + q)", "O((n + q) log n)", "O(n · q)"],
      answer: 2,
      note: "Every question rescans all n sightings: 10¹⁰ comparisons when n = q = 100,000. The log never changes between questions, so count it once and look the answers up.",
    },
    complexity: {
      time: { prompt: "Time complexity (average)", options: ["O(n · q)", "O((n + q) log n)", "O(n + q)", "O(q)"], answer: 2 },
      space: { prompt: "Extra space, not counting the answers", options: ["O(1)", "O(n)", "O(q)"], answer: 1 },
      derivation: {
        prompt: "Why?",
        options: [
          "One pass builds the table with an average O(1) update per sighting, then each question is one average O(1) lookup; the table holds up to n flags",
          "Sorting the log costs n log n and each question is a binary search",
          "Each question scans the log once",
        ],
        answer: 0,
      },
    },
  },
};
