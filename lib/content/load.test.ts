import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generator } from "@/content/problems/arena-03/pair-to-target/gen";
import rawTests from "@/content/problems/arena-03/pair-to-target/tests.json";
import { renderRegistry } from "@/scripts/content/registry.mjs";
import { PACKAGES } from "./generated/packages";
import { resolveHiddenTests, sha256Hex } from "./hiddenTests";
import { buildProblems, statementParagraphs, toStageProblem, type RawPackage } from "./load";
import { getProblem, problemSlugs } from "./problems";
import type { PackageGenerator } from "./schema";

const raw = PACKAGES.find((p) => p.meta.slug === "pair-to-target") as RawPackage;

describe("generated registry", () => {
  it("is up to date with content/problems (run npm run content:registry)", () => {
    const fresh: Record<string, string> = renderRegistry();
    for (const [file, body] of Object.entries(fresh)) {
      const onDisk = readFileSync(new URL(`./generated/${file}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
      expect(onDisk, file).toBe(body);
    }
  });

  it("serves every package by slug", () => {
    expect(problemSlugs()).toContain("pair-to-target");
    expect(getProblem("pair-to-target")?.title).toBe("Pair to Target");
    expect(getProblem("highest-reading")?.pattern).toBe("linear-scan");
    expect(getProblem("empty-slots-last")?.driver).toMatchObject({ returns: "void", outParam: "slots" });
    expect(getProblem("beacon-bands")?.driver).toMatchObject({ returns: "void", outParam: "beacons" });
    expect(getProblem("richest-run")?.driver).toMatchObject({ returns: "long long" });
    expect(getProblem("richest-run")?.pattern).toBe("kadane");
    expect(getProblem("no-such-problem")).toBeUndefined();
    expect(getProblem("__proto__")).toBeUndefined();
  });
});

describe("toStageProblem", () => {
  const p = toStageProblem(raw);

  it("takes the statement from problem.md and the model explanation from explain.md", () => {
    expect(p.statement[0]).toMatch(/^You are given an integer array `nums`/);
    expect(p.statement).toHaveLength(2);
    expect(p.explanation).toBe(raw.explainMd.trim());
  });

  it("plays the optimal tier and the first pattern card", () => {
    expect(p.pattern).toBe(raw.meta.patterns[0]);
    expect(p.components.map((c) => c.id)).toEqual(["declare-seen", "loop-need", "check-before-insert", "close-loop"]);
    expect(p.components.filter((c) => c.edge).map((c) => c.id)).toEqual(["check-before-insert"]);
  });

  it("turns each follow-up twist into a question with a note of the new approach and cost", () => {
    expect(p.followups[0].prompt).toBe("The array arrives sorted and you may use only O(1) extra space. What changes?");
    expect(p.followups[0].note).toMatch(/: O\(n\) time, O\(1\) space\.$/);
  });

  it("rejects a package whose directory and slug disagree, or whose JSON is malformed", () => {
    expect(() => toStageProblem({ ...raw, dir: "arena-03/other" })).toThrow(/meta.slug/);
    expect(() => toStageProblem({ ...raw, followups: [{ twist: "x" }] })).toThrow();
    expect(() => toStageProblem({ ...raw, components: { tiers: {} } })).toThrow();
    expect(() => toStageProblem({ ...raw, problemMd: "# Pair to Target\n\n" })).toThrow(/no statement/);
    expect(() => toStageProblem({ ...raw, problemMd: "# Pair to Target\n\nUse `nums.\n\nFine `x`." })).toThrow(/paragraph 1 has an unmatched backtick/);
    expect(() => buildProblems([raw, raw])).toThrow(/duplicate/);
  });
});

describe("statementParagraphs", () => {
  it("drops the title, joins wrapped lines and splits on blank lines", () => {
    expect(statementParagraphs("# T\r\n\r\nOne\ntwo.\n\n\nThree.\n")).toEqual(["One two.", "Three."]);
  });
});

describe("resolveHiddenTests", () => {
  it("regenerates hashed inputs from gen.ts and keeps every stored expected output", async () => {
    const hidden = await resolveHiddenTests(rawTests, generator);
    expect(hidden.map((h) => h.group)).toEqual(["basic", "edge", "random", "perf"]);
    for (const { group, tests } of hidden) {
      const stored = rawTests.groups[group];
      expect(tests).toHaveLength(stored.length);
      for (const [i, t] of tests.entries()) {
        expect(t.group).toBe(group);
        expect(t.expected).toBe(stored[i].expected);
        const s = stored[i];
        if ("inputSha256" in s) expect(createHash("sha256").update(t.input).digest("hex")).toBe(s.inputSha256);
        else expect(t.input).toBe(s.input);
      }
    }
    // The perf group is what tests.json does not inline: two inputs of 100,000 values each.
    expect(hidden[3].tests.every((t) => t.input.split(",").length === 100_000)).toBe(true);
  });

  it("refuses to judge when gen.ts no longer produces the stored input", async () => {
    const drifted: PackageGenerator = {
      generate: (seed) => {
        const g = generator.generate(seed);
        return { ...g, perf: g.perf.map((s) => `${s} `) };
      },
      stress: generator.stress,
      validate: generator.validate,
    };
    await expect(resolveHiddenTests(rawTests, drifted)).rejects.toThrow(/does not match tests.json/);
    const short: PackageGenerator = { generate: (seed) => ({ ...generator.generate(seed), perf: [] }), stress: generator.stress, validate: generator.validate };
    await expect(resolveHiddenTests(rawTests, short)).rejects.toThrow(/produced no input/);
  });

  it("rejects a malformed tests.json", async () => {
    await expect(resolveHiddenTests({ formatVersion: 1, seed: 1, groups: {} }, generator)).rejects.toThrow();
  });

  it("sha256Hex matches node's hash", async () => {
    expect(await sha256Hex("abc")).toBe(createHash("sha256").update("abc").digest("hex"));
  });
});
