/**
 * Characters as sprites (perf, ARCH §8): each fighter is drawn once per arena scale into a texture, then every frame
 * just places, bobs and tilts pooled Sprites. Redrawing a dozen vector characters each frame cost more than a frame
 * on software GL; sprites cost almost nothing.
 */
import { Container, Graphics, Sprite, type Renderer, type Texture } from "pixi.js";

interface ActorTexture {
  texture: Texture;
  /** Anchor that puts the drawing's origin (the fighter's feet) at the sprite position. */
  ax: number;
  ay: number;
}

export interface Placement {
  x: number;
  y: number;
  rotation?: number;
  alpha?: number;
}

export class ActorSprites {
  readonly layer = new Container();
  private readonly textures = new Map<string, ActorTexture>();
  private readonly pool: Sprite[] = [];
  private used = 0;

  constructor(
    private readonly renderer: Renderer,
    private resolution: number,
  ) {}

  /**
   * Drop every texture; call when the arena scale changes so fighters are redrawn at the new size. Pass the new pixel
   * density when that changed too.
   */
  reset(resolution: number = this.resolution): void {
    this.resolution = resolution;
    for (const t of this.textures.values()) t.texture.destroy(true);
    this.textures.clear();
  }

  /** Start a frame: every pooled sprite is free again. */
  begin(): void {
    this.used = 0;
  }

  /** End a frame: hide the sprites nobody placed. */
  end(): void {
    for (let i = this.used; i < this.pool.length; i++) this.pool[i].visible = false;
  }

  /** Place one fighter. `draw` renders it at the origin and runs only the first time `key` is seen at this scale. */
  place(key: string, draw: (g: Graphics) => void, at: Placement): void {
    const tex = this.textureFor(key, draw);
    let sprite = this.pool[this.used];
    if (!sprite) {
      sprite = new Sprite();
      this.pool.push(sprite);
      this.layer.addChild(sprite);
    }
    this.used += 1;
    sprite.texture = tex.texture;
    sprite.anchor.set(tex.ax, tex.ay);
    sprite.position.set(at.x, at.y);
    sprite.rotation = at.rotation ?? 0;
    sprite.alpha = at.alpha ?? 1;
    sprite.visible = true;
  }

  /** Bake `key` ahead of time so its first appearance does not stall a frame. */
  warm(key: string, draw: (g: Graphics) => void): void {
    this.textureFor(key, draw);
  }

  private textureFor(key: string, draw: (g: Graphics) => void): ActorTexture {
    const cached = this.textures.get(key);
    if (cached) return cached;
    const g = new Graphics();
    draw(g);
    const b = g.getLocalBounds();
    const texture = this.renderer.generateTexture({ target: g, resolution: this.resolution, antialias: true });
    g.destroy();
    const entry = { texture, ax: b.width > 0 ? -b.minX / b.width : 0.5, ay: b.height > 0 ? -b.minY / b.height : 0.5 };
    this.textures.set(key, entry);
    return entry;
  }
}
