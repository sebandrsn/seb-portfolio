"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { HERO_HEIGHT_VH } from "@/lib/hero";
import { mono } from "@/lib/fonts";
import { tilt, useTilt } from "@/lib/tilt";

/*
  The hero: "whoami" types itself out, then thousands of particles burst from
  the caret into the name "sebastian". Scrolling swirls them into the photo,
  each particle coloured from the picture, and the real photo fades in under
  them. The mouse (or a finger) scatters the particles throughout, a tap
  sends a shockwave through them (and shatters the finished photo), and on
  a phone tilting it shifts the dots by depth.

  Drawn on a canvas in one requestAnimationFrame loop; all state lives in the
  effect, outside React.
*/

type RGB = [number, number, number];
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  // Targets: in the name, and in the photo.
  tx: number;
  ty: number;
  px: number;
  py: number;
  // Colours: from the gradient, and from the photo.
  tc: RGB;
  pc: RGB;
  // Random per particle, for the swirl and the shimmer.
  s1: number;
  s2: number;
};

const FONT = "Arial, Helvetica, sans-serif";
const STOPS: RGB[] = [
  [219, 39, 119],
  [99, 102, 241],
  [94, 234, 212],
];
// Where the name and the photo are centred, as a share of the screen height.
const CENTER_Y = 0.46;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const gradAt = (t: number): RGB => {
  t = clamp(t);
  const i = t < 0.5 ? 0 : 1;
  const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const [a, b] = [STOPS[i], STOPS[i + 1]];
  return [
    a[0] + (b[0] - a[0]) * u,
    a[1] + (b[1] - a[1]) * u,
    a[2] + (b[2] - a[2]) * u,
  ];
};

export function ParticleHero() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const bootRef = useRef<HTMLParagraphElement>(null);
  const cmdRef = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  useTilt();

  useEffect(() => {
    const hero = heroRef.current!;
    const cv = canvasRef.current!;
    const img = imgRef.current!;
    const boot = bootRef.current!;
    const cmd = cmdRef.current!;
    const caret = caretRef.current!;
    const caption = captionRef.current!;
    const cue = cueRef.current!;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let pStep = 4;
    let parts: Particle[] = [];
    let started = reduce;
    let frameId = 0;
    const timers: number[] = [];
    const mouse = { x: -9999, y: -9999 };
    const waves: { x: number; y: number; t: number }[] = [];
    let shatterAt = -1e9;

    const textTargets = (n: number): [number, number][] => {
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const c = off.getContext("2d")!;
      c.font = `700 100px ${FONT}`;
      const w100 = c.measureText("sebastian").width;
      const size = Math.min(((W * 0.88) / w100) * 100, H * 0.34);
      c.font = `700 ${size}px ${FONT}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#fff";
      c.fillText("sebastian", W / 2, H * CENTER_Y);
      const data = c.getImageData(0, 0, W, H).data;
      const pts: [number, number][] = [];
      for (let y = 0; y < H; y += 2)
        for (let x = 0; x < W; x += 2)
          if (data[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
      if (!pts.length) pts.push([W / 2, H / 2]);
      if (pts.length >= n) {
        // A random subset, so the dots don't line up in stripes.
        for (let i = pts.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pts[i], pts[j]] = [pts[j], pts[i]];
        }
        return pts.slice(0, n);
      }
      return Array.from({ length: n }, (_, i) => {
        const [x, y] = pts[i % pts.length];
        return [x + (Math.random() - 0.5) * 3, y + (Math.random() - 0.5) * 3];
      });
    };

    const photoTargets = () => {
      const h = Math.min(H * 0.62, (W * 0.86 * 4) / 3);
      const w = h * 0.75;
      const x0 = (W - w) / 2;
      const y0 = H * CENTER_Y - h / 2;
      Object.assign(img.style, {
        left: `${x0}px`,
        top: `${y0}px`,
        width: `${w}px`,
        height: `${h}px`,
      });
      const n = W < 600 ? 2600 : 4200;
      pStep = Math.sqrt((w * h) / n);
      const cols = Math.floor(w / pStep);
      const rows = Math.floor(h / pStep);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const c = off.getContext("2d")!;
      let data: Uint8ClampedArray | null = null;
      try {
        c.drawImage(img, 0, 0, cols, rows);
        data = c.getImageData(0, 0, cols, rows).data;
      } catch {
        data = null;
      }
      const pts: { x: number; y: number; c: RGB }[] = [];
      for (let r = 0; r < rows; r++)
        for (let q = 0; q < cols; q++) {
          const k = (r * cols + q) * 4;
          pts.push({
            x: x0 + (q + 0.5) * pStep,
            y: y0 + (r + 0.5) * pStep,
            c: data ? [data[k], data[k + 1], data[k + 2]] : gradAt(q / cols),
          });
        }
      return pts;
    };

    const build = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      const photo = photoTargets();
      const text = textTargets(photo.length);
      const old = parts;
      parts = photo.map((ph, i) => {
        const o = old[i];
        const [tx, ty] = text[i];
        return {
          x: o ? o.x : tx,
          y: o ? o.y : ty,
          vx: o ? o.vx : 0,
          vy: o ? o.vy : 0,
          tx,
          ty,
          px: ph.x,
          py: ph.y,
          tc: gradAt(tx / W),
          pc: ph.c,
          s1: o ? o.s1 : Math.random(),
          s2: o ? o.s2 : Math.random(),
        };
      });
    };

    // Every particle starts at the caret and explodes outward into the name.
    const burst = () => {
      const c = caret.getBoundingClientRect();
      const box = cv.getBoundingClientRect();
      const cx = c.left - box.left;
      const cy = c.top - box.top + c.height / 2;
      for (const p of parts) {
        const a = Math.random() * Math.PI * 2;
        const f = 8 + Math.random() * 40;
        p.x = cx;
        p.y = cy;
        p.vx = Math.cos(a) * f;
        p.vy = Math.sin(a) * f;
      }
      boot.style.opacity = "0";
      started = true;
      timers.push(window.setTimeout(() => (cue.style.opacity = "1"), 1200));
    };

    const intro = () => {
      if (reduce) {
        boot.style.opacity = "0";
        cue.style.opacity = "1";
        return;
      }
      const word = "whoami";
      let i = 0;
      const type = () => {
        cmd.textContent = word.slice(0, ++i);
        timers.push(
          i < word.length
            ? window.setTimeout(type, 110)
            : window.setTimeout(burst, 450),
        );
      };
      timers.push(window.setTimeout(type, 600));
    };

    const frame = (now: number) => {
      frameId = requestAnimationFrame(frame);
      const r = hero.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      if (p > 0.02) cue.style.opacity = "0";
      caption.style.opacity = String(clamp((p - 0.6) / 0.12));
      // 1 right after a tap, back to 0 as the dots settle into the photo again.
      const shatter = reduce ? 0 : 1 - ease(clamp((now - shatterAt) / 1600));
      const reveal = clamp((p - 0.72) / 0.18);
      img.style.opacity = String(reveal * (1 - shatter));
      if (r.bottom < 0 || !parts.length) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!started) return;

      // m: 0 = the name, 1 = the photo. k peaks mid-flight for the swirl.
      const m = ease(clamp((p - 0.06) / 0.48));
      const k = reduce ? 0 : Math.sin(Math.PI * m);
      const cx = W / 2;
      const cy = H * CENTER_Y;
      const spread = Math.min(W, H) * 0.45;
      const R = W < 600 ? 70 : 110;
      const size = 2.2 + (pStep * 0.82 - 2.2) * m;
      ctx.globalAlpha = Math.max(1 - reveal, shatter);

      for (const pt of parts) {
        let bx = pt.tx + (pt.px - pt.tx) * m;
        let by = pt.ty + (pt.py - pt.ty) * m;
        if (k > 0) {
          const ang = (pt.s1 - 0.5) * 3 * k;
          const dx = bx - cx;
          const dy = by - cy;
          const cs = Math.cos(ang);
          const sn = Math.sin(ang);
          const len = Math.hypot(dx, dy) || 1;
          bx = cx + dx * cs - dy * sn + (dx / len) * k * pt.s2 * spread;
          by = cy + dx * sn + dy * cs + (dy / len) * k * pt.s2 * spread;
        }
        if (!reduce) {
          bx += Math.sin(now * 0.0016 + pt.s1 * 40) * 1.4;
          by += Math.cos(now * 0.0013 + pt.s2 * 40) * 1.4;
          // Tilt: dots shift by depth, so the swarm reads as 3D.
          bx += tilt.x * 26 * (0.3 + pt.s2);
          by += tilt.y * 26 * (0.3 + pt.s2);
        }
        pt.vx += (bx - pt.x) * 0.07;
        pt.vy += (by - pt.y) * 0.07;
        const mx = pt.x - mouse.x;
        const my = pt.y - mouse.y;
        const d2 = mx * mx + my * my;
        if (d2 < R * R && !reduce) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 7;
          pt.vx += (mx / d) * f;
          pt.vy += (my / d) * f;
        }
        pt.vx *= 0.82;
        pt.vy *= 0.82;
        pt.x += pt.vx;
        pt.y += pt.vy;
        const [a, b] = [pt.tc, pt.pc];
        ctx.fillStyle = `rgb(${(a[0] + (b[0] - a[0]) * m) | 0},${(a[1] + (b[1] - a[1]) * m) | 0},${(a[2] + (b[2] - a[2]) * m) | 0})`;
        ctx.fillRect(pt.x - size / 2, pt.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      // Shockwave rings
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        const age = now - w.t;
        if (age > 900) {
          waves.splice(i, 1);
          continue;
        }
        const a = 1 - age / 900;
        const rr = (age * Math.max(W, H)) / 900;
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(219,39,119,${a})`;
        ctx.beginPath();
        ctx.arc(w.x, w.y, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(94,234,212,${a * 0.7})`;
        ctx.beginPath();
        ctx.arc(w.x, w.y, rr * 0.7, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = cv.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
    };
    const onPointerOut = (e: PointerEvent) => {
      if (!e.relatedTarget) mouse.x = mouse.y = -9999;
    };
    // A finger plows through the dots, scrolling or not.
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const b = cv.getBoundingClientRect();
      mouse.x = t.clientX - b.left;
      mouse.y = t.clientY - b.top;
    };
    const onTouchEnd = () => (mouse.x = mouse.y = -9999);
    // A tap or click sends a shockwave through the dots.
    const onClick = (e: MouseEvent) => {
      if (reduce || !started) return;
      const b = cv.getBoundingClientRect();
      const x = e.clientX - b.left;
      const y = e.clientY - b.top;
      const reach = Math.max(W, H) * 0.8;
      const power = W < 600 ? 30 : 42;
      for (const pt of parts) {
        const dx = pt.x - x;
        const dy = pt.y - y;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / reach) * power * (0.6 + pt.s2 * 0.8);
        pt.vx += (dx / d) * f;
        pt.vy += (dy / d) * f;
      }
      waves.push({ x, y, t: performance.now() });
      shatterAt = performance.now();
      navigator.vibrate?.(12);
    };
    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 150);
    };

    let ran = false;
    const go = () => {
      if (ran) return;
      ran = true;
      build();
      intro();
      frameId = requestAnimationFrame(frame);
    };
    if (img.complete && img.naturalWidth) go();
    else {
      img.addEventListener("load", go, { once: true });
      img.addEventListener("error", go, { once: true });
    }
    addEventListener("pointermove", onPointerMove);
    addEventListener("touchstart", onTouch, { passive: true });
    addEventListener("touchmove", onTouch, { passive: true });
    addEventListener("touchend", onTouchEnd);
    hero.addEventListener("click", onClick);
    document.addEventListener("pointerout", onPointerOut);
    addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      timers.forEach(clearTimeout);
      clearTimeout(resizeTimer);
      img.removeEventListener("load", go);
      img.removeEventListener("error", go);
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("touchstart", onTouch);
      removeEventListener("touchmove", onTouch);
      removeEventListener("touchend", onTouchEnd);
      hero.removeEventListener("click", onClick);
      document.removeEventListener("pointerout", onPointerOut);
      removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative"
      style={{ height: `${HERO_HEIGHT_VH}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <canvas
          ref={canvasRef}
          aria-hidden
          className="absolute inset-0 size-full"
        />
        <Image
          ref={imgRef}
          src="/images/me.jpg"
          alt="Sebastian Andersson wearing a hat, sunglasses, and has a frozen mustache."
          width={600}
          height={800}
          priority
          unoptimized
          className="pointer-events-none absolute rounded-2xl object-cover opacity-0"
        />
        <p
          ref={bootRef}
          className={`${mono.className} absolute top-[46%] left-1/2 m-0 -translate-1/2 whitespace-nowrap text-[#8b8b96] transition-opacity duration-400`}
        >
          <span className="text-teal-300">~</span>{" "}
          <span className="text-indigo-300">seb@östersund</span> %{" "}
          <span ref={cmdRef} />
          <span
            ref={caretRef}
            className="ml-px inline-block h-[1.15em] w-[0.55em] translate-y-[0.2em] animate-[blink_1.05s_steps(1)_infinite] bg-teal-300 motion-reduce:animate-none"
          />
        </p>
        <div
          ref={captionRef}
          className="absolute inset-x-0 bottom-[5vh] px-6 text-center opacity-0"
        >
          <h1 className="text-[clamp(22px,3vw,32px)] font-bold">
            Sebastian Andersson
          </h1>
          <p className={`${mono.className} mt-1.5 text-sm text-[#8b8b96]`}>
            full-stack developer · östersund, sweden
          </p>
        </div>
        <div
          ref={cueRef}
          className={`${mono.className} absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-xs text-gray-500 opacity-0 transition-opacity duration-600`}
        >
          <span>
            <span className="hidden [@media(pointer:coarse)]:inline">
              tap, tilt,{" "}
            </span>
            scroll
          </span>
          <span className="animate-bounce text-xl motion-reduce:animate-none">
            ↓
          </span>
        </div>
      </div>
    </section>
  );
}
