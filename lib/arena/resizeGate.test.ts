import { describe, expect, it } from "vitest";
import { initialResizeGate, RESIZE_SETTLE_MS, stepResizeGate, type ResizeGate, type Size } from "./resizeGate";

const size = (width: number, height: number, density = 1): Size => ({ width, height, density });

function feed(frames: readonly [Size, number][]): { gate: ResizeGate; bakes: (Size | null)[] } {
  let gate = initialResizeGate;
  const bakes: (Size | null)[] = [];
  for (const [seen, t] of frames) {
    const step = stepResizeGate(gate, seen, t);
    gate = step.gate;
    bakes.push(step.bake);
  }
  return { gate, bakes };
}

describe("stepResizeGate", () => {
  it("bakes the first real size immediately", () => {
    expect(feed([[size(390, 500), 0]]).bakes).toEqual([size(390, 500)]);
  });

  it("ignores a zero-area host, before and after the first bake", () => {
    const { bakes, gate } = feed([
      [size(0, 0), 0],
      [size(390, 500), 16],
      [size(390, 0), 32],
      [size(390, 0), 500],
    ]);
    expect(bakes).toEqual([null, size(390, 500), null, null]);
    expect(gate.baked).toEqual(size(390, 500));
  });

  it("does not re-bake while the size keeps changing, then bakes once it settles", () => {
    const frames: [Size, number][] = [[size(390, 500), 0]];
    for (let i = 1; i <= 10; i++) frames.push([size(390 + i * 5, 500), i * 16]);
    const settledAt = 10 * 16 + RESIZE_SETTLE_MS;
    frames.push([size(440, 500), settledAt - 1], [size(440, 500), settledAt], [size(440, 500), settledAt + 16]);
    const { bakes } = feed(frames);
    expect(bakes.filter((b) => b !== null)).toEqual([size(390, 500), size(440, 500)]);
    expect(bakes.at(-2)).toEqual(size(440, 500));
  });

  it("cancels a pending resize when the size returns to the baked one", () => {
    const { bakes, gate } = feed([
      [size(390, 500), 0],
      [size(400, 500), 16],
      [size(390, 500), 32],
      [size(390, 500), 500],
    ]);
    expect(bakes.slice(1)).toEqual([null, null, null]);
    expect(gate.pending).toBeNull();
  });

  it("treats a pixel-density change as a resize", () => {
    const { bakes } = feed([
      [size(390, 500, 1), 0],
      [size(390, 500, 1.25), 10],
      [size(390, 500, 1.25), 10 + RESIZE_SETTLE_MS],
    ]);
    expect(bakes).toEqual([size(390, 500, 1), null, size(390, 500, 1.25)]);
  });
});
