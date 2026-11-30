/**
 * Decides when the arena should re-bake its textures after the host changes size or pixel density.
 *
 * Baking terrain, towers and fighters costs several frames, so a drag-resize (or a phone rotating) must not re-bake on
 * every frame it sees a new size. The gate waits until the size has stayed the same for `settleMs`, then reports it
 * once. The first size it ever sees is reported straight away, so the arena never waits to draw for the first time.
 */
export interface Size {
  readonly width: number;
  readonly height: number;
  readonly density: number;
}

export interface ResizeGate {
  /** The size the arena is currently baked at, or null before the first bake. */
  readonly baked: Size | null;
  /** A size that differs from `baked` and has not yet settled. */
  readonly pending: Size | null;
  /** When `pending` was last seen to change. */
  readonly pendingSinceMs: number;
}

export const RESIZE_SETTLE_MS = 100;

export const initialResizeGate: ResizeGate = { baked: null, pending: null, pendingSinceMs: 0 };

const sameSize = (a: Size | null, b: Size | null): boolean =>
  a !== null && b !== null && a.width === b.width && a.height === b.height && a.density === b.density;

export interface GateStep {
  readonly gate: ResizeGate;
  /** Set when the arena should re-bake at this size now. */
  readonly bake: Size | null;
}

/** Feed the size seen this frame. A zero-area size (hidden or collapsed host) is ignored. */
export function stepResizeGate(gate: ResizeGate, seen: Size, nowMs: number, settleMs = RESIZE_SETTLE_MS): GateStep {
  if (seen.width < 1 || seen.height < 1) return { gate, bake: null };
  if (gate.baked === null) return { gate: { baked: seen, pending: null, pendingSinceMs: nowMs }, bake: seen };
  if (sameSize(seen, gate.baked)) {
    return gate.pending === null ? { gate, bake: null } : { gate: { ...gate, pending: null }, bake: null };
  }
  if (!sameSize(seen, gate.pending)) return { gate: { ...gate, pending: seen, pendingSinceMs: nowMs }, bake: null };
  if (nowMs - gate.pendingSinceMs < settleMs) return { gate, bake: null };
  return { gate: { baked: seen, pending: null, pendingSinceMs: nowMs }, bake: seen };
}
