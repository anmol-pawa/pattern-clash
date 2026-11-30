/**
 * Juice that communicates state (GDD §8), as pure data: the renderer only draws what this module says is alive.
 * Impacts come from the troop layer (lib/arena/troops.ts) when a strike or fight lands, so shake, hit-stop and bursts
 * line up with what the player sees. Reduced-motion mode keeps every cue but drops hit-stop and shake and marks
 * bursts as calm (no flash, no particles).
 */
import type { BattleEvent, TowerId } from "@/lib/battle/types";
import type { Impact } from "./troops";

export const HITSTOP_MS = 60;
export const SHAKE_MS = 320;
export const SHAKE_PX = 6;
export const BURST_MS = 760;
export const LABEL_MS = 1600;

export type BurstKind = "crown" | "counter" | "leak";
export type Side = "enemy" | "player";

export interface Burst {
  id: number;
  kind: BurstKind;
  /** A tower on `side`, or a unit uid whose last drawn position the renderer remembers. */
  tower?: TowerId;
  side?: Side;
  uid?: number;
  calm: boolean;
  ageMs: number;
}

export interface UnitLabel {
  uid: number;
  text: string;
  ageMs: number;
}

export interface FxState {
  hitstopMs: number;
  shakes: Partial<Record<TowerId, number>>;
  playerShakes: Partial<Record<TowerId, number>>;
  bursts: readonly Burst[];
  labels: readonly UnitLabel[];
  nextId: number;
}

export function createFx(): FxState {
  return { hitstopMs: 0, shakes: {}, playerShakes: {}, bursts: [], labels: [], nextId: 1 };
}

function addBurst(fx: FxState, burst: Omit<Burst, "id" | "ageMs">): FxState {
  return { ...fx, bursts: [...fx.bursts, { ...burst, id: fx.nextId, ageMs: 0 }], nextId: fx.nextId + 1 };
}

/** Sim events that need an effect right away: only spawn labels; everything else waits for its troop to land. */
export function ingest(fx: FxState, events: readonly BattleEvent[]): FxState {
  let next = fx;
  for (const e of events) {
    if (e.type === "unitSpawn") next = { ...next, labels: [...next.labels, { uid: e.uid, text: e.label, ageMs: 0 }] };
  }
  return next;
}

function applyImpact(fx: FxState, impact: Impact, reducedMotion: boolean): FxState {
  switch (impact.type) {
    case "towerStrike": {
      const shaken = reducedMotion ? fx : { ...fx, hitstopMs: Math.max(fx.hitstopMs, HITSTOP_MS), shakes: { ...fx.shakes, [impact.tower]: SHAKE_MS } };
      return impact.destroyed ? addBurst(shaken, { kind: "crown", tower: impact.tower, side: "enemy", calm: reducedMotion }) : shaken;
    }
    case "playerStrike": {
      const shaken = reducedMotion ? fx : { ...fx, playerShakes: { ...fx.playerShakes, [impact.tower]: SHAKE_MS } };
      return impact.destroyed ? addBurst(shaken, { kind: "leak", tower: impact.tower, side: "player", calm: reducedMotion }) : shaken;
    }
    case "counter":
      return addBurst(fx, { kind: "counter", uid: impact.uid, calm: reducedMotion });
    case "leak":
      return addBurst(fx, { kind: "leak", uid: impact.uid, calm: reducedMotion });
  }
}

export function applyImpacts(fx: FxState, impacts: readonly Impact[], reducedMotion: boolean): FxState {
  return impacts.reduce((acc, i) => applyImpact(acc, i, reducedMotion), fx);
}

function decay(shakes: Partial<Record<TowerId, number>>, dt: number): Partial<Record<TowerId, number>> {
  const out: Partial<Record<TowerId, number>> = {};
  for (const [id, left] of Object.entries(shakes) as [TowerId, number][]) {
    if (left - dt > 0) out[id] = left - dt;
  }
  return out;
}

/** Age every effect by real frame time and drop the finished ones. */
export function advanceFx(fx: FxState, dtMs: number): FxState {
  const dt = Math.max(0, dtMs);
  return {
    ...fx,
    hitstopMs: Math.max(0, fx.hitstopMs - dt),
    shakes: decay(fx.shakes, dt),
    playerShakes: decay(fx.playerShakes, dt),
    bursts: fx.bursts.map((b) => ({ ...b, ageMs: b.ageMs + dt })).filter((b) => b.ageMs < BURST_MS),
    labels: fx.labels.map((l) => ({ ...l, ageMs: l.ageMs + dt })).filter((l) => l.ageMs < LABEL_MS),
  };
}

/** Decaying shake offset for a tower; zero when it is not shaking. */
export function shakeOffset(remainingMs: number | undefined, timeMs: number): { x: number; y: number } {
  if (!remainingMs || remainingMs <= 0) return { x: 0, y: 0 };
  const amp = SHAKE_PX * Math.min(1, remainingMs / SHAKE_MS);
  return { x: Math.sin(timeMs * 0.09) * amp, y: Math.cos(timeMs * 0.11) * amp };
}
