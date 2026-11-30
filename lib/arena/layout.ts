/**
 * Portrait arena geometry (GDD §8). Pure: maps sim coordinates (lane + progress) to screen points for any viewport.
 * Everything is authored in a 390×600 design space and scaled uniformly, centred, so it reads at 375 px wide.
 */
import { LANE_LENGTH } from "@/lib/battle/constants";
import type { Lane, TowerId } from "@/lib/battle/types";

export interface Point {
  x: number;
  y: number;
}

export interface TowerSpot extends Point {
  radius: number;
}

export interface ArenaLayout {
  width: number;
  height: number;
  scale: number;
  /** The scaled design rectangle inside the viewport. */
  frame: { x: number; y: number; w: number; h: number };
  laneX: Record<Lane, number>;
  /** Lane progress 0 sits just below the enemy towers; LANE_LENGTH is the player's edge. */
  enemyY: number;
  playerY: number;
  riverY: number;
  /** Half the river's height; the bridges span it at each lane. */
  riverHalf: number;
  /** The opponent's towers (top). The sim's tower ids name these. */
  towers: Record<TowerId, TowerSpot>;
  /** The player's own towers (bottom), mirrored; leaking threats strike these. */
  playerTowers: Record<TowerId, TowerSpot>;
  /** Vertical centre of the focus bar, under the player's king. */
  focusY: number;
}

export const DESIGN_WIDTH = 390;
/** Kept short enough that the arena still reads at about half scale in the top ~45% of a phone screen. */
export const DESIGN_HEIGHT = 600;

const DESIGN = {
  laneX: { left: 84, right: 306 },
  enemyY: 162,
  playerY: 438,
  riverY: 300,
  riverHalf: 15,
  towers: {
    left: { x: 84, y: 116, radius: 26 },
    right: { x: 306, y: 116, radius: 26 },
    king: { x: 195, y: 50, radius: 32 },
  },
  playerTowers: {
    left: { x: 84, y: 484, radius: 26 },
    right: { x: 306, y: 484, radius: 26 },
    king: { x: 195, y: 546, radius: 32 },
  },
  focusY: 588,
} as const;

export function computeLayout(width: number, height: number): ArenaLayout {
  const w0 = Math.max(1, width);
  const h0 = Math.max(1, height);
  const scale = Math.min(w0 / DESIGN_WIDTH, h0 / DESIGN_HEIGHT);
  const fw = DESIGN_WIDTH * scale;
  const fh = DESIGN_HEIGHT * scale;
  const frame = { x: (w0 - fw) / 2, y: (h0 - fh) / 2, w: fw, h: fh };
  const sx = (x: number) => frame.x + x * scale;
  const sy = (y: number) => frame.y + y * scale;
  const tower = (t: { x: number; y: number; radius: number }): TowerSpot => ({ x: sx(t.x), y: sy(t.y), radius: t.radius * scale });
  return {
    width: w0,
    height: h0,
    scale,
    frame,
    laneX: { left: sx(DESIGN.laneX.left), right: sx(DESIGN.laneX.right) },
    enemyY: sy(DESIGN.enemyY),
    playerY: sy(DESIGN.playerY),
    riverY: sy(DESIGN.riverY),
    riverHalf: DESIGN.riverHalf * scale,
    towers: { left: tower(DESIGN.towers.left), right: tower(DESIGN.towers.right), king: tower(DESIGN.towers.king) },
    playerTowers: { left: tower(DESIGN.playerTowers.left), right: tower(DESIGN.playerTowers.right), king: tower(DESIGN.playerTowers.king) },
    focusY: sy(DESIGN.focusY),
  };
}

export function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Where a unit at `progress` along `lane` is drawn. */
export function unitPoint(layout: ArenaLayout, lane: Lane, progress: number): Point {
  const t = clamp01(progress / LANE_LENGTH);
  return { x: layout.laneX[lane], y: lerp(layout.enemyY, layout.playerY, t) };
}

/**
 * Which lane a card dropped at screen x lands in (R1.6c). The field is mirror-symmetric about the host's vertical
 * centre line, so the left half is the left lane and the rest is the right lane.
 */
export function laneAtX(x: number, hostLeft: number, hostWidth: number): Lane {
  return x < hostLeft + hostWidth / 2 ? "left" : "right";
}
