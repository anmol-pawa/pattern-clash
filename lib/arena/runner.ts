/**
 * Drives the pure sim from real frame times (ARCH §4): fixed 30 Hz steps, interpolation alpha for the renderer,
 * the troop layer that stages each outcome as a lane fight, and hit-stop, which freezes the sim (not the effects)
 * for a beat when a strike lands.
 */
import { stepsForFrame } from "@/lib/battle/clock";
import { TICK_MS } from "@/lib/battle/constants";
import { createBattle, step } from "@/lib/battle/sim";
import type { BattleConfig, BattleInput, BattleState, TimedInput } from "@/lib/battle/types";
import { advanceFx, applyImpacts, createFx, ingest, type FxState } from "./fx";
import { advanceTroops, createTroops, ingestTroops, type TroopState } from "./troops";

export interface RunnerState {
  prev: BattleState;
  curr: BattleState;
  fx: FxState;
  troops: TroopState;
  accMs: number;
  timeMs: number;
  pending: readonly TimedInput[];
  reducedMotion: boolean;
}

export function createRunner(config: BattleConfig, seed: number, script: readonly TimedInput[], reducedMotion: boolean): RunnerState {
  const start = createBattle(config, seed);
  return { prev: start, curr: start, fx: createFx(), troops: createTroops(), accMs: 0, timeMs: 0, pending: script, reducedMotion };
}

/** Queue a live input for the next sim tick. */
export function queueInput(runner: RunnerState, input: BattleInput): RunnerState {
  return { ...runner, pending: [...runner.pending, { tick: runner.curr.tick, input }] };
}

export function advanceRunner(runner: RunnerState, frameMs: number): RunnerState {
  const timeMs = runner.timeMs + Math.max(0, frameMs);
  const moved = advanceTroops(runner.troops, frameMs);
  let troops = moved.state;
  let fx = applyImpacts(advanceFx(runner.fx, frameMs), moved.impacts, runner.reducedMotion);
  // Hit-stop: a strike just landed, so the sim holds still for a beat while the effects play on.
  // accMs is kept so interpolation holds the frozen pose instead of snapping back a tick.
  if (fx.hitstopMs > 0) return { ...runner, fx, troops, timeMs };
  const { steps, accMs } = stepsForFrame(runner.accMs, frameMs);
  let { prev, curr, pending } = runner;
  for (let i = 0; i < steps && curr.phase !== "ended"; i++) {
    const tick = curr.tick;
    const inputs = pending.filter((p) => p.tick <= tick).map((p) => p.input);
    pending = pending.filter((p) => p.tick > tick);
    prev = curr;
    curr = step(curr, inputs);
    fx = ingest(fx, curr.events);
    troops = ingestTroops(troops, curr.events, prev.units);
  }
  return { ...runner, prev, curr, fx, troops, pending, accMs, timeMs };
}

/** How far between prev and curr the renderer should draw, 0..1. */
export function alphaOf(runner: RunnerState): number {
  return Math.min(1, Math.max(0, runner.accMs / TICK_MS));
}
