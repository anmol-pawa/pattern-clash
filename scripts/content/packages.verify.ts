/**
 * Entry point for `npm run content:verify` (and `content:tests`, which runs it with `--mode write` to rewrite tests.json).
 * Runs under Vitest only for its TypeScript + `@/` alias loading; each package is one test with a readable report.
 */
import { relative } from "node:path";
import { describe, expect, it } from "vitest";
import { formatReport, packageDirs, verifyPackage } from "./verify";

const write = import.meta.env.MODE === "write";
const dirs = packageDirs();

describe(write ? "content:tests" : "content:verify", () => {
  it("finds at least one package", () => {
    expect(dirs.length).toBeGreaterThan(0);
  });

  for (const dir of dirs) {
    it(relative(process.cwd(), dir).replace(/\\/g, "/"), async () => {
      const report = await verifyPackage(dir, { write });
      process.stdout.write(`${formatReport(report)}\n`);
      expect(report.checks.filter((c) => !c.ok).map((c) => `${c.name}: ${c.detail ?? ""}`)).toEqual([]);
    }, 300_000);
  }
});
