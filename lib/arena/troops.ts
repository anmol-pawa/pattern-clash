/**
 * Troops (R1.2): the arena's lane-battle layer, as pure data driven by sim events. The sim decides every outcome the
 * moment the player answers; this module only stages it so it reads like a real fight:
 *  - every tower hit sends a friendly troop marching up its lane, and the tower's shown HP drops when the strike lands;
 *  - a repelled card's troop is knocked back at the river;
 *  - a countered threat is met and beaten by a defender that runs out from the player's tower;
 *  - a leaking threat walks up and strikes the player's own tower.
 * Positions are lane fractions: t = 0 at the opponent's towers, t = 1 at the player's.
 */
import { LANE_LENGTH, TICK_HZ, UNIT_KINDS } from "@/lib/battle/constants";
import type { BattleEvent, Lane, TowerId, UnitKind, UnitState } from "@/lib/battle/types";

export const MARCH_MS = 2600;
export const KING_LEG_MS = 900;
export const STRIKE_MS = 420;
export const FIGHT_MS = 650;
export const POOF_MS = 380;
export const BOUNCE_AT = 0.55;
export const DEFENDER_MS = 1500;
/** Damage a leaking threat deals to the player's tower in its lane (three leaks fell it). */
export const LEAK_DAMAGE = 34;
const MEET_GAP = 0.06;

export type TroopKind = "champion" | "knight" | "archer" | "mage" | "guard";
export type TroopMode = "walk" | "king" | "strike" | "fight" | "bounce" | "poof";

export interface Troop {
  id: number;
  kind: TroopKind;
  lane: Lane;
  t: number;
  /** 0..1 along the extra leg from the lane's end to the king. */
  u: number;
  mode: TroopMode;
  modeMs: number;
  /** Assault troops: the tower they strike and how much HP the strike takes off. */
  target: TowerId | null;
  damage: number;
  destroys: boolean;
  /** Defenders: the ghost they are running to meet. */
  foe: number | null;
}

export type GhostMode = "walk" | "fight" | "strike" | "poof";

/** A threat the sim has already removed, kept on the field until its fight or strike finishes. */
export interface Ghost {
  uid: number;
  kind: UnitKind;
  lane: Lane;
  t: number;
  mode: GhostMode;
  modeMs: number;
  fate: "countered" | "leak";
  /** Lane fraction per ms. */
  speed: number;
}

export type Impact =
  | { type: "towerStrike"; tower: TowerId; destroyed: boolean }
  | { type: "playerStrike"; tower: TowerId; destroyed: boolean }
  | { type: "counter"; uid: number }
  | { type: "leak"; uid: number };

type Hp = Readonly<Record<TowerId, number>>;

export interface TroopState {
  troops: readonly Troop[];
  ghosts: readonly Ghost[];
  /** Lane and kind of every unit seen spawning, so later events can place it. */
  units: Readonly<Record<number, { kind: UnitKind; lane: Lane }>>;
  /** Opponent HP the player sees: it lags the sim until each strike lands. */
  shownHp: Hp;
  /** Opponent HP after the last hit the sim reported. */
  simHp: Hp;
  /** The player's own towers, worn down by leaks. */
  playerHp: Hp;
  /** Leak strikes that have landed: the crown penalty the player has seen. */
  leaksLanded: number;
  nextId: number;
}

const FULL: Hp = { left: 100, right: 100, king: 100 };

export function createTroops(): TroopState {
  return { troops: [], ghosts: [], units: {}, shownHp: FULL, simHp: FULL, playerHp: FULL, leaksLanded: 0, nextId: 1 };
}

function kindForCheck(check: string): TroopKind {
  if (check === "pattern") return "champion";
  if (check === "complexity") return "mage";
  if (check.startsWith("sample")) return "archer";
  return "knight";
}

function unitSpeed(kind: UnitKind): number {
  return (UNIT_KINDS[kind].speed * TICK_HZ) / LANE_LENGTH / 1000;
}

type NewTroop = Pick<Troop, "kind" | "lane" | "t" | "mode"> & Partial<Pick<Troop, "target" | "damage" | "foe">>;

function addTroop(s: TroopState, troop: NewTroop): TroopState {
  const t: Troop = { u: 0, modeMs: 0, destroys: false, damage: 0, target: null, foe: null, ...troop, id: s.nextId };
  return { ...s, troops: [...s.troops, t], nextId: s.nextId + 1 };
}

const alternateLane = (s: TroopState): Lane => (s.nextId % 2 === 0 ? "left" : "right");

function towerHit(s: TroopState, tower: TowerId, check: string, hp: number): TroopState {
  const damage = Math.max(0, s.simHp[tower] - hp);
  // A king strike marches up whichever lane comes next, then veers to the keep.
  const lane: Lane = tower === "king" ? alternateLane(s) : tower;
  const next = addTroop(s, { kind: kindForCheck(check), lane, t: 1, mode: "walk", target: tower, damage });
  return { ...next, simHp: { ...s.simHp, [tower]: hp } };
}

function towerDestroyed(s: TroopState, tower: TowerId): TroopState {
  // The newest troop marching on this tower carries the finishing blow.
  let idx = -1;
  s.troops.forEach((t, i) => {
    if (t.target === tower && t.mode !== "poof") idx = i;
  });
  if (idx < 0) return { ...s, shownHp: { ...s.shownHp, [tower]: 0 } };
  return { ...s, troops: s.troops.map((t, i) => (i === idx ? { ...t, destroys: true } : t)) };
}

function ghostBase(s: TroopState, uid: number, before: readonly UnitState[]): Omit<Ghost, "mode" | "modeMs" | "fate"> | null {
  const live = before.find((u) => u.uid === uid);
  const seen = s.units[uid];
  const kind = live?.kind ?? seen?.kind;
  const lane = live?.lane ?? seen?.lane;
  if (!kind || !lane) return null;
  return { uid, kind, lane, t: Math.min(1, (live?.progress ?? 0) / LANE_LENGTH), speed: unitSpeed(kind) };
}

/** A unit leaves `units` once it becomes a ghost, so the map never outgrows the live field. */
function forget(s: TroopState, uid: number): TroopState["units"] {
  const units = { ...s.units };
  delete units[uid];
  return units;
}

function countered(s: TroopState, uid: number, before: readonly UnitState[]): TroopState {
  const g = ghostBase(s, uid, before);
  if (!g) return s;
  const ghost: Ghost = { ...g, mode: "walk", modeMs: 0, fate: "countered" };
  return addTroop({ ...s, units: forget(s, uid), ghosts: [...s.ghosts, ghost] }, { kind: "guard", lane: g.lane, t: 1, mode: "walk", foe: uid });
}

function leaked(s: TroopState, uid: number, before: readonly UnitState[]): TroopState {
  const g = ghostBase(s, uid, before);
  if (!g) return s;
  const ghost: Ghost = { ...g, t: 1, mode: "strike", modeMs: 0, fate: "leak" };
  return { ...s, units: forget(s, uid), ghosts: [...s.ghosts, ghost] };
}

/**
 * Turn one sim step's events into troops and ghosts. `before` is the unit list from before that step, so units the
 * step removed (countered or leaked) can still be placed where they stood.
 */
export function ingestTroops(state: TroopState, events: readonly BattleEvent[], before: readonly UnitState[]): TroopState {
  let s = state;
  for (const e of events) {
    if (e.type === "unitSpawn") s = { ...s, units: { ...s.units, [e.uid]: { kind: e.kind, lane: e.lane } } };
    else if (e.type === "deploy" && !e.correct) s = addTroop(s, { kind: "champion", lane: e.lane ?? alternateLane(s), t: 1, mode: "walk" });
    else if (e.type === "towerHit") s = towerHit(s, e.tower, e.check, e.hp);
    else if (e.type === "towerDestroyed") s = towerDestroyed(s, e.tower);
    else if (e.type === "unitCountered") s = countered(s, e.uid, before);
    else if (e.type === "unitLeak") s = leaked(s, e.uid, before);
  }
  return s;
}

function strikePlayer(hp: Hp, lane: Lane): { hp: Hp; tower: TowerId; destroyed: boolean } {
  const tower: TowerId = hp[lane] > 0 ? lane : "king";
  const left = Math.max(0, hp[tower] - LEAK_DAMAGE);
  return { hp: { ...hp, [tower]: left }, tower, destroyed: left === 0 && hp[tower] > 0 };
}

function landStrike(s: TroopState, t: Troop, impacts: Impact[]): TroopState {
  if (t.target === null) return s;
  const dropped = Math.max(0, s.shownHp[t.target] - t.damage);
  // Never show less than the sim holds (strikes can land out of order); the finishing blow always shows zero.
  const shown = t.destroys ? 0 : Math.max(dropped, s.simHp[t.target]);
  impacts.push({ type: "towerStrike", tower: t.target, destroyed: t.destroys });
  return { ...s, shownHp: { ...s.shownHp, [t.target]: shown } };
}

type TroopStep = { troop: Troop | null; state: TroopState };

function walkDefender(t: Troop, dt: number, s: TroopState): TroopStep {
  const foe = s.ghosts.find((g) => g.uid === t.foe);
  if (!foe || foe.mode === "poof") return { troop: { ...t, mode: "poof", modeMs: 0 }, state: s };
  const t2 = Math.max(0, t.t - dt / DEFENDER_MS);
  if (t2 - foe.t > MEET_GAP) return { troop: { ...t, t: t2, modeMs: t.modeMs + dt }, state: s };
  const ghosts = s.ghosts.map((g) => (g.uid === foe.uid ? { ...g, mode: "fight" as const, modeMs: 0 } : g));
  return { troop: { ...t, t: Math.min(1, foe.t + MEET_GAP), mode: "fight", modeMs: 0 }, state: { ...s, ghosts } };
}

function walkAssault(t: Troop, dt: number, s: TroopState): TroopStep {
  const t2 = t.t - dt / MARCH_MS;
  // A repelled card (no target) is turned back at the river.
  if (t.target === null && t2 <= BOUNCE_AT) return { troop: { ...t, t: BOUNCE_AT, mode: "bounce", modeMs: 0 }, state: s };
  if (t2 > 0) return { troop: { ...t, t: t2, modeMs: t.modeMs + dt }, state: s };
  return { troop: { ...t, t: 0, mode: t.target === "king" ? "king" : "strike", modeMs: 0 }, state: s };
}

function advanceTroop(t: Troop, dt: number, s: TroopState, impacts: Impact[]): TroopStep {
  const modeMs = t.modeMs + dt;
  switch (t.mode) {
    case "walk":
      return t.foe !== null ? walkDefender(t, dt, s) : walkAssault(t, dt, s);
    case "king": {
      const u = Math.min(1, t.u + dt / KING_LEG_MS);
      return { troop: u >= 1 ? { ...t, u: 1, mode: "strike", modeMs: 0 } : { ...t, u, modeMs }, state: s };
    }
    case "strike":
      if (modeMs < STRIKE_MS) return { troop: { ...t, modeMs }, state: s };
      return { troop: { ...t, mode: "poof", modeMs: 0 }, state: landStrike(s, t, impacts) };
    case "bounce":
      if (modeMs < STRIKE_MS) return { troop: { ...t, t: BOUNCE_AT + 0.2 * (modeMs / STRIKE_MS), modeMs }, state: s };
      return { troop: { ...t, mode: "poof", modeMs: 0 }, state: s };
    case "fight":
      return { troop: modeMs < FIGHT_MS ? { ...t, modeMs } : { ...t, mode: "poof", modeMs: 0 }, state: s };
    case "poof":
      return { troop: modeMs < POOF_MS ? { ...t, modeMs } : null, state: s };
  }
}

type GhostStep = { ghost: Ghost | null; state: TroopState };

function advanceGhost(g: Ghost, dt: number, s: TroopState, impacts: Impact[]): GhostStep {
  const modeMs = g.modeMs + dt;
  switch (g.mode) {
    case "walk":
      return { ghost: { ...g, t: Math.min(1, g.t + g.speed * dt), modeMs }, state: s };
    case "fight":
      if (modeMs < FIGHT_MS) return { ghost: { ...g, modeMs }, state: s };
      impacts.push({ type: "counter", uid: g.uid });
      return { ghost: { ...g, mode: "poof", modeMs: 0 }, state: s };
    case "strike": {
      if (modeMs < STRIKE_MS) return { ghost: { ...g, modeMs }, state: s };
      const hit = strikePlayer(s.playerHp, g.lane);
      impacts.push({ type: "leak", uid: g.uid }, { type: "playerStrike", tower: hit.tower, destroyed: hit.destroyed });
      return { ghost: { ...g, mode: "poof", modeMs: 0 }, state: { ...s, playerHp: hit.hp, leaksLanded: s.leaksLanded + 1 } };
    }
    case "poof":
      return { ghost: modeMs < POOF_MS ? { ...g, modeMs } : null, state: s };
  }
}

/** Crowns as the player has seen them land: the king is all three, otherwise one per fallen side tower. */
export function shownCrowns(hp: Readonly<Record<TowerId, number>>): number {
  if (hp.king <= 0) return 3;
  return (hp.left <= 0 ? 1 : 0) + (hp.right <= 0 ? 1 : 0);
}

/** True while any strike is still on its way: a marching troop or a leaking threat mid-strike. */
export function isStriking(s: TroopState): boolean {
  return s.troops.some((t) => t.target !== null && t.mode !== "poof") || s.ghosts.some((g) => g.fate === "leak" && g.mode !== "poof");
}

/** Move every troop and ghost by real frame time; returns the strikes and fights that landed this frame. */
export function advanceTroops(state: TroopState, dtMs: number): { state: TroopState; impacts: Impact[] } {
  const dt = Math.max(0, dtMs);
  const impacts: Impact[] = [];
  let s = state;
  const ghosts: Ghost[] = [];
  for (const g of state.ghosts) {
    const r = advanceGhost(g, dt, s, impacts);
    s = r.state;
    if (r.ghost) ghosts.push(r.ghost);
  }
  s = { ...s, ghosts };
  const troops: Troop[] = [];
  for (const t of state.troops) {
    const r = advanceTroop(t, dt, s, impacts);
    s = r.state;
    if (r.troop) troops.push(r.troop);
  }
  return { state: { ...s, troops }, impacts };
}
