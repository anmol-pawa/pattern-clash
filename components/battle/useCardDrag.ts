"use client";

import { useCallback, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";

/** Pointer travel (px) before a press on a card becomes a drag rather than a tap. */
const DRAG_SLOP = 8;

export interface CardDrag {
  cardId: string;
  x: number;
  y: number;
  /** True while the pointer is over the arena, where releasing plays the card. */
  isOverArena: boolean;
}

export interface DropPoint {
  x: number;
  y: number;
}

function overArena(x: number, y: number): boolean {
  const arena = document.querySelector("[data-arena]");
  if (!arena) return false;
  const r = arena.getBoundingClientRect();
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

/**
 * Drag a hand card onto the arena to play it (R1.3). A press that never travels past the slop stays a normal tap, so
 * the card's click handler (and keyboard play) keep working; a real drag swallows the click that follows it.
 */
export function useCardDrag(onDrop: (handIndex: number, cardId: string, at: DropPoint) => void) {
  const [drag, setDrag] = useState<CardDrag | null>(null);
  const start = useRef<{ x: number; y: number; index: number; cardId: string } | null>(null);
  const dragged = useRef(false);

  const cardHandlers = useCallback(
    (index: number, cardId: string, isDisabled: boolean) => ({
      onPointerDown(e: ReactPointerEvent<HTMLElement>) {
        if (isDisabled || e.button !== 0) return;
        start.current = { x: e.clientX, y: e.clientY, index, cardId };
        dragged.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove(e: ReactPointerEvent<HTMLElement>) {
        const s = start.current;
        if (!s) return;
        if (!dragged.current && Math.hypot(e.clientX - s.x, e.clientY - s.y) < DRAG_SLOP) return;
        dragged.current = true;
        setDrag({ cardId: s.cardId, x: e.clientX, y: e.clientY, isOverArena: overArena(e.clientX, e.clientY) });
      },
      onPointerUp(e: ReactPointerEvent<HTMLElement>) {
        const s = start.current;
        start.current = null;
        setDrag(null);
        if (s && dragged.current && overArena(e.clientX, e.clientY)) onDrop(s.index, s.cardId, { x: e.clientX, y: e.clientY });
      },
      onPointerCancel() {
        start.current = null;
        dragged.current = false;
        setDrag(null);
      },
      onClickCapture(e: ReactMouseEvent<HTMLElement>) {
        // The click that ends a drag is not a tap.
        if (!dragged.current) return;
        dragged.current = false;
        e.preventDefault();
        e.stopPropagation();
      },
    }),
    [onDrop],
  );

  return { drag, cardHandlers };
}
