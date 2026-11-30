/**
 * Stateless Pixi drawing helpers for the arena (GDD §8). Every shape is original and drawn in code: a tiled meadow,
 * stone paths, a river with plank bridges, castle towers for both teams and a cast of small threat characters.
 */
import type { Graphics } from "pixi.js";
import type { ArenaLayout, Point, TowerSpot } from "@/lib/arena/layout";
import type { TowerId, UnitKind } from "@/lib/battle/types";

export const COLORS = {
  bg: 0x0b1020,
  grassA: 0x67b94f,
  grassB: 0x5cac46,
  hedge: 0x2f6a2a,
  path: 0xd4bf8e,
  pathEdge: 0xa98f5f,
  water: 0x2d8bd6,
  waterLight: 0x7cc8f5,
  bank: 0x7a5a32,
  plank: 0xa8743f,
  plankDark: 0x76502a,
  stone: 0xb8bdc9,
  stoneDark: 0x7d8393,
  stoneDeep: 0x4c5160,
  skin: 0xf2c48d,
  enemy: 0xe5484d,
  enemyDark: 0x9e2a2f,
  player: 0x3d8bfd,
  playerDark: 0x22569e,
  gold: 0xffd84d,
  ink: 0xf4f6ff,
  shadow: 0x000000,
  cyan: 0x3ef0ff,
  magenta: 0xff4fd8,
  lime: 0xb6ff3e,
  focus: 0xd25cff,
  focusDark: 0x3a1450,
  dim: 0x4a5378,
} as const;

export type Team = "enemy" | "player";

export const TEAM = {
  enemy: { main: COLORS.enemy, dark: COLORS.enemyDark },
  player: { main: COLORS.player, dark: COLORS.playerDark },
} as const;

/** Meadow, paths, river, bridges and edge decor. Drawn once per resize. */
export function drawStatic(g: Graphics, l: ArenaLayout): void {
  g.clear();
  const { x, y, w, h } = l.frame;
  const s = l.scale;
  const tile = 26 * s;
  g.rect(x, y, w, h).fill({ color: COLORS.grassA });
  for (let row = 0; row * tile < h; row++) {
    for (let col = 0; col * tile < w; col++) {
      if ((row + col) % 2 === 0) continue;
      g.rect(x + col * tile, y + row * tile, Math.min(tile, w - col * tile), Math.min(tile, h - row * tile)).fill({ color: COLORS.grassB });
    }
  }
  // Hedges down both sides frame the field.
  g.rect(x, y, 10 * s, h).fill({ color: COLORS.hedge });
  g.rect(x + w - 10 * s, y, 10 * s, h).fill({ color: COLORS.hedge });
  drawPaths(g, l);
  drawRiver(g, l);
  for (const lx of [l.laneX.left, l.laneX.right]) drawBridge(g, lx, l.riverY, l.riverHalf, s);
  drawDecor(g, l);
}

function drawPaths(g: Graphics, l: ArenaLayout): void {
  const s = l.scale;
  const half = 15 * s;
  const top = l.towers.left.y;
  const bottom = l.playerTowers.left.y;
  for (const lx of [l.laneX.left, l.laneX.right]) {
    g.roundRect(lx - half - 2 * s, top, half * 2 + 4 * s, bottom - top, 6 * s).fill({ color: COLORS.pathEdge });
    g.roundRect(lx - half, top, half * 2, bottom - top, 5 * s).fill({ color: COLORS.path });
    // Flagstone seams.
    let odd = false;
    for (let py = top + 10 * s; py < bottom - 6 * s; py += 22 * s) {
      const seam = lx + (odd ? -4 : 5) * s;
      g.moveTo(lx - half, py).lineTo(lx + half, py);
      g.moveTo(seam, py).lineTo(seam, py + 11 * s);
      odd = !odd;
    }
    g.stroke({ width: 1, color: COLORS.pathEdge, alpha: 0.55 });
  }
  // Plazas around both kings.
  for (const k of [l.towers.king, l.playerTowers.king]) {
    g.roundRect(k.x - 44 * s, k.y - 34 * s, 88 * s, 68 * s, 10 * s).fill({ color: COLORS.pathEdge });
    g.roundRect(k.x - 42 * s, k.y - 32 * s, 84 * s, 64 * s, 9 * s).fill({ color: COLORS.path });
  }
}

function drawRiver(g: Graphics, l: ArenaLayout): void {
  const { x, w } = l.frame;
  const s = l.scale;
  g.rect(x, l.riverY - l.riverHalf - 3 * s, w, l.riverHalf * 2 + 6 * s).fill({ color: COLORS.bank });
  g.rect(x, l.riverY - l.riverHalf, w, l.riverHalf * 2).fill({ color: COLORS.water });
}

function drawBridge(g: Graphics, cx: number, cy: number, half: number, s: number): void {
  const bw = 46 * s;
  const top = cy - half - 8 * s;
  const bh = half * 2 + 16 * s;
  g.rect(cx - bw / 2 + 2 * s, top + 3 * s, bw, bh).fill({ color: COLORS.shadow, alpha: 0.25 });
  g.rect(cx - bw / 2, top, bw, bh).fill({ color: COLORS.plank });
  for (let py = top + 6 * s; py < top + bh; py += 6 * s) g.moveTo(cx - bw / 2, py).lineTo(cx + bw / 2, py);
  g.stroke({ width: 1.2 * s, color: COLORS.plankDark, alpha: 0.8 });
  g.rect(cx - bw / 2 - 3 * s, top - 2 * s, 5 * s, bh + 4 * s).fill({ color: COLORS.plankDark });
  g.rect(cx + bw / 2 - 2 * s, top - 2 * s, 5 * s, bh + 4 * s).fill({ color: COLORS.plankDark });
}

function drawTree(g: Graphics, x: number, y: number, r: number): void {
  g.ellipse(x + r * 0.2, y + r * 0.9, r * 0.9, r * 0.35).fill({ color: COLORS.shadow, alpha: 0.22 });
  g.rect(x - r * 0.15, y + r * 0.2, r * 0.3, r * 0.7).fill({ color: COLORS.plankDark });
  g.circle(x, y, r).fill({ color: 0x2f7d32 });
  g.circle(x - r * 0.35, y - r * 0.3, r * 0.55).fill({ color: 0x43a047 });
  g.circle(x + r * 0.3, y - r * 0.15, r * 0.45).fill({ color: 0x3b9440 });
}

function drawRock(g: Graphics, x: number, y: number, r: number): void {
  g.ellipse(x, y + r * 0.5, r * 1.1, r * 0.4).fill({ color: COLORS.shadow, alpha: 0.2 });
  g.poly([x - r, y + r * 0.4, x - r * 0.6, y - r * 0.5, x + r * 0.2, y - r * 0.7, x + r, y + r * 0.4]).fill({ color: COLORS.stoneDark });
  g.poly([x - r * 0.6, y - r * 0.5, x + r * 0.2, y - r * 0.7, x + r * 0.1, y]).fill({ color: COLORS.stone });
}

const TREES: readonly (readonly [number, number, number])[] = [
  [24, 250, 13],
  [366, 252, 13],
  [22, 352, 11],
  [368, 350, 12],
  [150, 190, 9],
  [242, 412, 9],
];
const ROCKS: readonly (readonly [number, number, number])[] = [
  [140, 268, 6],
  [256, 334, 6],
  [36, 170, 5],
  [356, 430, 5],
];

function drawDecor(g: Graphics, l: ArenaLayout): void {
  const { x, y } = l.frame;
  const s = l.scale;
  for (const [dx, dy, r] of TREES) drawTree(g, x + dx * s, y + dy * s, r * s);
  for (const [dx, dy, r] of ROCKS) drawRock(g, x + dx * s, y + dy * s, r * s);
}

/** Distance between glints, in design units; the stripes loop after sliding this far. */
export const WATER_SPAN = 34;

/**
 * One repeating tile of water glints, `WATER_SPAN` wide and as tall as the river, for a TilingSprite that slides it
 * sideways. `offset` (design units) staggers one set of rows against the other.
 */
export function drawWaterTile(g: Graphics, l: ArenaLayout, rows: readonly number[], offset: number): void {
  const s = l.scale;
  for (const row of rows) {
    const yy = l.riverHalf + row * l.riverHalf * 0.55;
    g.moveTo((offset + 2) * s, yy).lineTo((offset + 14) * s, yy);
  }
  g.stroke({ width: 2 * s, color: COLORS.waterLight, alpha: 0.6, cap: "round" });
}

/** Size multiplier: the king's keep is drawn larger than the side towers. */
export function towerScale(id: TowerId, scale: number): number {
  return scale * (id === "king" ? 1.25 : 1);
}

/** A castle tower: stone base, crenellated body in team colours, an archer (side towers) or a crowned keeper (king). */
export function drawTower(g: Graphics, spot: TowerSpot, id: TowerId, team: Team, hp: number, offset: Point, scale: number, timeMs: number): void {
  const cx = spot.x + offset.x;
  const cy = spot.y + offset.y;
  const s = towerScale(id, scale);
  const colors = TEAM[team];
  g.ellipse(cx + 3 * s, cy + 22 * s, 30 * s, 9 * s).fill({ color: COLORS.shadow, alpha: 0.28 });
  if (hp <= 0) {
    drawRubble(g, cx, cy, s);
    return;
  }
  // Base and body.
  g.roundRect(cx - 26 * s, cy + 6 * s, 52 * s, 16 * s, 5 * s).fill({ color: COLORS.stoneDark }).stroke({ width: 1.5 * s, color: COLORS.stoneDeep });
  g.rect(cx - 19 * s, cy - 18 * s, 38 * s, 28 * s).fill({ color: COLORS.stone }).stroke({ width: 1.5 * s, color: COLORS.stoneDeep });
  for (const [bx, by] of [
    [-12, -10],
    [4, -10],
    [-4, -2],
    [10, 4],
    [-14, 4],
  ] as const) {
    g.rect(cx + bx * s, cy + by * s, 8 * s, 4 * s).fill({ color: COLORS.stoneDark, alpha: 0.55 });
  }
  // Team band and merlons.
  g.rect(cx - 21 * s, cy - 23 * s, 42 * s, 7 * s).fill({ color: colors.main }).stroke({ width: 1.5 * s, color: colors.dark });
  for (let i = 0; i < 4; i++) g.rect(cx - 21 * s + i * 11.5 * s, cy - 30 * s, 7 * s, 7 * s).fill({ color: COLORS.stone }).stroke({ width: 1.2 * s, color: COLORS.stoneDeep });
  g.roundRect(cx - 6 * s, cy - 2 * s, 12 * s, 12 * s, 5 * s).fill({ color: COLORS.stoneDeep });
  if (hp < 50) {
    g.moveTo(cx - 14 * s, cy - 15 * s).lineTo(cx - 8 * s, cy - 8 * s).lineTo(cx - 12 * s, cy - 1 * s);
    g.moveTo(cx + 15 * s, cy - 6 * s).lineTo(cx + 9 * s, cy + 1 * s);
    g.stroke({ width: 1.5 * s, color: COLORS.stoneDeep });
  }
  if (id === "king") drawKeeper(g, cx, cy - 34 * s, s, colors.main, colors.dark);
  else drawArcher(g, cx, cy - 32 * s, s, colors.main, team, timeMs);
}

function drawArcher(g: Graphics, x: number, y: number, s: number, main: number, team: Team, timeMs: number): void {
  const yy = y + Math.sin(timeMs / 420) * 0.8 * s;
  g.circle(x, yy, 6 * s).fill({ color: COLORS.skin }).stroke({ width: 1, color: COLORS.stoneDeep });
  g.poly([x - 7 * s, yy - 1 * s, x, yy - 10 * s, x + 7 * s, yy - 1 * s]).fill({ color: main });
  g.circle(x - 2 * s, yy + 1 * s, 1 * s).fill({ color: 0x1b1b2a });
  g.circle(x + 2 * s, yy + 1 * s, 1 * s).fill({ color: 0x1b1b2a });
  // Bow, drawn toward the other side of the field.
  const dir = team === "enemy" ? 1 : -1;
  g.moveTo(x + 7 * s, yy + dir * 6 * s)
    .quadraticCurveTo(x + 13 * s, yy, x + 7 * s, yy - dir * 6 * s)
    .stroke({ width: 1.6 * s, color: COLORS.plankDark });
}

function drawKeeper(g: Graphics, x: number, y: number, s: number, main: number, dark: number): void {
  g.ellipse(x, y + 8 * s, 11 * s, 6 * s).fill({ color: main }).stroke({ width: 1, color: dark });
  g.circle(x, y, 8 * s).fill({ color: COLORS.skin }).stroke({ width: 1, color: COLORS.stoneDeep });
  g.circle(x - 3 * s, y, 1.2 * s).fill({ color: 0x1b1b2a });
  g.circle(x + 3 * s, y, 1.2 * s).fill({ color: 0x1b1b2a });
  g.moveTo(x - 3 * s, y + 4 * s).lineTo(x + 3 * s, y + 4 * s).stroke({ width: 1.2 * s, color: 0x7a3b1d });
  drawCrownShape(g, x, y - 10 * s, s, COLORS.gold, 0xb8860b);
}

function drawCrownShape(g: Graphics, x: number, y: number, s: number, fill: number, edge: number, alpha = 1): void {
  g.poly([x - 8 * s, y + 4 * s, x - 8 * s, y - 4 * s, x - 4 * s, y, x, y - 6 * s, x + 4 * s, y, x + 8 * s, y - 4 * s, x + 8 * s, y + 4 * s])
    .fill({ color: fill, alpha })
    .stroke({ width: 1.2 * s, color: edge });
}

function drawRubble(g: Graphics, cx: number, cy: number, s: number): void {
  for (const [dx, dy, r] of [
    [-14, 10, 8],
    [2, 13, 10],
    [16, 9, 7],
    [-5, 2, 7],
    [9, 0, 6],
  ] as const) {
    drawRock(g, cx + dx * s, cy + dy * s, r * s);
  }
}

/** HP bar for a tower in its team colour. Returns the bar's centre so the renderer can place the HP number. */
export function drawTowerBar(g: Graphics, spot: TowerSpot, id: TowerId, team: Team, hp: number, scale: number): Point | null {
  if (hp <= 0) return null;
  const s = towerScale(id, scale);
  const w = 44 * s;
  const h = 8 * scale;
  const x = spot.x - w / 2;
  const y = team === "enemy" ? spot.y + 25 * s : spot.y - 55 * s;
  g.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, 3 * scale).fill({ color: 0x10131f, alpha: 0.85 });
  g.roundRect(x, y, (w * Math.min(100, hp)) / 100, h, 3 * scale).fill({ color: TEAM[team].main });
  g.rect(x, y, w, h * 0.35).fill({ color: 0xffffff, alpha: 0.18 });
  return { x: spot.x, y: y + h / 2 };
}

function drawEyes(g: Graphics, x: number, y: number, gap: number, s: number, pupil = 0x1b1b2a): void {
  for (const dx of [-gap, gap]) {
    g.circle(x + dx, y, 1.8 * s).fill({ color: 0xffffff });
    g.circle(x + dx, y + 0.4 * s, 0.9 * s).fill({ color: pupil });
  }
}

function drawLegs(g: Graphics, x: number, y: number, stride: number, s: number, color: number): void {
  g.rect(x - 5 * s, y + stride * 0.3, 3.5 * s, 6 * s).fill({ color });
  g.rect(x + 1.5 * s, y - stride * 0.3, 3.5 * s, 6 * s).fill({ color });
}

export interface UnitPose {
  /** Real time for walk cycles. */
  timeMs: number;
  /** Per-unit phase so two units never bob in lockstep. */
  seed: number;
  team: Team;
}

/** Threat characters: each body reads as its edge case. A team ring under the feet says whose side it is on. */
export function drawUnit(g: Graphics, kind: UnitKind, p: Point, scale: number, pose: UnitPose): void {
  const s = scale;
  const phase = pose.timeMs / 140 + pose.seed;
  const x = p.x;
  const y = p.y - Math.abs(Math.sin(phase)) * 2.2 * s;
  const stride = Math.sin(phase) * 3 * s;
  g.ellipse(p.x, p.y + 10 * s, 11 * s, 4 * s).fill({ color: COLORS.shadow, alpha: 0.28 });
  g.ellipse(p.x, p.y + 10 * s, 12 * s, 4.5 * s).stroke({ width: 1.5 * s, color: TEAM[pose.team].main, alpha: 0.9 });
  const trim = TEAM[pose.team].main;
  switch (kind) {
    case "juggernaut":
      // A walking stone golem: broad, slow and heavy, for the scale test.
      drawLegs(g, x, y + 4 * s, stride, s, 0x5d6472);
      g.roundRect(x - 13 * s, y - 14 * s, 26 * s, 20 * s, 6 * s).fill({ color: 0x8a93a3 }).stroke({ width: 1.5 * s, color: 0x4d5463 });
      g.circle(x - 13 * s, y - 6 * s, 5 * s).fill({ color: 0x7b8494 });
      g.circle(x + 13 * s, y - 6 * s, 5 * s).fill({ color: 0x7b8494 });
      g.rect(x - 9 * s, y - 10 * s, 18 * s, 4 * s).fill({ color: trim });
      g.circle(x - 4 * s, y - 8 * s, 1.4 * s).fill({ color: 0xffe066 });
      g.circle(x + 4 * s, y - 8 * s, 1.4 * s).fill({ color: 0xffe066 });
      return;
    case "void":
      // A hollow ghost: its middle is empty, like the input it stands for.
      g.poly([x - 9 * s, y + 6 * s, x - 9 * s, y - 6 * s, x, y - 15 * s, x + 9 * s, y - 6 * s, x + 9 * s, y + 6 * s, x + 4 * s, y + 3 * s, x, y + 7 * s, x - 4 * s, y + 3 * s])
        .fill({ color: 0x9b7bff, alpha: 0.88 })
        .stroke({ width: 1.5 * s, color: 0x5b3fc4 });
      g.circle(x, y - 1 * s, 3.5 * s).fill({ color: 0x1b1240 });
      drawEyes(g, x, y - 8 * s, 3.5 * s, s);
      return;
    case "twin":
      // Two identical imps in step: the duplicate values.
      for (const dx of [-6, 6]) {
        drawLegs(g, x + dx * s, y + 2 * s, stride, s, 0x3f7f31);
        g.circle(x + dx * s, y - 4 * s, 6.5 * s).fill({ color: 0x9be15d }).stroke({ width: 1.2 * s, color: 0x4f8a2a });
        g.poly([x + (dx - 6) * s, y - 7 * s, x + dx * s, y - 16 * s, x + (dx + 6) * s, y - 7 * s]).fill({ color: trim });
        drawEyes(g, x + dx * s, y - 4 * s, 2.3 * s, s);
      }
      return;
    case "subzero":
      // An ice sprite from below the zero line.
      g.poly([x, y - 16 * s, x + 10 * s, y - 3 * s, x, y + 8 * s, x - 10 * s, y - 3 * s]).fill({ color: 0xaeeaff }).stroke({ width: 1.5 * s, color: 0x4aa3d8 });
      g.poly([x, y - 16 * s, x + 4 * s, y - 3 * s, x, y + 8 * s]).fill({ color: 0xe5f8ff, alpha: 0.7 });
      g.rect(x - 9 * s, y - 1 * s, 18 * s, 3 * s).fill({ color: trim });
      drawEyes(g, x, y - 6 * s, 3 * s, s, 0x0c3a5a);
      return;
    case "overflow":
      // A barrel bot spilling over its brim.
      drawLegs(g, x, y + 4 * s, stride, s, 0x5a3a1e);
      g.roundRect(x - 10 * s, y - 12 * s, 20 * s, 18 * s, 5 * s).fill({ color: 0xa0612d }).stroke({ width: 1.5 * s, color: 0x5a3a1e });
      g.rect(x - 10 * s, y - 8 * s, 20 * s, 2.5 * s).fill({ color: 0x5a3a1e });
      g.rect(x - 10 * s, y + 1 * s, 20 * s, 2.5 * s).fill({ color: 0x5a3a1e });
      for (const [bx, by, r] of [
        [-5, -15, 3.5],
        [1, -18, 4],
        [6, -14, 3],
      ] as const) {
        g.circle(x + bx * s, y + by * s, r * s).fill({ color: trim, alpha: 0.9 });
      }
      drawEyes(g, x, y - 3 * s, 3.5 * s, s);
      return;
    case "deepdiver":
      // A diver in a brass helmet, sinking deep.
      drawLegs(g, x, y + 4 * s, stride, s, 0x1f3f7a);
      g.roundRect(x - 8 * s, y - 4 * s, 16 * s, 11 * s, 4 * s).fill({ color: 0x2f5fb0 });
      g.circle(x, y - 9 * s, 8.5 * s).fill({ color: 0xc9a227 }).stroke({ width: 1.5 * s, color: 0x8a6d12 });
      g.circle(x, y - 9 * s, 4.5 * s).fill({ color: 0x8fdcff });
      g.circle(x, y - 18 * s, 2 * s).fill({ color: trim });
      return;
  }
}

/** A small team-coloured bar over a threat so enemies read at a glance. */
export function drawUnitPip(g: Graphics, p: Point, scale: number, team: Team, fill = 1): void {
  g.roundRect(p.x - 9 * scale, p.y - 27 * scale, 18 * scale, 4 * scale, 2 * scale).fill({ color: 0x10131f, alpha: 0.8 });
  if (fill > 0) g.roundRect(p.x - 8.5 * scale, p.y - 26.5 * scale, 17 * scale * Math.min(1, fill), 3 * scale, 1.5 * scale).fill({ color: TEAM[team].main });
}

/** A crown icon, gold when earned. */
export function drawCrown(g: Graphics, x: number, y: number, size: number, earned: boolean): void {
  const s = size / 16;
  if (earned) drawCrownShape(g, x, y, s, COLORS.gold, 0xb8860b);
  else drawCrownShape(g, x, y, s, 0x2a3150, 0x59618a, 0.9);
}

export type TroopLook = "champion" | "knight" | "archer" | "mage" | "guard";

export interface TroopPose {
  timeMs: number;
  seed: number;
  /** 0..1 through a swing (strike or fight); 0 while walking. */
  swing: number;
}

/** The player's troops: blue-team fighters, each check type its own silhouette. */
export function drawTroop(g: Graphics, kind: TroopLook, p: Point, scale: number, pose: TroopPose): void {
  const s = kind === "champion" ? scale * 1.25 : scale;
  const phase = pose.timeMs / 130 + pose.seed;
  const x = p.x;
  const y = p.y - (pose.swing > 0 ? 0 : Math.abs(Math.sin(phase)) * 2 * s);
  const stride = pose.swing > 0 ? 0 : Math.sin(phase) * 3 * s;
  const blue = COLORS.player;
  const dark = COLORS.playerDark;
  g.ellipse(p.x, p.y + 10 * s, 10 * s, 3.6 * s).fill({ color: COLORS.shadow, alpha: 0.28 });
  g.ellipse(p.x, p.y + 10 * s, 11 * s, 4.2 * s).stroke({ width: 1.5 * s, color: blue, alpha: 0.9 });
  drawLegs(g, x, y + 4 * s, stride, s, 0x3a3f55);
  const swing = pose.swing > 0 ? Math.sin(Math.PI * pose.swing) : 0;
  switch (kind) {
    case "champion":
    case "knight": {
      if (kind === "champion") g.poly([x - 9 * s, y - 10 * s, x + 9 * s, y - 10 * s, x + 11 * s, y + 6 * s, x - 11 * s, y + 6 * s]).fill({ color: dark });
      g.roundRect(x - 7 * s, y - 9 * s, 14 * s, 14 * s, 4 * s).fill({ color: 0xc7ccd8 }).stroke({ width: 1.2 * s, color: COLORS.stoneDeep });
      g.rect(x - 7 * s, y - 3 * s, 14 * s, 3 * s).fill({ color: blue });
      g.circle(x, y - 13 * s, 6 * s).fill({ color: 0xc7ccd8 }).stroke({ width: 1.2 * s, color: COLORS.stoneDeep });
      g.rect(x - 4 * s, y - 14 * s, 8 * s, 2 * s).fill({ color: 0x1b1b2a });
      g.poly([x - 1.5 * s, y - 19 * s, x + 1.5 * s, y - 19 * s, x + 4 * s, y - 25 * s, x - 2 * s, y - 23 * s]).fill({ color: kind === "champion" ? COLORS.gold : blue });
      // Shield on one arm, a sword that chops down through the swing on the other.
      g.circle(x - 9 * s, y - 2 * s, 5 * s).fill({ color: blue }).stroke({ width: 1.2 * s, color: COLORS.gold });
      const ang = -Math.PI / 2 + 0.5 + swing * 1.6;
      const hx = x + 8 * s;
      const hy = y - 4 * s;
      g.moveTo(hx, hy)
        .lineTo(hx + Math.cos(ang) * 13 * s, hy + Math.sin(ang) * 13 * s)
        .stroke({ width: 2.4 * s, color: 0xe8ecf5, cap: "round" });
      g.circle(hx, hy, 1.8 * s).fill({ color: COLORS.gold });
      return;
    }
    case "archer": {
      g.roundRect(x - 6 * s, y - 8 * s, 12 * s, 13 * s, 4 * s).fill({ color: 0x2e7d4f });
      g.circle(x, y - 12 * s, 5.5 * s).fill({ color: COLORS.skin });
      g.poly([x - 7 * s, y - 11 * s, x, y - 21 * s, x + 7 * s, y - 11 * s, x, y - 14 * s]).fill({ color: blue });
      drawEyes(g, x, y - 11 * s, 2 * s, s);
      const pull = swing * 4 * s;
      g.moveTo(x + 7 * s, y - 14 * s)
        .quadraticCurveTo(x + 13 * s, y - 6 * s, x + 7 * s, y + 2 * s)
        .stroke({ width: 1.8 * s, color: COLORS.plankDark });
      g.moveTo(x + 7 * s, y - 14 * s)
        .lineTo(x + 7 * s - pull, y - 6 * s)
        .lineTo(x + 7 * s, y + 2 * s)
        .stroke({ width: 0.8 * s, color: 0xffffff });
      return;
    }
    case "mage": {
      g.poly([x - 9 * s, y + 6 * s, x - 5 * s, y - 9 * s, x + 5 * s, y - 9 * s, x + 9 * s, y + 6 * s]).fill({ color: 0x5b3fc4 }).stroke({ width: 1.2 * s, color: 0x2f1f73 });
      g.circle(x, y - 12 * s, 5.5 * s).fill({ color: COLORS.skin });
      g.poly([x - 8 * s, y - 13 * s, x + 8 * s, y - 13 * s, x + 2 * s, y - 27 * s]).fill({ color: blue }).stroke({ width: 1 * s, color: dark });
      drawEyes(g, x, y - 11 * s, 2 * s, s);
      g.moveTo(x + 9 * s, y + 6 * s)
        .lineTo(x + 9 * s, y - 16 * s)
        .stroke({ width: 1.8 * s, color: COLORS.plankDark });
      const glow = 3.5 + swing * 3 + Math.sin(phase) * 0.6;
      g.circle(x + 9 * s, y - 18 * s, glow * s).fill({ color: COLORS.cyan, alpha: 0.85 });
      return;
    }
    case "guard": {
      g.roundRect(x - 7 * s, y - 9 * s, 14 * s, 14 * s, 4 * s).fill({ color: blue }).stroke({ width: 1.2 * s, color: dark });
      g.circle(x, y - 13 * s, 5.5 * s).fill({ color: COLORS.skin });
      g.roundRect(x - 6 * s, y - 19 * s, 12 * s, 5 * s, 2 * s).fill({ color: 0xc7ccd8 });
      drawEyes(g, x, y - 12 * s, 2 * s, s);
      // Tower shield and a thrusting spear.
      g.roundRect(x - 13 * s, y - 10 * s, 8 * s, 15 * s, 3 * s).fill({ color: 0xc7ccd8 }).stroke({ width: 1.2 * s, color: blue });
      const reach = swing * 7 * s;
      g.moveTo(x + 8 * s, y + 4 * s)
        .lineTo(x + 8 * s, y - 20 * s - reach)
        .stroke({ width: 1.8 * s, color: COLORS.plankDark });
      g.poly([x + 6 * s, y - 20 * s - reach, x + 10 * s, y - 20 * s - reach, x + 8 * s, y - 26 * s - reach]).fill({ color: 0xe8ecf5 });
      return;
    }
  }
}

/** A puff of smoke where a fighter vanishes; k runs 0..1 over the puff. */
export function drawPoof(g: Graphics, p: Point, scale: number, k: number): void {
  const a = 1 - k;
  for (let i = 0; i < 5; i++) {
    const ang = (Math.PI * 2 * i) / 5 + 0.4;
    const d = (4 + 10 * k) * scale;
    g.circle(p.x + Math.cos(ang) * d, p.y - 6 * scale + Math.sin(ang) * d * 0.6, (5 + 3 * k) * scale).fill({ color: 0xeef1f7, alpha: 0.75 * a });
  }
}

/** Sparks where two fighters clash. */
export function drawClash(g: Graphics, p: Point, scale: number, timeMs: number): void {
  for (let i = 0; i < 4; i++) {
    const ang = timeMs / 90 + (Math.PI * 2 * i) / 4;
    g.moveTo(p.x + Math.cos(ang) * 3 * scale, p.y + Math.sin(ang) * 3 * scale).lineTo(p.x + Math.cos(ang) * 9 * scale, p.y + Math.sin(ang) * 9 * scale);
  }
  g.stroke({ width: 2 * scale, color: COLORS.gold, cap: "round" });
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
