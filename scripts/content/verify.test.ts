/**
 * The verifier must pass the real package and fail each kind of broken copy (ROADMAP P1.4a). Broken copies live in
 * the gitignored .content-cache/, inside the project so the `@/` alias still resolves for their meta.ts and gen.ts.
 */
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { markdownChecks, verifyPackage, type VerifyReport } from "./verify";

const SOURCE = resolve("content/problems/arena-03/pair-to-target");

function brokenCopy(name: string, mutate: (dir: string) => void): string {
  const dir = resolve(".content-cache", "broken", name);
  cpSync(SOURCE, dir, { recursive: true, force: true });
  mutate(dir);
  return dir;
}

const edit = (dir: string, file: string, change: (text: string) => string) => {
  const path = join(dir, file);
  writeFileSync(path, change(readFileSync(path, "utf8")));
};

const failed = (r: VerifyReport) => r.checks.filter((c) => !c.ok).map((c) => c.name);

describe("verifyPackage", () => {
  it("passes the shipped package", async () => {
    const r = await verifyPackage(SOURCE);
    expect(failed(r)).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it("fails when the brute force disagrees with the reference", async () => {
    const dir = brokenCopy("brute-disagrees", (d) => edit(d, "brute.cpp", (s) => s.replace("return {i, j};", "return {j, i};")));
    const r = await verifyPackage(dir);
    expect(r.ok).toBe(false);
    expect(failed(r).some((n) => n.startsWith("reference == brute"))).toBe(true);
  });

  it("fails when a wrong solution is actually correct", async () => {
    const dir = brokenCopy("wrong-accepted", (d) => cpSync(join(d, "solution.cpp"), join(d, "wrong", "insert-first.cpp")));
    const r = await verifyPackage(dir);
    expect(failed(r)).toEqual(["wrong/insert-first.cpp is rejected with WA"]);
  });

  it("fails when a solution declared TLE is fast, or is wrong rather than slow", async () => {
    const fast = brokenCopy("tle-fast", (d) => cpSync(join(d, "solution.cpp"), join(d, "wrong", "all-pairs.cpp")));
    expect(failed(await verifyPackage(fast))).toEqual(["wrong/all-pairs.cpp is rejected with TLE"]);
    const wrongNotSlow = brokenCopy("tle-is-wa", (d) => cpSync(join(d, "wrong", "insert-first.cpp"), join(d, "wrong", "all-pairs.cpp")));
    expect(failed(await verifyPackage(wrongNotSlow))).toEqual(["wrong/all-pairs.cpp is rejected with TLE"]);
  });

  it("fails when tests.json carries keys the generator did not write", async () => {
    const dir = brokenCopy("tests-junk", (d) => edit(d, "tests.json", (s) => s.replace('"seed":', '"note": "hand-edited",\n "seed":')));
    expect(failed(await verifyPackage(dir))).toEqual(["tests.json is up to date with gen.ts and the reference"]);
  });

  it("fails when the optimal components do not assemble into a passing solution", async () => {
    const dir = brokenCopy("components-wrong", (d) =>
      edit(d, "components.json", (s) => {
        const json = JSON.parse(s) as { tiers: { optimal: { id: string; lines: string[] }[] } };
        const guard = json.tiers.optimal.find((c) => c.id === "check-before-insert")!;
        guard.lines = [guard.lines[2], guard.lines[0], guard.lines[1]]; // insert before the lookup
        return JSON.stringify(json, null, 2);
      }),
    );
    const r = await verifyPackage(dir);
    expect(failed(r)).toEqual(["optimal components assemble and pass every group"]);
  });

  it("fails when tests.json is stale", async () => {
    const dir = brokenCopy("tests-stale", (d) => edit(d, "tests.json", (s) => s.replace('"expected": "[0,1]"', '"expected": "[1,0]"')));
    const r = await verifyPackage(dir);
    expect(failed(r)).toEqual(["tests.json is up to date with gen.ts and the reference"]);
  });

  it("fails when a generated input breaks the stated constraints", async () => {
    // Tighten the stated minimum to 3: the two-element basic and edge cases now break it.
    const dir = brokenCopy("constraints-broken", (d) => edit(d, "gen.ts", (s) => s.replace("{ min: 2, max: 100_000 }", "{ min: 3, max: 100_000 }")));
    const r = await verifyPackage(dir);
    expect(failed(r)).toEqual(["every generated input meets the constraints"]);
    expect(r.checks.find((c) => !c.ok)?.detail).toMatch(/^basic #1: nums has 2 values/);
  });

  it("fails when a threat's counter names no component or test group", async () => {
    const dir = brokenCopy("threat-orphan", (d) => edit(d, "meta.ts", (s) => s.replace('counter: "check-before-insert"', 'counter: "check-first"')));
    const r = await verifyPackage(dir);
    expect(failed(r)).toEqual(["every threat is countered by an optimal component or a test group"]);
  });

  it("fails when a required file is missing", async () => {
    const dir = brokenCopy("missing-hints", (d) => rmSync(join(d, "hints.md")));
    const r = await verifyPackage(dir);
    expect(r.ok).toBe(false);
    expect(r.checks.find((c) => c.name === "required files present")?.detail).toBe("hints.md");
  });

  it("fails when meta.wrong does not match wrong/", async () => {
    const dir = brokenCopy("wrong-undeclared", (d) => cpSync(join(d, "wrong", "all-pairs.cpp"), join(d, "wrong", "extra.cpp")));
    const r = await verifyPackage(dir);
    expect(failed(r)).toContain("meta.wrong lists exactly the files in wrong/");
  });
});

describe("markdownChecks", () => {
  const good = {
    problem: "# T\n\nBody.",
    hints: "## Hint 1\na\n## Hint 2\nb\n## Hint 3\nc",
    editorial: ["Intuition", "Brute force", "Optimal", "Proof sketch", "Complexity", "Pitfalls", "Follow-ups"].map((h) => `## ${h}\nx`).join("\n"),
    explain: Array.from({ length: 100 }, () => "word").join(" "),
  };

  it("accepts a well-formed set", () => {
    expect(markdownChecks(good, "T").every((c) => c.ok)).toBe(true);
  });

  it("rejects two hint rungs, a missing editorial section, a long explanation and a mismatched title", () => {
    const bad = markdownChecks(
      {
        problem: "# Other\n\nBody.",
        hints: "## Hint 1\na\n## Hint 2\nb",
        editorial: good.editorial.replace("## Pitfalls", "## Traps"),
        explain: Array.from({ length: 400 }, () => "word").join(" "),
      },
      "T",
    );
    expect(bad.filter((c) => !c.ok).map((c) => c.name)).toEqual([
      "problem.md starts with the title",
      "hints.md has 3 rungs",
      "editorial.md has every section",
      "explain.md is a 30–60 s explanation",
    ]);
    expect(bad.find((c) => c.name === "editorial.md has every section")?.detail).toBe("missing Pitfalls");
  });
});
