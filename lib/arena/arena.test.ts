import { describe, expect, it } from "vitest";
import { LANE_LENGTH, TICK_MS } from "@/lib/battle/constants";
import { replay } from "@/lib/battle/sim";
import { DEMO_CONFIG, demoScript, demoSeed } from "./demo";
import { advanceFx, applyImpacts, BURST_MS, createFx, HITSTOP_MS, ingest, LABEL_MS, SHAKE_MS, shakeOffset } from "./fx";
import { computeLayout, DESIGN_HEIGHT, DESIGN_WIDTH, laneAtX, unitPoint } from "./layout";
import { advanceRunner, alphaOf, createRunner, queueInput } from "./runner";

describe("layout", () => {
  it("splits a drop into lanes at the host's centre line", () => {
    expect(laneAtX(10, 0, 390)).toBe("left");
    expect(laneAtX(194, 0, 390)).toBe("left");
    expect(laneAtX(195, 0, 390)).toBe("right");
    expect(laneAtX(500, 200, 400)).toBe("right");
    expect(laneAtX(350, 200, 400)).toBe("left");
  });

  it("fits the design frame inside an iPhone 14 portrait viewport, centred", () => {
    const l = computeLayout(390, 664);
    expect(l.frame.w).toBeLessThanOrEqual(390);
    expect(l.frame.h).toBeLessThanOrEqual(664);
    expect(l.frame.x).toBeCloseTo((390 - l.frame.w) / 2);
    expect(l.scale).toBeCloseTo(Math.min(390 / DESIGN_WIDTH, 664 / DESIGN_HEIGHT));
  });

  it("letterboxes a wide desktop viewport and keeps the arena portrait", () => {
    const l = computeLayout(1280, 720);
    expect(l.frame.h).toBeCloseTo(720);
    expect(l.frame.w).toBeCloseTo(DESIGN_WIDTH * (720 / DESIGN_HEIGHT));
    expect(l.frame.x).toBeGreaterThan(0);
  });

  it("puts the enemy towers above the river and walks units from enemy to player", () => {
    const l = computeLayout(390, 700);
    expect(l.towers.king.y).toBeLessThan(l.towers.left.y);
    expect(l.towers.left.y).toBeLessThan(l.riverY);
    expect(unitPoint(l, "left", 0)).toEqual({ x: l.laneX.left, y: l.enemyY });
    expect(unitPoint(l, "right", LANE_LENGTH)).toEqual({ x: l.laneX.right, y: l.playerY });
    expect(unitPoint(l, "left", LANE_LENGTH * 9).y).toBe(l.playerY);
    expect(unitPoint(l, "left", -5).y).toBe(l.enemyY);
  });

  it("survives a zero-size viewport", () => {
    expect(computeLayout(0, 0).scale).toBeGreaterThan(0);
  });
});

describe("fx", () => {
  it("a landed strike shakes the tower and starts hit-stop; a finishing blow bursts a crown", () => {
    const fx = applyImpacts(createFx(), [{ type: "towerStrike", tower: "right", destroyed: true }], false);
    expect(fx.shakes.right).toBe(SHAKE_MS);
    expect(fx.hitstopMs).toBe(HITSTOP_MS);
    expect(fx.bursts.map((b) => [b.kind, b.tower, b.side])).toEqual([["crown", "right", "enemy"]]);
  });

  it("a leak strike shakes the player's own tower without hit-stop", () => {
    const fx = applyImpacts(createFx(), [{ type: "playerStrike", tower: "left", destroyed: false }], false);
    expect(fx.playerShakes.left).toBe(SHAKE_MS);
    expect(fx.hitstopMs).toBe(0);
    expect(applyImpacts(createFx(), [{ type: "playerStrike", tower: "king", destroyed: true }], false).bursts[0]).toMatchObject({ kind: "leak", side: "player" });
  });

  it("reduced motion keeps the cues but drops hit-stop and shake and calms bursts", () => {
    const fx = applyImpacts(createFx(), [
      { type: "towerStrike", tower: "left", destroyed: true },
      { type: "playerStrike", tower: "left", destroyed: false },
      { type: "counter", uid: 3 },
      { type: "leak", uid: 4 },
    ], true);
    expect(fx.hitstopMs).toBe(0);
    expect(fx.shakes).toEqual({});
    expect(fx.playerShakes).toEqual({});
    expect(fx.bursts.map((b) => [b.kind, b.calm])).toEqual([["crown", true], ["counter", true], ["leak", true]]);
  });

  it("spawns name their edge case at once; other events wait for their troop", () => {
    const fx = ingest(createFx(), [
      { type: "unitSpawn", uid: 1, kind: "void", lane: "left", label: "empty input" },
      { type: "towerHit", tower: "left", check: "sample:0", hp: 66 },
      { type: "unitLeak", uid: 1, kind: "void" },
    ]);
    expect(fx.labels).toEqual([{ uid: 1, text: "empty input", ageMs: 0 }]);
    expect(fx.bursts).toEqual([]);
    expect(fx.hitstopMs).toBe(0);
  });

  it("ages and expires every effect", () => {
    let fx = applyImpacts(createFx(), [
      { type: "towerStrike", tower: "king", destroyed: true },
      { type: "playerStrike", tower: "right", destroyed: false },
    ], false);
    fx = ingest(fx, [{ type: "unitSpawn", uid: 2, kind: "twin", lane: "right", label: "duplicates" }]);
    fx = advanceFx(fx, 100);
    expect(fx.hitstopMs).toBe(0);
    expect(fx.shakes.king).toBe(SHAKE_MS - 100);
    expect(fx.playerShakes.right).toBe(SHAKE_MS - 100);
    fx = advanceFx(fx, Math.max(BURST_MS, LABEL_MS, SHAKE_MS));
    expect(fx.bursts).toEqual([]);
    expect(fx.labels).toEqual([]);
    expect(fx.shakes).toEqual({});
    expect(fx.playerShakes).toEqual({});
    expect(advanceFx(fx, -10).hitstopMs).toBe(0);
  });

  it("shake decays to nothing", () => {
    expect(shakeOffset(undefined, 5)).toEqual({ x: 0, y: 0 });
    expect(shakeOffset(0, 5)).toEqual({ x: 0, y: 0 });
    const strong = shakeOffset(SHAKE_MS, 17);
    const weak = shakeOffset(SHAKE_MS / 4, 17);
    expect(Math.abs(weak.x)).toBeLessThan(Math.abs(strong.x));
  });
});

describe("runner", () => {
  it("steps the sim at 30 Hz from frame time and reports interpolation alpha", () => {
    let r = createRunner(DEMO_CONFIG, demoSeed(), [], false);
    r = advanceRunner(r, TICK_MS * 1.5);
    expect(r.curr.tick).toBe(1);
    expect(alphaOf(r)).toBeCloseTo(0.5);
    expect(r.prev.tick).toBe(0);
  });

  it("a hit sends a troop; when its strike lands the sim freezes for hit-stop while effects age", () => {
    let r = createRunner(DEMO_CONFIG, demoSeed(), [{ tick: 0, input: { type: "sample", index: 0, passed: true } }], false);
    r = advanceRunner(r, TICK_MS * 3);
    expect(r.troops.troops).toHaveLength(1);
    expect(r.troops.shownHp.right).toBe(100);
    expect(r.fx.hitstopMs).toBe(0);
    // March the troop up the lane and through its strike, a frame at a time.
    let frames = 0;
    while (r.fx.hitstopMs === 0 && frames < 400) {
      r = advanceRunner(r, 16);
      frames += 1;
    }
    expect(r.fx.hitstopMs).toBe(HITSTOP_MS);
    expect(r.troops.shownHp.right).toBe(r.curr.towers.right.hp);
    const tick = r.curr.tick;
    const frozen = advanceRunner(r, 16);
    expect(frozen.curr.tick).toBe(tick);
    expect(frozen.fx.hitstopMs).toBe(HITSTOP_MS - 16);
    const resumed = advanceRunner(advanceRunner(frozen, 50), TICK_MS);
    expect(resumed.curr.tick).toBeGreaterThan(tick);
  });

  it("live inputs land on the next tick", () => {
    let r = createRunner(DEMO_CONFIG, demoSeed(), [], true);
    r = queueInput(r, { type: "complexity", correct: true });
    r = advanceRunner(r, TICK_MS);
    expect(r.curr.towers.left.hp).toBe(50);
    expect(r.pending).toEqual([]);
  });

  it("the demo script plays a full battle: every tower falls and one unguarded unit leaks", () => {
    const { state, events } = replay(DEMO_CONFIG, demoSeed(), demoScript());
    const kinds = events.map((e) => e.event.type);
    expect(kinds).toContain("repel");
    expect(kinds.filter((k) => k === "towerDestroyed")).toHaveLength(3);
    expect(state.leaks).toBe(1);
    expect(state.phase).toBe("ended");
  });
});
