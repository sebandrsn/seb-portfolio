"use client";

import { useAnimationFrame, useMotionValue } from "motion/react";
import { useEffect } from "react";

// Phone tilt, shared by every section. x and y run from -1 to 1 and read 0 at
// however the phone is being held: the neutral pose slowly drifts along.
// Read it inside an animation frame; it is eased once per frame.
export const tilt = { x: 0, y: 0, on: false };

let started = false;

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  if (
    !matchMedia("(pointer: coarse)").matches ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  let base: { b: number; g: number } | null = null;
  let tx = 0;
  let ty = 0;
  const c1 = (v: number) => Math.max(-1, Math.min(1, v));
  const onOrient = (e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null) return;
    base ??= { b: e.beta, g: e.gamma };
    base.b += (e.beta - base.b) * 0.01;
    base.g += (e.gamma - base.g) * 0.01;
    tx = c1((e.gamma - base.g) / 20);
    ty = c1((e.beta - base.b) / 20);
    tilt.on = true;
  };
  const listen = () => addEventListener("deviceorientation", onOrient);

  // iOS only hands out motion data after a tap asks for it.
  const D = window.DeviceOrientationEvent as unknown as
    | { requestPermission?: () => Promise<string> }
    | undefined;
  if (!D) return;
  if (typeof D?.requestPermission === "function") {
    addEventListener(
      "touchend",
      () => {
        D.requestPermission!()
          .then((r) => r === "granted" && listen())
          .catch(() => {});
      },
      { once: true },
    );
  } else listen();

  const ease = () => {
    tilt.x += (tx - tilt.x) * 0.1;
    tilt.y += (ty - tilt.y) * 0.1;
    requestAnimationFrame(ease);
  };
  requestAnimationFrame(ease);
}

/** Starts listening for phone tilt (once per page); read values from `tilt`. */
export function useTilt() {
  useEffect(start, []);
}

/** Tilt as motion values in pixels, up to `range` either way. */
export function useTiltValues(range: number) {
  useTilt();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  useAnimationFrame(() => {
    if (!tilt.on) return;
    x.set(tilt.x * range);
    y.set(tilt.y * range);
  });
  return { x, y };
}
