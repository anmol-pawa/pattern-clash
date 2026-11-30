# Pattern Clash

A real-time lane-battle strategy game that teaches data structures and algorithms in C++, problem by problem, across the full Striver A2Z DSA sheet (455 rows, 18 arenas).

Win a battle by actually solving the problem:

- **Recognise:** deploy the right pattern card (Two Pointers, Sliding Window, Monotonic Stack, BFS, DP…) from the statement and constraints.
- **Build:** write the solution one component at a time (state, init, loop, invariant, answer, edge guards), then whole from memory, judged by a real in-browser C++ compiler.
- **Prove:** state and derive time and space complexity; break the towers by passing sample and hidden tests.
- **Explain:** give a 60-second interview explanation and grade it against a model answer.
- **Adapt:** survive overtime follow-up waves where the interviewer changes the constraints.

Spaced-repetition chests, pattern-card levels, a trophy road through the sheet, ladder and OA modes. Playable on desktop and phone as an installable PWA.

## Playable now (v0.1.0)

<img src="readme/arena-phone.png" alt="A battle on a phone: red castle towers across the river, blue towers below, the player's troops marching and fighting edge-case threats" width="280" align="right" />

- **Arena 3: Arrays**, five battles: highest reading, empty slots last, pair to target, beacon bands, richest run.
- **A real lane battle.** Every correct answer sends a troop marching on the opponent's towers:
  - the champion for the right pattern, a mage for the complexity proof, archers for passing samples, knights for hidden test groups;
  - each tower's HP drops when the strike lands, and a fallen tower is a crown.
- **Edge-case threats walk your lanes**, each one an original character named for the case it tests (empty input, duplicates, negatives, n = 1e5).
  - Build the guarding component cleanly and a defender runs out to stop it.
  - Miss it and it reaches your tower, which costs a crown.
- **Drag a pattern card onto the arena** to play it (or tap it).
- **Build:** tap-to-place lines on phones. On desktop, type each component in a code editor; a real C++ compiler running in your browser judges it against the hidden tests.
- Complexity proof, a timed explanation with self-grading, and overtime follow-up questions.

Coming next: progress saved to a database, card levels, spaced-repetition chests and the remaining 17 arenas.

All problem statements, explanations, art and names are original; the game uses no third-party game art, names or sounds.

## Stack

Next.js 16 · React 19 · TypeScript · PixiJS 8 · CodeMirror 6 · clang compiled to WebAssembly · Vitest · Playwright · Vercel

## Run it

```bash
npm install
npm run dev
```

The gates every change passes: `npm run lint`, `npm run typecheck`, `npm test`, `npm run content:verify` (needs `g++`) and `npx playwright test`.
