"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { JetBrains_Mono } from "next/font/google";
import { TypewriterText } from "@/components/TypewriterText";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400"] });

// Scroll distance (px) over which the lid goes from open to closed.
const CLOSE_DISTANCE = 150;
// Laptop (base) width, and the open lid's width as a share of it.
const LAPTOP_WIDTH = "min(88vw, 22rem)";
const LID_WIDTH = 0.86;
// Perspective distance, in base widths, chosen so the lid's near edge grows by
// exactly 1 / LID_WIDTH as it swings toward the viewer: closed, the lid is as
// wide as the base. (Lid height is LID_WIDTH / 1.5 base widths, from its 3:2
// aspect; solve d / (d - height) = 1 / LID_WIDTH for d.)
const PERSPECTIVE = LID_WIDTH / (1.5 * (1 - LID_WIDTH));
// Lid thickness in px. Perspective enlarges the closed lid's edge by
// 1 / LID_WIDTH, so 9.5px shows as the base's 11px.
const LID_THICKNESS = 9.5;
// The lid's thickness is built from copies of its rounded outline stacked
// 0.5px apart, so the corners stay rounded through the whole slab. Each copy
// is shaded from dark (screen side) to light (back), matching the base.
//
// Toward the back of the lid the copies narrow along a quarter circle, so the
// lid's edge has the same rounded top corners as the closed slab (radius
// SLAB_RADIUS px on screen, which is SLAB_RADIUS * LID_WIDTH px on the lid
// before perspective enlarges it). Without this the copies pile up into a
// square-cornered edge just before the lid shuts.
const SLAB_RADIUS = 9;
const EDGE_RADIUS = SLAB_RADIUS * LID_WIDTH;
const edgeInset = (depth: number) => {
  const fromBack = LID_THICKNESS - depth;
  if (fromBack >= EDGE_RADIUS) return 0;
  const y = EDGE_RADIUS - fromBack;
  return EDGE_RADIUS - Math.sqrt(EDGE_RADIUS ** 2 - y ** 2);
};
const LID_LAYERS = Array.from({ length: LID_THICKNESS * 2 - 1 }, (_, i) => {
  const depth = (i + 1) / 2;
  const t = depth / LID_THICKNESS;
  const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
  return {
    depth,
    inset: edgeInset(depth),
    color: `rgb(${mix(0x1a, 0x3a)}, ${mix(0x1a, 0x3a)}, ${mix(0x1e, 0x41)})`,
  };
});

export function Laptop() {
  const { scrollY } = useScroll();

  // Hinged at the bottom edge: 0deg is open, -90deg lies flat on the base.
  const lidAngle = useTransform(scrollY, [0, CLOSE_DISTANCE], [0, -90]);
  // The screen powers down as the lid closes.
  const screenDim = useTransform(scrollY, [0, CLOSE_DISTANCE * 0.8], [0, 0.9]);
  const glow = useTransform(scrollY, [0, CLOSE_DISTANCE], [1, 0]);
  // In the last ~1.5deg of closing, when the lid is all but flat, swap its
  // stacked layers (broken hairlines when seen exactly edge-on) for a flat
  // front-view slab the same size as the base.
  const closedRange = [CLOSE_DISTANCE * 0.985, CLOSE_DISTANCE];
  const slabOpacity = useTransform(scrollY, closedRange, [0, 1]);
  const layerOpacity = useTransform(scrollY, closedRange, [1, 0]);

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ width: LAPTOP_WIDTH }}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-[10%] h-[70%] w-[80%] rounded-full bg-indigo-500/30 blur-3xl"
        style={{ opacity: glow }}
      />

      {/* Lid. The eye sits level with the hinge, so the lid never dips below
          the base and the closed laptop reads as two stacked slabs. */}
      <div
        className="relative"
        style={{
          width: `${LID_WIDTH * 100}%`,
          perspective: `calc(${LAPTOP_WIDTH} * ${PERSPECTIVE})`,
          perspectiveOrigin: "50% 100%",
        }}
      >
        <motion.div
          className="relative aspect-[3/2] w-full"
          style={{
            rotateX: lidAngle,
            transformOrigin: "bottom",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Screen side */}
          <div className="absolute inset-0 rounded-t-2xl rounded-b-md border border-[#303036] bg-[#1b1b1f] px-[9px] pt-[10px] pb-3 backface-hidden">
            <div className="absolute top-1 left-1/2 size-[3px] -translate-x-1/2 rounded-full bg-[#3a3a42]" />
            <div className="relative flex h-full flex-col overflow-hidden rounded-[7px] bg-[#0a0a0d]">
              <div className="flex h-[22px] shrink-0 items-center gap-1.5 border-b border-[#1d1d24] px-2.5">
                <span className="size-[7px] rounded-full bg-pink-600" />
                <span className="size-[7px] rounded-full bg-indigo-500" />
                <span className="size-[7px] rounded-full bg-teal-300" />
                <span
                  className={`${mono.className} mr-[33px] flex-1 text-center text-[10px] text-[#8b8b96]`}
                >
                  zsh — sebastian
                </span>
              </div>
              <div
                className={`${mono.className} px-3 py-2.5 text-[12px] leading-normal text-[#e7e7ea] sm:text-[13px]`}
              >
                <div className="text-[#8b8b96]">
                  <span className="text-teal-300">~</span>{" "}
                  <span className="text-indigo-300">seb@östersund</span> %
                  whoami
                </div>
                <div className="mt-0.5 break-words">
                  <TypewriterText />
                </div>
              </div>
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-black"
                style={{ opacity: screenDim }}
              />
            </div>
          </div>

          {/* Back of the lid */}
          <div
            className="absolute inset-y-0 rounded-t-md rounded-b-2xl border border-[#3a3a42] bg-gradient-to-b from-[#2c2c33] to-[#1b1b1f] backface-hidden"
            style={{
              left: EDGE_RADIUS,
              right: EDGE_RADIUS,
              transform: `translateZ(-${LID_THICKNESS}px) rotateX(180deg)`,
            }}
          />

          {/* Lid thickness: seen edge-on once the lid is shut */}
          {LID_LAYERS.map(({ depth, inset, color }) => (
            <motion.div
              key={depth}
              aria-hidden
              className="absolute inset-y-0 rounded-t-2xl rounded-b-md"
              style={{
                left: inset,
                right: inset,
                opacity: layerOpacity,
                background: color,
                transform: `translateZ(-${depth}px)`,
              }}
            />
          ))}
        </motion.div>

        {/* The closed lid seen from the front: mirrors the base below it.
            As wide as the base, like the 3D lid's near edge once shut. */}
        <motion.div
          aria-hidden
          className="absolute bottom-0 h-[11px] rounded-b-[2px] bg-gradient-to-b from-[#3a3a41] to-[#1a1a1e]"
          style={{
            opacity: slabOpacity,
            borderTopLeftRadius: SLAB_RADIUS,
            borderTopRightRadius: SLAB_RADIUS,
            width: `${100 / LID_WIDTH}%`,
            left: `${-(100 / LID_WIDTH - 100) / 2}%`,
          }}
        />
      </div>

      {/* Base */}
      <div className="flex h-[11px] w-full justify-center rounded-t-[2px] rounded-b-[14px] bg-gradient-to-b from-[#3a3a41] to-[#1a1a1e]">
        <div className="h-[5px] w-[17%] rounded-b-md bg-[#121215]" />
      </div>
      <div className="mt-1.5 h-5 w-[90%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(99,102,241,0.28),transparent)]" />
    </div>
  );
}
