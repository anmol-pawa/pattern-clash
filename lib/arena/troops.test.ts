import { describe, expect, it } from "vitest";
import { LANE_LENGTH } from "@/lib/battle/constants";
import type { BattleEvent, UnitState } from "@/lib/battle/types";
import {
  advanceTroops,
  BOUNCE_AT,
  createTroops,
  FIGHT_MS,
  ingestTroops,
  isStriking,
  KING_LEG_MS,
  LEAK_DAMAGE,
  MARCH_MS,
  POOF_MS,
  shownCrowns,
  STRIKE_MS,
  type Impact,
  type TroopState,
} from "./troops";

/** Advance in 16 ms frames for `ms`, collecting every impact. */
function run(state: TroopState, ms: number): { state: TroopState; impacts: Impact[] } {
  let s = state;
  const impacts: Impact[] = [];
  for (let t = 0; t < ms; t += 16) {
    const r = advanceTroops(s, 16);
    s = r.state;
    impacts.push(...r.impacts);
  }
  return { state: s, impacts };
}

const unit = (uid: number, progress: number, lane: UnitState["lane"] = "left"): UnitState => ({
  uid,
  threatId: `t${uid}`,
  kind: "twin",
  lane,
  counter: "c",
  progress,
});

describe("troops", () => {
  it("a tower hit marches a troop up its lane; the shown HP drops only when its strike lands", () => {
    let s = ingestTroops(createTroops(), [{ type: "towerHit", tower: "right", check: "sample:0", hp: 67 }], []);
    expect(s.troops).toMatchObject([{ kind: "archer", lane: "right", t: 1, target: "right", damage: 33 }]);
    expect(s.shownHp.right).toBe(100);
    expect(s.simHp.right).toBe(67);
    const half = run(s, MARCH_MS / 2);
    expect(half.state.troops[0].t).toBeGreaterThan(0.4);
    expect(half.state.troops[0].t).toBeLessThan(0.6);
    expect(half.impacts).toEqual([]);
    const landed = run(half.state, MARCH_MS / 2 + STRIKE_MS + 32);
    expect(landed.impacts).toEqual([{ type: "towerStrike", tower: "right", destroyed: false }]);
    expect(landed.state.shownHp.right).toBe(67);
    s = run(landed.state, POOF_MS + 32).state;
    expect(s.troops).toEqual([]);
  });

  it("names a troop for each kind of check", () => {
    const events: BattleEvent[] = [
      { type: "towerHit", tower: "left", check: "pattern", hp: 50 },
      { type: "towerHit", tower: "left", check: "complexity", hp: 0 },
      { type: "towerHit", tower: "king", check: "hidden:edge", hp: 75 },
    ];
    expect(ingestTroops(createTroops(), events, []).troops.map((t) => t.kind)).toEqual(["champion", "mage", "knight"]);
  });

  it("the finishing blow is carried by the newest troop and shows zero HP and a destroyed strike", () => {
    const s = ingestTroops(createTroops(), [
      { type: "towerHit", tower: "left", check: "pattern", hp: 50 },
      { type: "towerHit", tower: "left", check: "complexity", hp: 0 },
      { type: "towerDestroyed", tower: "left" },
    ], []);
    expect(s.troops.map((t) => t.destroys)).toEqual([false, true]);
    const { state, impacts } = run(s, MARCH_MS + STRIKE_MS + 64);
    expect(impacts).toEqual([
      { type: "towerStrike", tower: "left", destroyed: false },
      { type: "towerStrike", tower: "left", destroyed: true },
    ]);
    expect(state.shownHp.left).toBe(0);
    expect(shownCrowns(state.shownHp)).toBe(1);
  });

  it("a tower destroyed with no troop on the way shows as fallen at once", () => {
    expect(ingestTroops(createTroops(), [{ type: "towerDestroyed", tower: "right" }], []).shownHp.right).toBe(0);
  });

  it("king strikes take the extra leg to the keep before landing", () => {
    const s = ingestTroops(createTroops(), [{ type: "towerHit", tower: "king", check: "hidden:basic", hp: 75 }], []);
    const atEnd = run(s, MARCH_MS + 32).state;
    expect(atEnd.troops[0].mode).toBe("king");
    const { state, impacts } = run(atEnd, KING_LEG_MS + STRIKE_MS + 64);
    expect(impacts).toEqual([{ type: "towerStrike", tower: "king", destroyed: false }]);
    expect(state.shownHp.king).toBe(75);
    expect(shownCrowns({ left: 100, right: 100, king: 0 })).toBe(3);
    expect(shownCrowns({ left: 0, right: 0, king: 10 })).toBe(2);
  });

  it("a wrong card's troop is knocked back at the river and lands nothing", () => {
    const s = ingestTroops(createTroops(), [{ type: "deploy", cardId: "bfs", correct: false }], []);
    const mid = run(s, MARCH_MS * (1 - BOUNCE_AT) + 32).state;
    expect(mid.troops[0].mode).toBe("bounce");
    const { state, impacts } = run(mid, STRIKE_MS + POOF_MS + 64);
    expect(impacts).toEqual([]);
    expect(state.troops).toEqual([]);
    // A correct deploy sends nothing extra: its pattern hit has its own troop.
    expect(ingestTroops(createTroops(), [{ type: "deploy", cardId: "hashing", correct: true }], []).troops).toEqual([]);
  });

  it("a repelled card's champion walks the lane it was dropped on", () => {
    for (const lane of ["left", "right"] as const) {
      const s = ingestTroops(createTroops(), [{ type: "deploy", cardId: "bfs", correct: false, lane }], []);
      expect(s.troops[0].lane).toBe(lane);
    }
  });

  it("a pattern hit on the right tower marches up the right lane", () => {
    const s = ingestTroops(createTroops(), [{ type: "towerHit", tower: "right", check: "pattern", hp: 50 }], []);
    expect(s.troops.map((t) => [t.lane, t.target])).toEqual([["right", "right"]]);
  });

  it("a countered threat is met by a defender, they fight, and the threat poofs with a counter impact", () => {
    let s = ingestTroops(createTroops(), [{ type: "unitSpawn", uid: 4, kind: "twin", lane: "left", label: "duplicates" }], []);
    s = ingestTroops(s, [{ type: "unitCountered", uid: 4, counter: "c" }], [unit(4, LANE_LENGTH * 0.3)]);
    expect(s.ghosts).toMatchObject([{ uid: 4, lane: "left", mode: "walk", fate: "countered" }]);
    expect(s.ghosts[0].t).toBeCloseTo(0.3);
    expect(s.troops).toMatchObject([{ kind: "guard", lane: "left", foe: 4 }]);
    const met = run(s, 1400).state;
    expect(met.ghosts[0].mode).toBe("fight");
    expect(met.troops[0].mode).toBe("fight");
    const { state, impacts } = run(met, FIGHT_MS + POOF_MS + 64);
    expect(impacts).toEqual([{ type: "counter", uid: 4 }]);
    expect(state.ghosts).toEqual([]);
    expect(state.troops).toEqual([]);
  });

  it("a threat countered on the tick it spawns starts from the enemy end; unknown uids are ignored", () => {
    const s = ingestTroops(createTroops(), [
      { type: "unitSpawn", uid: 9, kind: "void", lane: "right", label: "empty input" },
      { type: "unitCountered", uid: 9, counter: "c" },
    ], []);
    expect(s.ghosts[0]).toMatchObject({ uid: 9, kind: "void", lane: "right", t: 0 });
    expect(ingestTroops(createTroops(), [{ type: "unitCountered", uid: 77, counter: "c" }], [])).toEqual(createTroops());
    expect(ingestTroops(createTroops(), [{ type: "unitLeak", uid: 77, kind: "void" }], [])).toEqual(createTroops());
  });

  it("a leaking threat strikes the player's tower in its lane, then the king once that tower falls", () => {
    let s = createTroops();
    const impacts: Impact[] = [];
    for (let uid = 1; uid <= 4; uid++) {
      s = ingestTroops(s, [{ type: "unitLeak", uid, kind: "twin" }], [unit(uid, LANE_LENGTH, "right")]);
      // The penalty is not shown until the strike lands.
      expect(isStriking(s)).toBe(true);
      expect(s.leaksLanded).toBe(uid - 1);
      const r = run(s, STRIKE_MS + POOF_MS + 64);
      s = r.state;
      impacts.push(...r.impacts);
    }
    expect(s.playerHp.right).toBe(0);
    expect(s.playerHp.king).toBe(100 - LEAK_DAMAGE);
    const strikes = impacts.flatMap((i) => (i.type === "playerStrike" ? [[i.tower, i.destroyed]] : []));
    expect(strikes).toEqual([
      ["right", false],
      ["right", false],
      ["right", true],
      ["king", false],
    ]);
    expect(impacts.filter((i) => i.type === "leak")).toHaveLength(4);
    expect(s.leaksLanded).toBe(4);
    expect(isStriking(s)).toBe(false);
    expect(s.units).toEqual({});
  });

  it("a defender whose foe is gone just vanishes", () => {
    const s: TroopState = {
      ...createTroops(),
      troops: [{ id: 1, kind: "guard", lane: "left", t: 1, u: 0, mode: "walk", modeMs: 0, target: null, damage: 0, destroys: false, foe: 5 }],
    };
    expect(advanceTroops(s, 16).state.troops[0].mode).toBe("poof");
  });
});
