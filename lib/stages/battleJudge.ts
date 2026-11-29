/**
 * Runs the player's typed code through the real judge for the battle (GDD §4 Build, desktop): the samples, then each
 * hidden group. It compiles once and judges each group separately, so one failing group never hides another.
 */
import type { CompileResult } from "@/lib/judge/client";
import { judgeProblem, type JudgeDeps, type JudgeResult } from "@/lib/judge/judge";
import type { TestCase } from "@/lib/judge/verdict";
import type { HiddenGroup } from "@/lib/battle/types";
import { assemble, sampleToHarness } from "./assemble";
import { HIDDEN_GROUPS, type HiddenTests } from "@/lib/content/hiddenTests";
import type { JudgeSummary, StageProblem } from "./types";

export const TIME_LIMIT_MS = 2000;

const NO_TESTS: JudgeResult = { verdict: "RE", failedAt: 0, outcomes: [], maxMs: 0 };

const VERDICT_TEXT: Readonly<Record<string, string>> = {
  WA: "wrong answer",
  TLE: "too slow",
  RE: "crashed",
  CE: "did not compile",
};

/** The same source compiles to the same binary, so the five judge calls share one compile. */
export function memoCompile(compile: JudgeDeps["compile"]): JudgeDeps["compile"] {
  const cache = new Map<string, Promise<CompileResult>>();
  return (source) => {
    const hit = cache.get(source);
    if (hit) return hit;
    const p = compile(source);
    cache.set(source, p);
    return p;
  };
}

export function sampleTests(problem: StageProblem): TestCase[] {
  return problem.samples.map((s) => ({ input: sampleToHarness(s.input), expected: s.output.replace(/\s+/g, "") }));
}

function compileNote(r: JudgeResult): string {
  const e = r.firstError;
  if (!e) return "Your code did not compile.";
  return `Your code did not compile: line ${e.line}, ${e.entry?.title ?? e.message}`;
}

/** First failure in reading order: samples, then basic, edge, random, perf. */
function firstFailure(samples: JudgeResult, groups: readonly [HiddenGroup, JudgeResult][]): string {
  if (samples.verdict !== "AC") return `Sample ${(samples.failedAt ?? 0) + 1}: ${VERDICT_TEXT[samples.verdict] ?? samples.verdict}.`;
  const bad = groups.find(([, r]) => r.verdict !== "AC");
  if (!bad) return "Every sample and hidden test passed.";
  const [group, r] = bad;
  if (r === NO_TESTS) return `Hidden ${group} tests: none are available for this problem yet.`;
  return `Hidden ${group} tests: ${VERDICT_TEXT[r.verdict] ?? r.verdict} on test ${(r.failedAt ?? 0) + 1}.`;
}

/** When the judge itself fails, every test counts as not passed and the player is told why. */
export function judgeFailure(problem: StageProblem, message: string): JudgeSummary {
  const hidden = Object.fromEntries(HIDDEN_GROUPS.map((g) => [g, false])) as Record<HiddenGroup, boolean>;
  return { verdict: "RE", samples: problem.samples.map(() => false), hidden, note: `The judge could not run (${message}).` };
}

export async function judgeBattle(
  problem: StageProblem,
  bodies: readonly string[],
  hidden: readonly HiddenTests[],
  deps: JudgeDeps,
  timeLimitMs = TIME_LIMIT_MS,
): Promise<JudgeSummary> {
  const code = assemble(problem, bodies);
  const shared: JudgeDeps = { compile: memoCompile(deps.compile), run: deps.run };
  const opts = { timeLimitMs };
  const samples = await judgeProblem(problem.driver, code, sampleTests(problem), opts, shared);
  // A crash stops the batch at the first failure, so each sample is also judged alone for its own pass/fail.
  const sampleOk: boolean[] = [];
  for (const t of sampleTests(problem)) sampleOk.push((await judgeProblem(problem.driver, code, [t], opts, shared)).verdict === "AC");
  const failAll = (passed: boolean) => Object.fromEntries(HIDDEN_GROUPS.map((g) => [g, passed])) as Record<HiddenGroup, boolean>;
  if (samples.verdict === "CE") {
    return { verdict: "CE", samples: problem.samples.map(() => false), hidden: failAll(false), note: compileNote(samples) };
  }
  const groups: [HiddenGroup, JudgeResult][] = [];
  for (const g of HIDDEN_GROUPS) {
    const tests = hidden.find((h) => h.group === g)?.tests ?? [];
    // A group with no tests proves nothing, so it does not pass.
    const r = tests.length > 0 ? await judgeProblem(problem.driver, code, tests, opts, shared) : NO_TESTS;
    groups.push([g, r]);
  }
  const hiddenOk = failAll(false);
  for (const [g, r] of groups) hiddenOk[g] = r.verdict === "AC";
  const all = [samples, ...groups.map(([, r]) => r)];
  const verdict = all.find((r) => r.verdict !== "AC")?.verdict ?? "AC";
  return { verdict, samples: sampleOk, hidden: hiddenOk, note: firstFailure(samples, groups) };
}
