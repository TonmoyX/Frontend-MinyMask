"use client";

import { useSyncExternalStore } from "react";

/**
 * Is the person really here? True while the tab is visible and there was some input in the last few minutes. Used so
 * an open but unattended chat doesn't count as "seen", and so the AI can answer for someone who walked away.
 */
const IDLE_MS = 5 * 60_000;
let active = true;
let lastInput = 0;
let started = false;
const listeners = new Set<() => void>();

function check() {
  const next = document.visibilityState === "visible" && Date.now() - lastInput < IDLE_MS;
  if (next === active) return;
  active = next;
  listeners.forEach((l) => l());
}
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  lastInput = Date.now();
  const input = () => { lastInput = Date.now(); if (!active) check(); };
  for (const e of ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"]) window.addEventListener(e, input, { passive: true, capture: true });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") lastInput = Date.now(); check(); });
  setInterval(check, 15_000);
  check();
}

export function onAppActive(fn: () => void) {
  start();
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
export const isAppActive = () => { start(); return active; };
export const useAppActive = () => useSyncExternalStore(onAppActive, isAppActive, () => true);
