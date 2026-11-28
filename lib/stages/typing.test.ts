import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { BattleInput } from "@/lib/battle/types";
import type { JudgeDeps } from "@/lib/judge/judge";
import { judgeBattle, judgeFailure, memoCompile } from "./battleJudge";
import { PAIR_TO_TARGET as P } from "./demoProblem";
import { EDGE_SHAPES, pairToTargetHidden, pairToTargetReference } from "./demoTests";
import { createStages, isClean, reduceStage } from "./machine";
import { checkTyped, describeCheck, tokenize } from "./typing";
import type { JudgeSummary, StageAction, StageState } from "./types";

const ref = (i: number) => P.components[i].lines.join("\n");

describe("tokenize and checkTyped", () => {
  it("drops comments and whitespace but keeps operators whole", () => {
    expect(tokenize("a->b; // note\n/* x\ny */ i++ >= 0x1F").map((t) => t.text)).toEqual(["a", "->", "b", ";", "i", "++", ">=", "0x1F"]);
    expect(tokenize("x\n/* a\nb */\ny").map((t) => t.line)).toEqual([1, 4]);
    expect(tokenize(`s = "a\\"b"; c = 'x';`).map((t) => t.text)).toEqual(["s", "=", `"a\\"b"`, ";", "c", "=", "'x'", ";"]);
  });

  it("accepts reformatted code and pinpoints the first difference in the player's text", () => {
    expect(checkTyped("unordered_map<int,int> seen ;", P.components[0].lines)).toEqual({ ok: true });
    const wrong = checkTyped("for (int i = 0; i < (int)nums.size(); i++) {\n  int need = nums[i] - target;", P.components[1].lines);
    expect(wrong).toMatchObject({ ok: false, reason: "differs", at: { text: "i", line: 1 } });
    expect(describeCheck(wrong)).toBe("First difference on line 1, at `i`.");
    expect(checkTyped("unordered_map<int, int>", P.components[0].lines)).toEqual({ ok: false, at: null, reason: "short" });
    const long = checkTyped(`${ref(0)}\nint x;`, P.components[0].lines);
    expect(describeCheck(long)).toBe("Extra code from line 2 (`int`) onwards: this component ends earlier.");
    expect(checkTyped("vector<vector<int> > g;", ["vector<vector<int>> g;"])).toEqual({ ok: true });
    expect(describeCheck({ ok: true })).toBe("Matches the reference.");
    expect(describeCheck({ ok: false, at: null, reason: "differs" })).toBe("This does not match the reference.");
  });
});

function play(actions: StageAction[], start: StageState): { state: StageState; inputs: BattleInput[] } {
  let state = start;
  const inputs: BattleInput[] = [];
  for (const a of actions) {
    const r = reduceStage(state, a, P);
    state = r.state;
    inputs.push(...r.inputs);
  }
  return { state, inputs };
}

const TO_BUILD: StageAction[] = [
  { type: "setBuildMode", mode: "type" },
  { type: "pickCard", cardId: "hashing", handIndex: 0, tick: 60 },
  { type: "answerBrute", option: P.brute.answer },
];
const finish = (i: number): StageAction[] => [{ type: "answerWhy", option: P.components[i].why.answer }, { type: "nextComponent" }];
const typeClean = (i: number): StageAction[] => [{ type: "typeComponent", text: ref(i) }, { type: "checkTyped" }, ...finish(i)];

describe("type mode in the stage machine", () => {
  it("the mode is fixed before Build, and Parsons taps are ignored once typing", () => {
    const s = play(TO_BUILD, createStages(P, 3)).state;
    expect(s.build.mode).toBe("type");
    expect(play([{ type: "setBuildMode", mode: "parsons" }], s).state.build.mode).toBe("type");
    expect(play([{ type: "placeLine", line: 0 }], s).state).toEqual(s);
  });

  it("a passing check is clean; a failed check counts a mistake and explains; peek and keep end unclean", () => {
    const start = play(TO_BUILD, createStages(P, 3)).state;
    const clean = play(typeClean(0), start);
    expect(isClean(P, clean.state, 0)).toBe(true);
    expect(clean.inputs).toContainEqual({ type: "component", componentId: "declare-seen", correct: true });

    const failed = play([{ type: "typeComponent", text: "map<int,int> seen;" }, { type: "checkTyped" }], start).state;
    expect(failed.build.progress[0].mistakes).toBe(1);
    expect(failed.build.checkNote).toBe("First difference on line 1, at `map`.");
    expect(failed.build.step).toBe("place");

    const kept = play([{ type: "keepMine" }], failed).state;
    expect(kept.build).toMatchObject({ step: "why", checkNote: null, typed: ["map<int,int> seen;", "", "", ""] });
    expect(kept.build.progress[0]).toMatchObject({ kept: true, mistakes: 1 });

    const peeked = play([{ type: "peekComponent" }], start).state;
    expect(peeked.build.typed[0]).toBe(ref(0));
    expect(peeked.build.progress[0]).toMatchObject({ peeked: true, mistakes: 1, placed: 1 });
    expect(play([{ type: "keepMine" }], start).state).toEqual(start);
  });

  it("the last component waits for the judge, whose results drive the samples and hidden groups", () => {
    const built = play([...TO_BUILD, ...P.components.flatMap((_, i) => typeClean(i))], createStages(P, 3));
    expect(built.state.build.step).toBe("judging");
    expect(built.inputs.some((i) => i.type === "sample")).toBe(false);
    const result: JudgeSummary = { verdict: "WA", samples: [true, false, true], hidden: { basic: true, edge: false, random: true, perf: true }, note: "x" };
    expect(play([{ type: "judged", result: { ...result, samples: [true] } }], built.state).state).toEqual(built.state);
    const judged = play([{ type: "judged", result }], built.state);
    expect(judged.state.stage).toBe("prove");
    expect(judged.inputs).toEqual([
      { type: "sample", index: 0, passed: true },
      { type: "sample", index: 1, passed: false },
      { type: "sample", index: 2, passed: true },
    ]);
    const prove: StageAction[] = [
      { type: "answerComplexity", field: "time", option: P.complexity.time.answer },
      { type: "answerComplexity", field: "space", option: P.complexity.space.answer },
      { type: "answerComplexity", field: "derivation", option: 0 },
      { type: "toExplain" },
      { type: "setConfidence", level: 2 },
      { type: "revealModel" },
      { type: "submitProve" },
    ];
    // A verdict that lands after overtime started still records and sends its samples, without changing stage.
    const late = play([{ type: "phaseChanged", phase: "overtime" }, { type: "judged", result }], built.state);
    expect(late.state.stage).toBe("overtime");
    expect(late.state.judge).toEqual(result);
    expect(late.inputs).toHaveLength(3);
    expect(play([{ type: "judged", result }], late.state).inputs).toEqual([]);
    const { inputs } = play(prove, judged.state);
    expect(inputs).toContainEqual({ type: "hidden", group: "edge", passed: false, optimal: true });
    expect(inputs).toContainEqual({ type: "hidden", group: "basic", passed: true, optimal: true });
  });
});

describe("hidden tests", () => {
  const LIMIT = 1e9;
  it("are deterministic, inside the constraints, and have exactly one pair", () => {
    expect(pairToTargetHidden(5)).toEqual(pairToTargetHidden(5));
    expect(pairToTargetHidden(5)).not.toEqual(pairToTargetHidden(6));
    for (const { group, tests } of pairToTargetHidden(9)) {
      expect(tests.length).toBeGreaterThan(0);
      for (const t of tests) {
        const [arr, tgt] = t.input.split("\n");
        const nums = JSON.parse(arr) as number[];
        const target = Number(tgt);
        expect(nums.length).toBeGreaterThanOrEqual(2);
        expect(nums.length).toBeLessThanOrEqual(100_000);
        expect(Math.abs(target)).toBeLessThanOrEqual(LIMIT);
        expect(nums.every((v) => Number.isInteger(v) && Math.abs(v) <= LIMIT)).toBe(true);
        if (group !== "perf") {
          let pairs = 0;
          for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (nums[i] + nums[j] === target) pairs++;
          expect(pairs).toBe(1);
        }
        expect(t.expected).toBe(JSON.stringify(pairToTargetReference(nums, target)));
      }
    }
    expect(EDGE_SHAPES.every((s) => Math.abs(s.target) <= LIMIT)).toBe(true);
  });
});

describe("judgeBattle with native g++", () => {
  const dir = mkdtempSync(join(tmpdir(), "pc-typing-"));
  let n = 0;
  let compiles = 0;
  const deps: JudgeDeps = {
    async compile(source) {
      compiles += 1;
      const base = join(dir, `s${n++}`);
      writeFileSync(`${base}.cpp`, source);
      const r = spawnSync("g++", ["-std=c++20", "-fno-exceptions", "-O1", `${base}.cpp`, "-o", base], { encoding: "utf8" });
      return { ok: r.status === 0, wasm: r.status === 0 ? new TextEncoder().encode(base) : undefined, diagnostics: r.stderr, timings: {} };
    },
    async run(handle, stdin, timeoutMs) {
      const r = spawnSync(new TextDecoder().decode(handle), [], { input: stdin, encoding: "utf8", timeout: timeoutMs, maxBuffer: 64 << 20 });
      const timedOut = (r.error as NodeJS.ErrnoException | undefined)?.code === "ETIMEDOUT";
      // MinGW binaries write CRLF on Windows; the browser's WASI runner writes LF.
      const stdout = (r.stdout ?? "").replace(/\r\n/g, "\n");
      const status = timedOut ? "TLE" : r.status === 0 ? "ok" : "RE";
      return { status, exitCode: r.status ?? -1, stdout, stderr: r.stderr ?? "", wallMs: 1, detail: "", memPages: 0 };
    },
  };
  const hidden = pairToTargetHidden(42);
  const bodies = P.components.map((_, i) => ref(i));

  it("the reference passes every sample and hidden group, compiling once", async () => {
    compiles = 0;
    const r = await judgeBattle(P, bodies, hidden, deps);
    expect(r).toEqual({ verdict: "AC", samples: [true, true, true], hidden: { basic: true, edge: true, random: true, perf: true }, note: "Every sample and hidden test passed." });
    expect(compiles).toBe(1);
  }, 60_000);

  it("inserting before the lookup pairs an element with itself and fails the edge group", async () => {
    const insertFirst = [...bodies];
    insertFirst[2] = "    seen[nums[i]] = i;\n    auto it = seen.find(need);\n    if (it != seen.end()) return {it->second, i};";
    const r = await judgeBattle(P, insertFirst, hidden, deps);
    expect(r.hidden.edge).toBe(false);
    expect(r.samples[2]).toBe(false);
    expect(r.note).toBe("Sample 3: wrong answer.");
  }, 60_000);

  it("the quadratic brute force passes the small groups and is too slow on perf", async () => {
    const brute = [
      "",
      "for (int i = 0; i < (int)nums.size(); ++i) {",
      "    for (int j = i + 1; j < (int)nums.size(); ++j)\n        if (nums[i] + nums[j] == target) return {i, j};",
      "}\nreturn {};",
    ];
    const r = await judgeBattle(P, brute, hidden, deps, 500);
    expect(r.samples).toEqual([true, true, true]);
    expect(r.hidden).toEqual({ basic: true, edge: true, random: true, perf: false });
    expect(r.note).toBe("Hidden perf tests: too slow on test 1.");
  }, 120_000);

  it("a compile error fails everything and names the line", async () => {
    const r = await judgeBattle(P, ["int x = ;", ...bodies.slice(1)], hidden, deps);
    expect(r.verdict).toBe("CE");
    expect(r.samples).toEqual([false, false, false]);
    expect(r.note).toMatch(/^Your code did not compile/);
  }, 60_000);

  it("hidden groups with no tests do not pass", async () => {
    const r = await judgeBattle(P, bodies, [], deps);
    expect(r.samples).toEqual([true, true, true]);
    expect(r.hidden).toEqual({ basic: false, edge: false, random: false, perf: false });
    expect(r.note).toBe("Hidden basic tests: none are available for this problem yet.");
  }, 60_000);

  it("a judge that cannot run fails every test and says why", () => {
    expect(judgeFailure(P, "worker failed")).toEqual({
      verdict: "RE",
      samples: [false, false, false],
      hidden: { basic: false, edge: false, random: false, perf: false },
      note: "The judge could not run (worker failed).",
    });
  });

  it("memoCompile shares one promise per source", async () => {
    let calls = 0;
    const c = memoCompile(async () => {
      calls += 1;
      return { ok: false, diagnostics: "", timings: {} };
    });
    await Promise.all([c("a"), c("a"), c("b")]);
    expect(calls).toBe(2);
  });
});
