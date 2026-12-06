import { describe, expect, it } from "vitest";
import index from "@/content/a2z-index.json";
import { packageRefs } from "@/lib/content/problems";
import { arenaView, indexMismatches, openArenas, type PackageRef } from "./arena";
import type { IndexRow } from "./summary";

const row = (over: Partial<IndexRow>): IndexRow => ({
  sheetNo: 1,
  step: 3,
  stepTitle: "Arrays",
  sheetTitle: "t",
  kind: "problem",
  arena: 3,
  slug: null,
  status: "todo",
  ...over,
});

const pkg = (over: Partial<PackageRef>): PackageRef => ({
  slug: "p",
  title: "P",
  arena: 3,
  difficulty: "easy",
  sheetRef: { sheetNo: [1] },
  ...over,
});

describe("openArenas", () => {
  it("lists each arena with a package once, in arena order, and skips arenas without packages", () => {
    const rows = [row({ sheetNo: 1, arena: 1, stepTitle: "Basics" }), row({ sheetNo: 2 }), row({ sheetNo: 3 }), row({ sheetNo: 4, arena: 4 })];
    const packages = [
      pkg({ slug: "b", sheetRef: { sheetNo: [3] } }),
      pkg({ slug: "a", arena: 1, sheetRef: { sheetNo: [1] } }),
      pkg({ slug: "c", sheetRef: { sheetNo: [2] } }),
    ];
    const open = openArenas(rows, packages);
    expect(open.map((v) => v.arena)).toEqual([1, 3]);
    expect(open[0].name).toBe("Basics");
    expect(open[1].battles.map((b) => b.slug)).toEqual(["c", "b"]);
  });

  it("drops a package whose arena the index does not hold", () => {
    expect(openArenas([row({})], [pkg({ arena: 9 })])).toEqual([]);
  });

  it("opens Arenas 1, 2 and 3 for the shipped packages", () => {
    const open = openArenas(index as IndexRow[], packageRefs());
    expect(open.map((v) => v.arena)).toEqual([1, 2, 3]);
    expect(open[0].battles.map((b) => b.slug)).toEqual(["kite-loom", "mirror-plate", "tile-yard", "echo-lock", "drill-ranks", "stair-herald", "relay-lanterns", "tide-motto", "moss-rings", "flag-ledger", "gate-tally"]);
    expect(open[1].battles.map((b) => b.slug)).toEqual(["drift-shelf", "night-regatta", "tidy-crews", "quarry-pick"]);
  });
});

describe("arenaView", () => {
  it("returns null for an arena the index does not have", () => {
    expect(arenaView([row({})], [], 9)).toBeNull();
  });

  it("lists the arena's packages in sheet order and counts only its problem rows", () => {
    const rows = [row({ sheetNo: 1 }), row({ sheetNo: 2, kind: "lesson" }), row({ sheetNo: 3 }), row({ sheetNo: 4, arena: 4 })];
    const packages = [
      pkg({ slug: "late", title: "Late", sheetRef: { sheetNo: [3] } }),
      pkg({ slug: "early", title: "Early", difficulty: "medium", sheetRef: { sheetNo: [3, 1] } }),
      pkg({ slug: "elsewhere", arena: 4, sheetRef: { sheetNo: [4] } }),
    ];
    expect(arenaView(rows, packages, 3)).toEqual({
      arena: 3,
      name: "Arrays",
      problems: 2,
      battles: [
        { slug: "early", title: "Early", difficulty: "medium", sheetNo: 1 },
        { slug: "late", title: "Late", difficulty: "easy", sheetNo: 3 },
      ],
    });
  });

  it("breaks a sheet-row tie by slug so the order is stable", () => {
    const packages = [pkg({ slug: "b" }), pkg({ slug: "a" })];
    expect(arenaView([row({})], packages, 3)?.battles.map((b) => b.slug)).toEqual(["a", "b"]);
  });
});

describe("indexMismatches", () => {
  it("is empty when the claimed rows are shipped with the package slug", () => {
    expect(indexMismatches([row({ slug: "p", status: "shipped" }), row({ sheetNo: 2 })], [pkg({})])).toEqual([]);
  });

  it("reports a claimed row that is still todo or names another slug", () => {
    expect(indexMismatches([row({})], [pkg({})])).toEqual([
      "row 1 has slug null, expected p",
      "row 1 (p) is todo, expected shipped",
    ]);
  });

  it("reports rows missing from the index, lesson rows and arena mismatches", () => {
    const rows = [row({ sheetNo: 2, kind: "lesson", arena: 4, slug: "p", status: "shipped" })];
    expect(indexMismatches(rows, [pkg({ sheetRef: { sheetNo: [1, 2] } })])).toEqual([
      "p claims row 1, which is not in the index",
      "p claims row 2, a lesson row",
      "p is in arena 3 but row 2 is in arena 4",
    ]);
  });

  it("reports a row claimed twice", () => {
    const rows = [row({ slug: "b", status: "shipped" })];
    expect(indexMismatches(rows, [pkg({ slug: "a" }), pkg({ slug: "b" })])).toContain("row 1 is claimed by both a and b");
  });

  it("reports a slug or shipped status that no package backs", () => {
    expect(indexMismatches([row({ slug: "gone", status: "shipped" })], [])).toEqual([
      "row 1 names gone, but no package with that slug claims it",
      "row 1 is shipped with no package",
    ]);
  });

  it("finds no mismatch between the real index and the shipped packages", () => {
    expect(indexMismatches(index as IndexRow[], packageRefs())).toEqual([]);
  });

  it("lists all ten arena 3 battles in sheet order", () => {
    const view = arenaView(index as IndexRow[], packageRefs(), 3);
    expect(view?.battles.map((b) => [b.sheetNo, b.slug])).toEqual([
      [39, "highest-reading"],
      [40, "second-summit"],
      [41, "ticket-roll"],
      [43, "banner-wheel"],
      [45, "empty-slots-last"],
      [46, "guild-muster"],
      [48, "lantern-census"],
      [53, "pair-to-target"],
      [54, "beacon-bands"],
      [56, "richest-run"],
    ]);
  });
});
