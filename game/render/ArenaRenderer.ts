/**
 * PixiJS arena renderer (ARCH §4, GDD §8). It reads RunnerState and never mutates the sim: threats are interpolated
 * between the previous and current tick, the player's troops and fights come from lib/arena/troops.ts, and every
 * effect comes from the pure fx state in lib/arena/fx.ts.
 *
 * Performance (ARCH §8): terrain, towers, the HUD frame and the focus track are cached textures redrawn only when
 * they change; fighters are pooled sprites (game/render/actors.ts). Only small effects are vector-drawn per frame.
 */
import { Application, Container, Graphics, Rectangle, Sprite, Text, TilingSprite, type TextStyleOptions, type Texture } from "pixi.js";
import { BURST_MS, LABEL_MS, shakeOffset, type Burst } from "@/lib/arena/fx";
import { initialResizeGate, stepResizeGate, type ResizeGate } from "@/lib/arena/resizeGate";
import { computeLayout, lerp, unitPoint, type ArenaLayout, type Point, type TowerSpot } from "@/lib/arena/layout";
import { alphaOf, type RunnerState } from "@/lib/arena/runner";
import { FIGHT_MS, isStriking, POOF_MS, shownCrowns, STRIKE_MS, type Ghost, type Troop } from "@/lib/arena/troops";
import { FOCUS_MAX, LANE_LENGTH, OVERTIME_TICKS, REGULATION_TICKS, TICK_HZ, TICKS_PER_FOCUS } from "@/lib/battle/constants";
import { finalCrowns, outcome } from "@/lib/battle/crowns";
import type { TowerId, UnitKind } from "@/lib/battle/types";
import { ActorSprites } from "./actors";
import {
  COLORS,
  drawClash,
  drawCrown,
  drawPoof,
  drawStatic,
  drawTower,
  drawTowerBar,
  drawTroop,
  drawUnit,
  drawUnitPip,
  drawWaterTile,
  formatClock,
  WATER_SPAN,
  type Team,
  type TroopLook,
} from "./draw";

const TOWER_IDS: readonly TowerId[] = ["king", "left", "right"];
/** A representative HP for each tower look, for baking its body. */
const LOOK_HP: Readonly<Record<string, number>> = { whole: 100, cracked: 49, rubble: 0 };
const FONT: TextStyleOptions = { fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif", fontWeight: "800" };
const NO_OFFSET: Point = { x: 0, y: 0 };
const BURST_COLOR = { crown: COLORS.gold, counter: COLORS.cyan, leak: COLORS.enemy } as const;
const OUTLINE = { color: 0x10131f, width: 3 };
const ORIGIN: Point = { x: 0, y: 0 };
const STILL = { timeMs: 0, seed: 0 };
/** Walk-cycle period and how far fighters bob and tilt while walking. */
const STEP_MS = 140;
const BOB = 2.2;
const TILT = 0.06;

/**
 * Render at most 1.25x. The cartoon art stays clean at that density, and the frame gate (headless software GL at an
 * emulated 3x screen) holds 60 fps only up to here. Revisit once a real-iPhone check (ROADMAP P0.6) shows GPU headroom.
 */
const resolution = (): number => Math.min(window.devicePixelRatio || 1, 1.25);
const UNIT_KINDS: readonly UnitKind[] = ["juggernaut", "void", "twin", "subzero", "overflow", "deepdiver"];
const TROOP_KINDS: readonly TroopLook[] = ["champion", "knight", "archer", "mage", "guard"];

export class ArenaRenderer {
  /** Textures this renderer baked, destroyed when the layout re-bakes them. */
  private baked: Texture[] = [];
  /** Water glints: two tiled sets of rows sliding opposite ways across the river. */
  private readonly waterA = new TilingSprite();
  /** Terrain baked into one opaque texture per layout, drawn without blending. */
  private readonly terrain = new Sprite();
  private readonly waterB = new TilingSprite();
  /** Each tower lives in its own cached Graphics, redrawn only when its HP changes; shake moves it. */
  private readonly towerLayer = new Container();
  private readonly towerGs = new Map<string, { g: Graphics; look: string; hp: number }>();
  private readonly actors: ActorSprites;
  /** Per-frame vector drawing: unit pips and the focus fill. */
  private readonly dynamicG = new Graphics();
  private readonly fxG = new Graphics();
  private readonly focusBg = new Graphics();
  private readonly labelLayer = new Container();
  private readonly hudG = new Graphics();
  private hudKey = "";
  private readonly clockText = new Text({ text: "", style: { ...FONT, fill: COLORS.ink } });
  private readonly focusText = new Text({ text: "", style: { ...FONT, fill: COLORS.ink, stroke: OUTLINE } });
  private readonly bannerText = new Text({ text: "", style: { ...FONT, fill: COLORS.gold, stroke: { color: 0x10131f, width: 5 } } });
  private readonly hpTexts = new Map<string, Text>();
  private readonly labelTexts = new Map<number, Text>();
  private readonly unitPos = new Map<number, Point>();
  private layout: ArenaLayout = computeLayout(1, 1);
  /** Pixel density everything is rendered and baked at; follows devicePixelRatio (capped) when it changes. */
  private density = resolution();
  private resizeGate: ResizeGate = initialResizeGate;

  private constructor(private readonly app: Application) {
    this.actors = new ActorSprites(app.renderer, this.density);
    this.terrain.blendMode = "none";
    this.clockText.anchor.set(0.5);
    this.focusText.anchor.set(0.5);
    this.bannerText.anchor.set(0.5);
    this.focusBg.cacheAsTexture({ resolution: this.density, antialias: true });
    this.hudG.cacheAsTexture({ resolution: this.density, antialias: true });
    app.stage.addChild(
      this.terrain,
      this.waterA,
      this.waterB,
      this.towerLayer,
      this.actors.layer,
      this.focusBg,
      this.dynamicG,
      this.fxG,
      this.labelLayer,
      this.hudG,
      this.clockText,
      this.focusText,
      this.bannerText,
    );
  }

  static async create(host: HTMLElement): Promise<ArenaRenderer> {
    const app = new Application();
    await app.init({
      resizeTo: host,
      background: COLORS.bg,
      // Per-frame MSAA was the largest cost on software GL; everything detailed is antialiased once, in its texture.
      antialias: false,
      autoDensity: true,
      resolution: resolution(),
      preference: "webgl",
    });
    app.canvas.setAttribute("aria-label", "Battle arena");
    host.appendChild(app.canvas);
    return new ArenaRenderer(app);
  }

  /** Calls `cb` once per display frame with the real elapsed time. */
  onFrame(cb: (dtMs: number) => void): void {
    this.app.ticker.add((ticker) => cb(ticker.deltaMS));
  }

  render(r: RunnerState): void {
    this.syncLayout();
    this.dynamicG.clear();
    this.fxG.clear();
    this.actors.begin();
    const t = r.reducedMotion ? 0 : r.timeMs;
    const span = WATER_SPAN * this.layout.scale;
    const slide = (((t * 0.02 * this.layout.scale) % span) + span) % span;
    this.waterA.tilePosition.x = slide;
    this.waterB.tilePosition.x = -slide;
    this.drawTowers(r);
    this.drawUnits(r, t);
    this.drawGhosts(r.troops.ghosts, t);
    this.drawTroops(r.troops.troops, t);
    this.actors.end();
    this.drawFocus(r);
    for (const b of r.fx.bursts) this.drawBurst(b);
    this.drawLabels(r);
    this.drawHud(r);
  }

  destroy(): void {
    this.actors.reset();
    for (const t of this.baked) t.destroy(true);
    this.app.destroy(true, { children: true });
  }

  /**
   * Re-bake for a new host size or pixel density, but only once it has held still for a moment (`stepResizeGate`):
   * a window drag or a phone rotation would otherwise re-bake every texture on every frame of the change. Until then
   * the last bake is drawn stretched by Pixi's resize, which is fine for ~100 ms. A hidden host is ignored.
   */
  private syncLayout(): void {
    const { width, height } = this.app.screen;
    const step = stepResizeGate(this.resizeGate, { width, height, density: resolution() }, performance.now());
    this.resizeGate = step.gate;
    if (!step.bake) return;
    if (step.bake.density !== this.density) this.setDensity(step.bake.density);
    this.layout = computeLayout(width, height);
    const l = this.layout;
    this.bakeTerrain();
    this.drawFocusTrack();
    // Sizes changed: towers, fighters and the HUD redraw at the new scale.
    for (const entry of this.towerGs.values()) {
      entry.look = "";
      entry.hp = Number.NaN;
    }
    this.actors.reset(this.density);
    // Bake every fighter now, not on first sight, so a new kind walking on never costs a frame.
    for (const kind of UNIT_KINDS) this.actors.warm(`u:${kind}`, this.drawThreat(kind));
    for (const kind of TROOP_KINDS) this.actors.warm(`t:${kind}`, this.drawFighter(kind));
    this.hudKey = "";
    this.clockText.style.fontSize = Math.max(13, 17 * l.scale);
    this.focusText.style.fontSize = Math.max(12, 15 * l.scale);
    this.bannerText.style.fontSize = Math.max(18, 30 * l.scale);
    for (const text of this.hpTexts.values()) text.style.fontSize = this.hpSize();
    for (const text of this.labelTexts.values()) text.style.fontSize = this.labelSize();
  }

  /** The screen moved to a display with another devicePixelRatio (or the page was zoomed): render at the new density. */
  private setDensity(density: number): void {
    this.density = density;
    const { width, height } = this.app.screen;
    this.app.renderer.resize(width, height, density);
    const cached = [this.focusBg, this.hudG, ...[...this.towerGs.values()].map((entry) => entry.g)];
    for (const g of cached) {
      g.cacheAsTexture(false);
      g.cacheAsTexture({ resolution: density, antialias: true });
    }
    // Texts follow the renderer's resolution on their own (Pixi's resolutionChange runner).
  }

  /** Bake the terrain and the water tiles for the current layout: per frame they are three textured quads. */
  private bakeTerrain(): void {
    const l = this.layout;
    const old = this.baked;
    this.baked = [];
    const g = new Graphics();
    drawStatic(g, l);
    const b = g.getLocalBounds();
    this.terrain.texture = this.bake(g);
    this.terrain.position.set(b.minX, b.minY);
    const h = l.riverHalf * 2;
    const frameRect = new Rectangle(0, 0, WATER_SPAN * l.scale, h);
    for (const [sprite, rows, offset] of [
      [this.waterA, [0], 0],
      [this.waterB, [-1, 1], WATER_SPAN / 2],
    ] as const) {
      const tile = new Graphics();
      drawWaterTile(tile, l, rows, offset);
      sprite.texture = this.bake(tile, frameRect);
      sprite.width = l.frame.w;
      sprite.height = h;
      sprite.position.set(l.frame.x, l.riverY - l.riverHalf);
    }
    for (const t of old) t.destroy(true);
  }

  private bake(g: Graphics, frame?: Rectangle): Texture {
    const texture = this.app.renderer.generateTexture({ target: g, resolution: this.density, antialias: true, ...(frame ? { frame } : {}) });
    g.destroy();
    this.baked.push(texture);
    return texture;
  }

  private hpSize(): number {
    return Math.max(9, 10 * this.layout.scale);
  }

  private labelSize(): number {
    return Math.max(11, 12 * this.layout.scale);
  }

  /** Opponent towers show the HP the player has seen land; the player's towers wear down from leaks. */
  private drawTowers(r: RunnerState): void {
    const l = this.layout;
    const { shownHp, playerHp } = r.troops;
    for (const id of TOWER_IDS) {
      const enemyShake = r.reducedMotion ? NO_OFFSET : shakeOffset(r.fx.shakes[id], r.timeMs);
      this.drawCachedTower("enemy", id, l.towers[id], shownHp[id], enemyShake);
      const playerShake = r.reducedMotion ? NO_OFFSET : shakeOffset(r.fx.playerShakes[id], r.timeMs);
      this.drawCachedTower("player", id, l.playerTowers[id], playerHp[id], playerShake);
    }
  }

  /**
   * The tower body is a cached texture re-baked only when its look changes (whole, cracked, rubble); the HP bar is a
   * few rects drawn each frame, and the HP number re-renders only when the value changes.
   */
  private drawCachedTower(team: Team, id: TowerId, spot: TowerSpot, hp: number, offset: Point): void {
    const key = `${team}-${id}`;
    let entry = this.towerGs.get(key);
    if (!entry) {
      entry = { g: new Graphics(), look: "", hp: Number.NaN };
      entry.g.cacheAsTexture({ resolution: this.density, antialias: true });
      this.towerGs.set(key, entry);
      this.towerLayer.addChild(entry.g);
    }
    const look = hp <= 0 ? "rubble" : hp < 50 ? "cracked" : "whole";
    if (entry.look !== look) {
      entry.g.clear();
      drawTower(entry.g, spot, id, team, LOOK_HP[look], NO_OFFSET, this.layout.scale, 0);
      entry.g.updateCacheTexture();
      entry.look = look;
    }
    entry.g.position.set(offset.x, offset.y);
    const shaken = { ...spot, x: spot.x + offset.x, y: spot.y + offset.y };
    const bar = drawTowerBar(this.dynamicG, shaken, id, team, hp, this.layout.scale);
    if (entry.hp !== hp || bar === null) this.placeHp(key, bar, hp);
    else this.moveHp(key, bar);
    entry.hp = hp;
  }

  private moveHp(key: string, at: Point): void {
    this.hpTexts.get(key)?.position.set(at.x, at.y);
  }

  private placeHp(key: string, at: Point | null, hp: number): void {
    let text = this.hpTexts.get(key);
    if (!text) {
      text = new Text({ text: "", style: { ...FONT, fill: COLORS.ink, fontSize: this.hpSize(), stroke: OUTLINE } });
      text.anchor.set(0.5);
      this.hpTexts.set(key, text);
      this.labelLayer.addChild(text);
    }
    text.visible = at !== null;
    if (!at) return;
    text.text = String(Math.ceil(hp));
    text.position.set(at.x, at.y);
  }

  private drawThreat(kind: UnitKind): (g: Graphics) => void {
    const s = this.layout.scale;
    return (g) => drawUnit(g, kind, ORIGIN, s, { ...STILL, team: "enemy" });
  }

  private drawFighter(kind: TroopLook): (g: Graphics) => void {
    const s = this.layout.scale;
    return (g) => drawTroop(g, kind, ORIGIN, s, { ...STILL, swing: 0 });
  }

  private placeThreat(kind: UnitKind, p: Point, t: number, seed: number, extra: { dy?: number; rotation?: number } = {}): void {
    const s = this.layout.scale;
    const phase = t / STEP_MS + seed;
    const walking = t > 0;
    this.actors.place(`u:${kind}`, this.drawThreat(kind), {
      x: p.x,
      y: p.y + (extra.dy ?? 0) - (walking ? Math.abs(Math.sin(phase)) * BOB * s : 0),
      rotation: extra.rotation ?? (walking ? Math.sin(phase) * TILT : 0),
    });
  }

  private drawUnits(r: RunnerState, t: number): void {
    const alpha = alphaOf(r);
    const before = new Map(r.prev.units.map((u) => [u.uid, u.progress]));
    const live = new Set<number>();
    for (const u of r.curr.units) {
      const progress = lerp(before.get(u.uid) ?? u.progress, u.progress, alpha);
      const p = unitPoint(this.layout, u.lane, progress);
      this.unitPos.set(u.uid, p);
      live.add(u.uid);
      this.placeThreat(u.kind, p, t, u.uid * 1.7);
      drawUnitPip(this.dynamicG, p, this.layout.scale, "enemy");
    }
    for (const g of r.troops.ghosts) live.add(g.uid);
    // Keep positions only while something still needs them (a live unit or ghost, a burst or a label).
    const burstUids = r.fx.bursts.flatMap((b) => (b.uid === undefined ? [] : [b.uid]));
    const wanted = new Set([...live, ...burstUids, ...r.fx.labels.map((l) => l.uid)]);
    for (const uid of this.unitPos.keys()) if (!wanted.has(uid)) this.unitPos.delete(uid);
  }

  /** Threats the sim already removed: walking into their defender, fighting, striking a tower, or vanishing. */
  private drawGhosts(ghosts: readonly Ghost[], t: number): void {
    const s = this.layout.scale;
    for (const g of ghosts) {
      const p = unitPoint(this.layout, g.lane, g.t * LANE_LENGTH);
      this.unitPos.set(g.uid, p);
      if (g.mode === "poof") {
        drawPoof(this.fxG, p, s, g.modeMs / POOF_MS);
        continue;
      }
      if (g.mode === "walk") this.placeThreat(g.kind, p, t, g.uid * 1.7);
      // A striking threat lunges at the tower in front of it; a fighting one rocks under the blows.
      else if (g.mode === "strike") this.placeThreat(g.kind, p, 0, 0, { dy: Math.sin((Math.PI * g.modeMs) / STRIKE_MS) * 8 * s });
      else this.placeThreat(g.kind, p, 0, 0, { rotation: Math.sin(g.modeMs / 45) * 0.18 });
      drawUnitPip(this.dynamicG, p, s, "enemy", g.mode === "fight" ? 1 - g.modeMs / FIGHT_MS : 1);
    }
  }

  private troopPoint(tr: Troop): Point {
    const l = this.layout;
    const jitter = ((tr.id % 3) - 1) * 6 * l.scale;
    const onLane = unitPoint(l, tr.lane, tr.t * LANE_LENGTH);
    if (tr.u <= 0) return { x: onLane.x + jitter, y: onLane.y };
    // The extra leg from the lane's end to the front of the king's keep.
    const king = l.towers.king;
    const end = { x: king.x + (tr.lane === "left" ? -18 : 18) * l.scale, y: king.y + 40 * l.scale };
    return { x: lerp(onLane.x + jitter, end.x, tr.u), y: lerp(onLane.y, end.y, tr.u) };
  }

  private drawTroops(troops: readonly Troop[], t: number): void {
    const s = this.layout.scale;
    for (const tr of troops) {
      const p = this.troopPoint(tr);
      if (tr.mode === "poof") {
        drawPoof(this.fxG, p, s, tr.modeMs / POOF_MS);
        continue;
      }
      const kind: TroopLook = tr.kind;
      const draw = this.drawFighter(kind);
      const phase = t / STEP_MS + tr.id * 2.3;
      if (tr.mode === "walk" || tr.mode === "king") {
        const moving = t > 0;
        this.actors.place(`t:${kind}`, draw, {
          x: p.x,
          y: p.y - (moving ? Math.abs(Math.sin(phase)) * BOB * s : 0),
          rotation: moving ? Math.sin(phase) * TILT : 0,
        });
      } else if (tr.mode === "strike") {
        // Lunge up at the tower and lean into the blow.
        const k = Math.sin((Math.PI * tr.modeMs) / STRIKE_MS);
        this.actors.place(`t:${kind}`, draw, { x: p.x, y: p.y - k * 8 * s, rotation: k * 0.35 });
      } else if (tr.mode === "fight") {
        this.actors.place(`t:${kind}`, draw, { x: p.x, y: p.y, rotation: Math.sin(tr.modeMs / 45) * 0.22 });
        drawClash(this.fxG, { x: p.x, y: p.y - 18 * s }, s, tr.modeMs);
      } else {
        // A repelled card's troop staggers back, fading, inside a red ring.
        const k = tr.modeMs / STRIKE_MS;
        this.actors.place(`t:${kind}`, draw, { x: p.x, y: p.y, rotation: -0.3 * k, alpha: 1 - 0.5 * k });
        this.fxG.circle(p.x, p.y - 8 * s, 14 * s).stroke({ width: 3 * s, color: COLORS.enemy, alpha: 1 - k });
      }
    }
  }

  /** The focus bar's dark track, empty pips and gem: drawn once per layout. */
  private drawFocusTrack(): void {
    const { frame, scale, focusY } = this.layout;
    const g = this.focusBg;
    g.clear();
    const h = 12 * scale;
    const left = frame.x + 44 * scale;
    const right = frame.x + frame.w - 14 * scale;
    const w = (right - left) / FOCUS_MAX;
    g.roundRect(left - 4 * scale, focusY - h / 2 - 3 * scale, right - left + 8 * scale, h + 6 * scale, 6 * scale).fill({ color: 0x10131f, alpha: 0.85 });
    for (let i = 0; i < FOCUS_MAX; i++) g.roundRect(left + i * w + 1.5, focusY - h / 2, w - 3, h, 3 * scale).fill({ color: COLORS.focusDark });
    const gx = frame.x + 24 * scale;
    const r0 = 14 * scale;
    g.poly([gx, focusY - r0, gx + r0 * 0.85, focusY, gx, focusY + r0, gx - r0 * 0.85, focusY]).fill({ color: COLORS.focus }).stroke({ width: 2 * scale, color: 0xffffff, alpha: 0.7 });
    g.updateCacheTexture();
  }

  /** Filled focus pips over the cached track, plus the whole-point count on the gem. */
  private drawFocus(r: RunnerState): void {
    const { frame, scale, focusY } = this.layout;
    const h = 12 * scale;
    const left = frame.x + 44 * scale;
    const right = frame.x + frame.w - 14 * scale;
    const w = (right - left) / FOCUS_MAX;
    const value = r.curr.focusTicks / TICKS_PER_FOCUS;
    for (let i = 0; i < FOCUS_MAX; i++) {
      const fill = Math.max(0, Math.min(1, value - i));
      if (fill <= 0) break;
      this.fxG.roundRect(left + i * w + 1.5, focusY - h / 2, (w - 3) * fill, h, 3 * scale).fill({ color: COLORS.focus, alpha: fill === 1 ? 1 : 0.55 });
    }
    const count = String(Math.floor(value));
    if (this.focusText.text !== count) this.focusText.text = count;
    this.focusText.position.set(frame.x + 24 * scale, focusY);
  }

  private drawBurst(b: Burst): void {
    const l = this.layout;
    const towers = b.side === "player" ? l.playerTowers : l.towers;
    const spot = b.tower ? towers[b.tower] : b.uid !== undefined ? this.unitPos.get(b.uid) : undefined;
    if (!spot) return;
    const k = b.ageMs / BURST_MS;
    const base = b.tower ? towers[b.tower].radius : 14 * l.scale;
    const color = BURST_COLOR[b.kind];
    if (b.calm) {
      this.fxG.circle(spot.x, spot.y, base * 1.25).stroke({ width: 3 * l.scale, color, alpha: 1 - k });
      return;
    }
    this.fxG.circle(spot.x, spot.y, base * (1 + 1.6 * k)).stroke({ width: 4 * l.scale * (1 - k) + 1, color, alpha: 1 - k });
    if (b.kind !== "crown") return;
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      const r0 = base * (1 + k);
      const r1 = base * (1 + 1.9 * k);
      this.fxG.moveTo(spot.x + Math.cos(a) * r0, spot.y + Math.sin(a) * r0).lineTo(spot.x + Math.cos(a) * r1, spot.y + Math.sin(a) * r1);
    }
    this.fxG.stroke({ width: 3 * l.scale, color: COLORS.gold, alpha: 1 - k });
  }

  private drawLabels(r: RunnerState): void {
    const alive = new Set<number>();
    for (const label of r.fx.labels) {
      const p = this.unitPos.get(label.uid);
      if (!p) continue;
      alive.add(label.uid);
      let text = this.labelTexts.get(label.uid);
      if (!text) {
        text = new Text({ text: label.text, style: { ...FONT, fill: COLORS.ink, fontSize: this.labelSize(), stroke: OUTLINE } });
        text.anchor.set(0.5, 1);
        this.labelTexts.set(label.uid, text);
        this.labelLayer.addChild(text);
      }
      text.position.set(p.x, p.y - 30 * this.layout.scale);
      text.alpha = 1 - label.ageMs / LABEL_MS;
    }
    for (const [uid, text] of this.labelTexts) {
      if (alive.has(uid)) continue;
      text.destroy();
      this.labelTexts.delete(uid);
    }
  }

  /** Crowns (as the player has seen them land) and the clock badge; the frame redraws only when either changes. */
  private drawHud(r: RunnerState): void {
    const { frame, scale, riverY } = this.layout;
    const s = r.curr;
    const crowns = finalCrowns(shownCrowns(r.troops.shownHp), r.troops.leaksLanded);
    const cy = frame.y + 20 * scale;
    const bw = 64 * scale;
    const bx = frame.x + frame.w - bw - 14 * scale;
    const key = `${crowns}:${s.phase === "overtime"}`;
    if (key !== this.hudKey) {
      const g = this.hudG;
      g.clear();
      for (let i = 0; i < 3; i++) drawCrown(g, frame.x + 26 * scale + i * 22 * scale, cy, 18 * scale, i < crowns);
      g.roundRect(bx, cy - 13 * scale, bw, 26 * scale, 8 * scale)
        .fill({ color: 0x10131f, alpha: 0.85 })
        .stroke({ width: 1.5 * scale, color: s.phase === "overtime" ? COLORS.enemy : 0x59618a });
      g.updateCacheTexture();
      this.hudKey = key;
    }
    const limit = s.phase === "overtime" ? OVERTIME_TICKS : REGULATION_TICKS;
    const clock = s.phase === "ended" ? "0:00" : formatClock((limit - s.phaseTick) / TICK_HZ);
    if (this.clockText.text !== clock) this.clockText.text = clock;
    this.clockText.position.set(bx + bw / 2, cy);
    this.bannerText.position.set(frame.x + frame.w / 2, riverY);
    // The result waits until every strike, the player's or a leaking threat's, has landed.
    const marching = isStriking(r.troops);
    let banner = "";
    if (s.phase === "overtime") {
      banner = "OVERTIME";
      this.bannerText.alpha = r.reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(r.timeMs / 160);
    } else if (s.phase === "ended" && !marching) {
      banner = outcome(crowns).toUpperCase();
      this.bannerText.alpha = 1;
    }
    if (this.bannerText.text !== banner) this.bannerText.text = banner;
  }
}
