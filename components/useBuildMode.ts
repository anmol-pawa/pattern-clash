"use client";

import { useSyncExternalStore } from "react";
import type { BuildMode } from "@/lib/stages/types";

/** A wide screen with a fine pointer gets the typing editor; phones and tablets keep Parsons. */
const QUERY = "(min-width: 900px) and (pointer: fine)";

function subscribe(onChange: () => void): () => void {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Parsons during server render, so hydration matches; the mode is locked in when Brute is answered. */
export function useBuildMode(): BuildMode {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(QUERY).matches ? "type" : "parsons"),
    () => "parsons",
  );
}
