/**
 * `content:verify` (ARCH §3.2, CURR §4): checks one problem package with native g++. Node only; it lives in scripts/
 * because lib/ stays pure.
 *
 * Checks, in order: files present, JSON/meta valid, markdown shape, samples match the reference, tests.json matches
 * gen.ts + the reference (or is rewritten with `write`), reference == brute on stress inputs, reference and assembled
 * components pass every hidden group, and every wrong solution fails with its declared verdict.
 */
import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import type { ZodType } from "zod";
import { encodeInput, generateSource, type FunctionSpec } from "@/lib/judge/harness/driver";
import { judgeProblem, type JudgeDeps, type JudgeResult } from "@/lib/judge/judge";
import type { RunResult } from "@/lib/judge/client";
import { outputsMatch } from "@/lib/judge/lc";
import { assembleLines, sampleToHarness } from "@/lib/stages/assemble";
import { PATTERN_NAMES } from "@/lib/stages/patterns";
import {
  componentsSchema,
  followupsSchema,
  INLINE_INPUT_MAX,
  metaSchema,
  PACKAGE_GROUPS,
  recognitionSchema,
  REQUIRED_FILES,
  testsSchema,
  type PackageGenerator,
  type PackageGroup,
  type PackageMeta,
  type PackageTests,
} from "@/lib/content/schema";

const execFileP = promisify(execFile);
const CACHE = resolve(".content-cache", "bin");
/** One fixed seed per format version: tests.json is a build artefact of gen.ts, so it must be reproducible. */
export const TESTS_SEED = 20261129;
const STRESS_COUNT = 300;
export const NATIVE_SPEEDUP = 8;
const EDITORIAL_SECTIONS = ["Intuition", "Brute force", "Optimal", "Proof sketch", "Complexity", "Pitfalls", "Follow-ups"];
const EXPLAIN_WORDS = { min: 70, max: 170 }; // about 30–60 s spoken

export interface Check {
  name: string;
  ok: boolean;
  detail?: string;
}

export interface VerifyReport {
  dir: string;
  slug: string;
  ok: boolean;
  checks: Check[];
}

export interface VerifyOptions {
  /** Rewrite tests.json from gen.ts + the reference instead of checking it. */
  write?: boolean;
}

// ---------- native compile + run (the stand-in for the browser workers) ----------

const binaries = new Map<Uint8Array, string>();

interface NativeBuild {
  ok: boolean;
  bin?: string;
  diagnostics: string;
}

/** In-flight and finished builds by source: parallel judge calls on one source share a single g++ run. */
const builds = new Map<string, Promise<NativeBuild>>();

function compileNative(source: string): Promise<NativeBuild> {
  const hit = builds.get(source);
  if (hit) return hit;
  const p = buildNative(source);
  builds.set(source, p);
  return p;
}

async function buildNative(source: string): Promise<NativeBuild> {
  mkdirSync(CACHE, { recursive: true });
  const base = join(CACHE, createHash("sha256").update(source).digest("hex").slice(0, 24));
  const ext = process.platform === "win32" ? ".exe" : "";
  const exe = `${base}${ext}`;
  if (existsSync(exe)) return { ok: true, bin: exe, diagnostics: "" };
  // Build under a unique name and rename, so another process never runs a half-written binary from the cache.
  // The source is pid-unique too: another process may be compiling the same hash right now.
  const tmp = `${base}.${process.pid}.tmp${ext}`;
  const src = `${base}.${process.pid}.cpp`;
  writeFileSync(src, source);
  try {
    await execFileP("g++", ["-std=c++20", "-O2", "-fno-exceptions", src, "-o", tmp], { maxBuffer: 1 << 24 });
  } catch (e: unknown) {
    const err = e as { stderr?: string; message?: string };
    return { ok: false, diagnostics: err.stderr ?? err.message ?? "g++ failed" };
  }
  try {
    renameSync(tmp, exe);
  } catch {
    // Another process won the race (Windows refuses to replace a running exe); its identical binary is in place.
    if (!existsSync(exe)) return { ok: true, bin: tmp, diagnostics: "" };
  }
  return { ok: true, bin: exe, diagnostics: "" };
}

function runNative(bin: string, stdin: string, timeoutMs: number): Promise<RunResult> {
  return new Promise((done) => {
    const started = performance.now();
    const child = spawn(bin, [], { stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, timeoutMs);
    child.stdout.on("data", (d: Buffer) => (stdout += d.toString()));
    child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
    child.on("error", (e) => {
      clearTimeout(timer);
      done({ status: "RE", exitCode: -1, stdout: "", stderr: e.message, wallMs: 0, detail: "spawn failed", memPages: 0 });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      const wallMs = Math.round(performance.now() - started);
      // MinGW binaries write CRLF on Windows; the browser's WASI runner writes LF.
      const out = stdout.replace(/\r\n/g, "\n");
      if (timedOut) return done({ status: "TLE", exitCode: -1, stdout: "", stderr, wallMs: timeoutMs, detail: "timeout", memPages: 0 });
      if (code !== 0) return done({ status: "RE", exitCode: code ?? -1, stdout: out, stderr, wallMs, detail: "non-zero exit", memPages: 0 });
      done({ status: "ok", exitCode: 0, stdout: out, stderr, wallMs, detail: "", memPages: 0 });
    });
    child.stdin.on("error", () => undefined); // a killed child closes stdin early; the close handler reports it
    child.stdin.end(stdin);
  });
}

export const nativeDeps: JudgeDeps = {
  async compile(source) {
    const r = await compileNative(source);
    const handle = new Uint8Array(1);
    if (r.bin) binaries.set(handle, r.bin);
    return { ok: r.ok, wasm: r.ok ? handle : undefined, diagnostics: r.diagnostics, timings: { compileMs: 0 } };
  },
  run(wasm, stdin, timeoutMs) {
    const bin = binaries.get(wasm);
    if (!bin) return Promise.resolve({ status: "RE", exitCode: -1, stdout: "", stderr: "", wallMs: 0, detail: "unknown binary", memPages: 0 });
    return runNative(bin, stdin, timeoutMs);
  },
};

/** Raw output lines of `code` on `inputs` (one harness input per test), in one process. */
async function outputsOf(driver: FunctionSpec, code: string, inputs: readonly string[], timeoutMs: number): Promise<string[] | string> {
  const c = await compileNative(generateSource(driver, code));
  if (!c.ok || !c.bin) return `compile error: ${c.diagnostics.split("\n").slice(0, 3).join(" ")}`;
  const r = await runNative(c.bin, encodeInput(inputs.map((i) => i.split("\n"))), timeoutMs);
  if (r.status !== "ok") return `${r.status} (${r.detail})`;
  const lines = r.stdout.split("\n").slice(0, inputs.length);
  return lines.length === inputs.length ? lines : `printed ${lines.length} of ${inputs.length} outputs`;
}

// ---------- pure checks ----------

function parseJson<T>(dir: string, file: string, schema: ZodType<T>): { value?: T; check: Check } {
  try {
    const parsed = schema.safeParse(JSON.parse(readFileSync(join(dir, file), "utf8")));
    if (parsed.success) return { value: parsed.data, check: { name: `${file} is valid`, ok: true } };
    const issue = parsed.error.issues[0];
    return { check: { name: `${file} is valid`, ok: false, detail: `${issue.path.join(".")}: ${issue.message}` } };
  } catch (e: unknown) {
    return { check: { name: `${file} is valid`, ok: false, detail: e instanceof Error ? e.message : String(e) } };
  }
}

/** Markdown shape rules; pure so the unit tests can pin them. */
export function markdownChecks(files: Readonly<Record<"problem" | "hints" | "editorial" | "explain", string>>, title: string): Check[] {
  const headings = (md: string, level: string) => md.split("\n").filter((l) => l.startsWith(`${level} `)).map((l) => l.slice(level.length + 1).trim());
  const hints = headings(files.hints, "##");
  const sections = headings(files.editorial, "##");
  const missing = EDITORIAL_SECTIONS.filter((s) => !sections.includes(s));
  const words = files.explain.trim().split(/\s+/).filter(Boolean).length;
  const firstLine = files.problem.split("\n")[0]?.trim() ?? "";
  const body = files.problem.split("\n").slice(1).join("\n").trim();
  return [
    { name: "problem.md starts with the title", ok: firstLine === `# ${title}` && body.length > 0, detail: firstLine },
    { name: "hints.md has 3 rungs", ok: hints.length === 3 && hints.every((h, i) => h === `Hint ${i + 1}`), detail: hints.join(", ") },
    { name: "editorial.md has every section", ok: missing.length === 0, detail: missing.length ? `missing ${missing.join(", ")}` : undefined },
    {
      name: "explain.md is a 30–60 s explanation",
      ok: words >= EXPLAIN_WORDS.min && words <= EXPLAIN_WORDS.max,
      detail: `${words} words (${EXPLAIN_WORDS.min}–${EXPLAIN_WORDS.max})`,
    },
  ];
}

function followupRule(meta: PackageMeta, count: number): Check {
  const need = meta.difficulty === "easy" ? 1 : 2;
  return { name: `≥${need} follow-ups for ${meta.difficulty}`, ok: count >= need, detail: `${count}` };
}

/** Every generated input (hidden groups and stress) must satisfy the package's own `validate`. */
export function constraintCheck(gen: PackageGenerator, hidden: Record<PackageGroup, string[]>, stress: readonly string[]): Check {
  const all: [string, string][] = [
    ...PACKAGE_GROUPS.flatMap((g) => hidden[g].map((input, i): [string, string] => [`${g} #${i + 1}`, input])),
    ...stress.map((input, i): [string, string] => [`stress #${i + 1}`, input]),
  ];
  for (const [where, input] of all) {
    const problem = gen.validate(input);
    if (problem !== null) return { name: "every generated input meets the constraints", ok: false, detail: `${where}: ${problem}` };
  }
  return { name: "every generated input meets the constraints", ok: true, detail: `${all.length} inputs` };
}

/** Scout and threat wiring: the cracking card can be drawn, every card has a name, every threat has a counter. */
export function battleChecks(meta: PackageMeta, optimalIds: readonly string[]): Check[] {
  const deckIds = meta.battle.deck.map((c) => c.id);
  const unnamed = [...new Set([...meta.patterns, ...deckIds])].filter((id) => !(id in PATTERN_NAMES));
  const counters = new Set([...optimalIds, ...PACKAGE_GROUPS.map((g) => `test:${g}`)]);
  const orphan = meta.battle.threats.filter((t) => !counters.has(t.counter)).map((t) => `${t.id} → ${t.counter}`);
  return [
    { name: "the deck holds the cracking card", ok: deckIds.includes(meta.patterns[0]), detail: meta.patterns[0] },
    { name: "every card has a display name", ok: unnamed.length === 0, detail: unnamed.join(", ") || undefined },
    { name: "every threat is countered by an optimal component or a test group", ok: orphan.length === 0, detail: orphan.join(", ") || undefined },
  ];
}

// ---------- the verifier ----------

async function importExport<T>(file: string, name: string): Promise<T | undefined> {
  const mod = (await import(/* @vite-ignore */ pathToFileURL(file).href)) as Record<string, unknown>;
  return mod[name] as T | undefined;
}

/**
 * Judges groups one after another (parallel runs on a loaded machine produce false TLEs). The perf group runs one
 * process per test: a batch's wall time is averaged over its tests, which would let one slow test hide behind a fast one.
 */
async function judgeAllGroups(
  driver: FunctionSpec,
  code: string,
  tests: FullTests,
  timeLimitMs: number,
  groups: readonly PackageGroup[] = PACKAGE_GROUPS,
): Promise<[PackageGroup, JudgeResult][]> {
  const out: [PackageGroup, JudgeResult][] = [];
  for (const g of groups) {
    if (g !== "perf") {
      out.push([g, await judgeProblem(driver, code, tests.groups[g], { timeLimitMs }, nativeDeps)]);
      continue;
    }
    let result: JudgeResult | undefined;
    for (const t of tests.groups[g]) {
      const r = await judgeProblem(driver, code, [t], { timeLimitMs }, nativeDeps);
      if (r.verdict !== "AC" || !result) result = r;
      if (r.verdict !== "AC") break;
    }
    out.push([g, result ?? (await judgeProblem(driver, code, [], { timeLimitMs }, nativeDeps))]);
  }
  return out;
}

/** Tests with every input present, as gen.ts produced them. */
interface FullTests {
  seed: number;
  groups: Record<PackageGroup, { input: string; expected: string }[]>;
}

const sha256 = (s: string): string => createHash("sha256").update(s).digest("hex");

/** The tests.json form: long inputs become their hash (INLINE_INPUT_MAX). */
export function storedTests(full: FullTests): PackageTests {
  const compact = (t: { input: string; expected: string }) =>
    t.input.length <= INLINE_INPUT_MAX ? t : { inputSha256: sha256(t.input), expected: t.expected };
  const groups = Object.fromEntries(PACKAGE_GROUPS.map((g) => [g, full.groups[g].map(compact)])) as PackageTests["groups"];
  return { formatVersion: 1, seed: full.seed, groups };
}

const describeGroups = (rs: readonly [string, JudgeResult][]) => rs.map(([g, r]) => `${g} ${r.verdict}`).join(", ");

export async function verifyPackage(dirIn: string, opts: VerifyOptions = {}): Promise<VerifyReport> {
  const dir = resolve(dirIn);
  const checks: Check[] = [];
  const fail = (slug: string): VerifyReport => ({ dir, slug, ok: false, checks });

  const missing = REQUIRED_FILES.filter((f) => !existsSync(join(dir, f)) && !(opts.write && f === "tests.json"));
  checks.push({ name: "required files present", ok: missing.length === 0, detail: missing.join(", ") || undefined });
  const wrongDir = join(dir, "wrong");
  const wrongFiles = existsSync(wrongDir) ? readdirSync(wrongDir).filter((f) => f.endsWith(".cpp")).sort() : [];
  checks.push({ name: "≥2 wrong solutions", ok: wrongFiles.length >= 2, detail: `${wrongFiles.length}` });
  if (missing.length) return fail("?");

  const metaParsed = metaSchema.safeParse(await importExport(join(dir, "meta.ts"), "meta"));
  if (!metaParsed.success) {
    const issue = metaParsed.error.issues[0];
    checks.push({ name: "meta.ts is valid", ok: false, detail: `${issue.path.join(".")}: ${issue.message}` });
    return fail("?");
  }
  const meta = metaParsed.data;
  checks.push({ name: "meta.ts is valid", ok: true });
  const declared = Object.keys(meta.wrong).sort();
  checks.push({
    name: "meta.wrong lists exactly the files in wrong/",
    ok: declared.join() === wrongFiles.join(),
    detail: `declared ${declared.join(", ")}; found ${wrongFiles.join(", ")}`,
  });
  if (meta.difficulty !== "easy") {
    checks.push({ name: "a TLE wrong solution for medium/hard", ok: Object.values(meta.wrong).includes("TLE") });
  }

  const components = parseJson(dir, "components.json", componentsSchema);
  const recognition = parseJson(dir, "recognition.json", recognitionSchema);
  const followups = parseJson(dir, "followups.json", followupsSchema);
  checks.push(components.check, recognition.check, followups.check);
  if (recognition.value) {
    checks.push({ name: "recognition lists the cracking card", ok: recognition.value.cards.includes(meta.patterns[0]), detail: meta.patterns[0] });
  }
  if (followups.value) checks.push(followupRule(meta, followups.value.length));
  checks.push(...battleChecks(meta, components.value?.tiers.optimal.map((c) => c.id) ?? []));
  const md = (f: string) => readFileSync(join(dir, f), "utf8");
  checks.push(...markdownChecks({ problem: md("problem.md"), hints: md("hints.md"), editorial: md("editorial.md"), explain: md("explain.md") }, meta.title));

  const gen = await importExport<PackageGenerator>(join(dir, "gen.ts"), "generator");
  if (!gen || typeof gen.generate !== "function" || typeof gen.stress !== "function" || typeof gen.validate !== "function") {
    checks.push({ name: "gen.ts exports generator { generate, stress, validate }", ok: false });
    return fail(meta.slug);
  }

  const driver: FunctionSpec = meta.driver;
  const solution = md("solution.cpp");
  const brute = md("brute.cpp");
  // Native -O2 runs several times faster than the browser's clang->WASM build, so judging here uses the limit divided
  // by NATIVE_SPEEDUP: a reference that passes keeps headroom in the browser, and an O(n^2) solution cannot hide under
  // a limit it would only exceed in WASM.
  const timeMs = Math.round(meta.limits.timeMs / NATIVE_SPEEDUP);
  const slow = 60_000; // generous cap for runs that only produce expected outputs

  // Samples: the reference must print exactly the stated outputs.
  const sampleOut = await outputsOf(driver, solution, meta.samples.map((s) => sampleToHarness(s.input)), slow);
  if (typeof sampleOut === "string") checks.push({ name: "reference runs the samples", ok: false, detail: sampleOut });
  else {
    const bad = meta.samples.findIndex((s, i) => !outputsMatch(s.output.replace(/\s+/g, ""), sampleOut[i]));
    checks.push({ name: "sample outputs match the reference", ok: bad < 0, detail: bad < 0 ? undefined : `sample ${bad + 1}: reference printed ${sampleOut[bad]}` });
  }

  // tests.json is generated: inputs from gen.ts, expected from the reference.
  const inputs = gen.generate(TESTS_SEED);
  checks.push(constraintCheck(gen, inputs, gen.stress(TESTS_SEED, STRESS_COUNT)));
  const groups = {} as FullTests["groups"];
  for (const g of PACKAGE_GROUPS) {
    const out = await outputsOf(driver, solution, inputs[g], slow);
    if (typeof out === "string") {
      checks.push({ name: `reference produces ${g} outputs`, ok: false, detail: out });
      return fail(meta.slug);
    }
    groups[g] = inputs[g].map((input, i) => ({ input, expected: out[i] }));
  }
  const fresh: FullTests = { seed: TESTS_SEED, groups };
  const stored = storedTests(fresh);
  const freshText = `${JSON.stringify(stored, null, 1)}\n`;
  const testsPath = join(dir, "tests.json");
  if (opts.write) {
    writeFileSync(testsPath, freshText);
    checks.push({ name: "tests.json written", ok: true, detail: PACKAGE_GROUPS.map((g) => `${g} ${groups[g].length}`).join(", ") });
  } else {
    const onDisk = parseJson(dir, "tests.json", testsSchema);
    checks.push(onDisk.check);
    // Raw text, not the parsed value: zod strips unknown keys, which would hide junk in the file.
    const same = onDisk.value !== undefined && readFileSync(testsPath, "utf8").replace(/\r\n/g, "\n") === freshText;
    checks.push({ name: "tests.json is up to date with gen.ts and the reference", ok: same, detail: same ? undefined : "run npm run content:tests" });
  }

  // Stress: reference and brute must agree on many small random inputs.
  const stressIn = gen.stress(TESTS_SEED, STRESS_COUNT);
  const [refOut, bruteOut] = await Promise.all([outputsOf(driver, solution, stressIn, slow), outputsOf(driver, brute, stressIn, slow)]);
  if (typeof refOut === "string" || typeof bruteOut === "string") {
    checks.push({ name: "reference == brute on stress inputs", ok: false, detail: typeof refOut === "string" ? `reference: ${refOut}` : `brute: ${bruteOut}` });
  } else {
    const bad = stressIn.findIndex((_, i) => !outputsMatch(refOut[i], bruteOut[i]));
    checks.push({
      name: `reference == brute on ${stressIn.length} stress inputs`,
      ok: bad < 0,
      detail: bad < 0 ? undefined : `input ${JSON.stringify(stressIn[bad])}: reference ${refOut[bad]}, brute ${bruteOut[bad]}`,
    });
  }

  // Everything below judges against the fresh tests, so a stale tests.json does not hide other failures.
  const ref = await judgeAllGroups(driver, solution, fresh, timeMs);
  checks.push({ name: "reference passes every group in the time limit", ok: ref.every(([, r]) => r.verdict === "AC"), detail: describeGroups(ref) });

  if (components.value) {
    // The optimal tier must pass everything; slower tiers (brute, better) only the groups that do not test growth.
    for (const name of ["optimal", "better", "brute"] as const) {
      const tierCards = components.value.tiers[name];
      if (!tierCards) continue;
      const groupsFor: readonly PackageGroup[] = name === "optimal" ? PACKAGE_GROUPS : ["basic", "edge", "random"];
      const rs = await judgeAllGroups(driver, assembleLines(driver, tierCards.flatMap((c) => c.lines)), fresh, timeMs, groupsFor);
      checks.push({
        name: `${name} components assemble and pass ${name === "optimal" ? "every group" : "basic/edge/random"}`,
        ok: rs.every(([, r]) => r.verdict === "AC"),
        detail: describeGroups(rs),
      });
    }
  }

  for (const file of wrongFiles) {
    const want = meta.wrong[file];
    const rs = await judgeAllGroups(driver, readFileSync(join(wrongDir, file), "utf8"), fresh, timeMs);
    const rejected = rs.some(([, r]) => r.verdict !== "AC");
    // A TLE solution must be correct and only too slow: AC on the small groups, TLE on perf. A machine that is merely
    // busy cannot then make a WA-on-edge solution look like a growth bug.
    const matched =
      want === "TLE"
        ? rs.every(([g, r]) => r.verdict === (g === "perf" ? "TLE" : "AC"))
        : want !== undefined && rs.some(([, r]) => r.verdict === want);
    checks.push({ name: `wrong/${file} is rejected with ${want ?? "?"}`, ok: rejected && matched, detail: describeGroups(rs) });
  }

  return { dir, slug: meta.slug, ok: checks.every((c) => c.ok), checks };
}

/** Every package directory under content/problems/<arena>/<slug>. */
export function packageDirs(root = resolve("content", "problems")): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((a) => a.isDirectory())
    .flatMap((a) =>
      readdirSync(join(root, a.name), { withFileTypes: true })
        .filter((p) => p.isDirectory())
        .map((p) => join(root, a.name, p.name)),
    )
    .sort();
}

export function formatReport(r: VerifyReport): string {
  const lines = r.checks.map((c) => `  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? `  (${c.detail})` : ""}`);
  return [`${r.ok ? "PASS" : "FAIL"} ${r.slug}  ${r.dir}`, ...lines].join("\n");
}
