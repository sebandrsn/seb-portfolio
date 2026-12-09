"use client";

import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type TouchEvent,
  type ReactNode,
} from "react";
import type { IconType } from "react-icons";
import {
  TbBike,
  TbCamper,
  TbDeviceGamepad2,
  TbSnowflake,
  TbTool,
} from "react-icons/tb";
import { EMAIL } from "@/data/contact";
import {
  BIO,
  BIO_HIGHLIGHTS,
  HOBBIES,
  JOB,
  MARQUEE,
  STATS,
} from "@/data/about";
import { mono } from "@/lib/fonts";
import { tilt, useTilt, useTiltValues } from "@/lib/tilt";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ACCENTS = ["#db2777", "#6366f1", "#5eead4"];
const GRADIENT_TEXT =
  "bg-gradient-to-r from-pink-600 via-indigo-500 to-teal-300 bg-clip-text text-transparent";
const HOBBY_ICONS: Record<(typeof HOBBIES)[number]["id"], IconType> = {
  snow: TbSnowflake,
  bike: TbBike,
  tools: TbTool,
  gaming: TbDeviceGamepad2,
  camper: TbCamper,
};

// Room for the fixed top bar.
const HEADER_SPACE = "pt-24 md:pt-28 lg:pt-32";

export function About() {
  return (
    <div className="relative">
      <Bio />
      <Marquee />
      <NowCard />
      <Hobbies />
      {STATS.length > 0 && <Stats />}
      <Outro />
    </div>
  );
}

function Prompt({ command }: { command: string }) {
  return (
    <p className={`${mono.className} text-sm text-[#8b8b96] md:text-base`}>
      <span className="text-teal-300">~</span>{" "}
      <span className="text-indigo-300">seb@östersund</span> % {command}
    </p>
  );
}

/* Bio: pinned while its words light up one by one as you scroll. */

function Bio() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const words = BIO.split(" ");

  // Coloured light drifting behind the text.
  const blobA = useTransform(scrollYProgress, [0, 1], ["-20%", "40%"]);
  const blobB = useTransform(scrollYProgress, [0, 1], ["30%", "-30%"]);
  const blobC = useTransform(scrollYProgress, [0, 1], [0.15, 0.5]);
  const lean = useTiltValues(60);

  return (
    <section
      ref={ref}
      className="relative h-[260vh]"
      aria-labelledby="about-heading"
    >
      <h2 id="about-heading" className="sr-only">
        About Sebastian
      </h2>
      <div
        className={`sticky top-0 flex h-screen items-center overflow-hidden px-6 md:px-16 ${HEADER_SPACE}`}
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ x: lean.x, y: lean.y }}
        >
          <motion.div
            className="absolute top-1/4 left-0 size-[60vmax] rounded-full bg-pink-600/20 blur-[120px]"
            style={{ x: blobA }}
          />
          <motion.div
            className="absolute right-0 bottom-0 size-[50vmax] rounded-full bg-indigo-500/25 blur-[120px]"
            style={{ x: blobB }}
          />
          <motion.div
            className="absolute top-0 right-1/4 size-[30vmax] rounded-full bg-teal-300/20 blur-[100px]"
            style={{ opacity: blobC }}
          />
        </motion.div>
        <div className="relative mx-auto max-w-6xl">
          <Prompt command="cat about.md" />
          <p className="mt-6 flex flex-wrap text-3xl leading-[1.15] font-bold md:text-5xl lg:text-6xl">
            {words.map((word, i) => (
              <Word
                key={i}
                progress={scrollYProgress}
                range={[
                  (i / words.length) * 0.85,
                  ((i + 1) / words.length) * 0.85,
                ]}
                highlight={BIO_HIGHLIGHTS.includes(word)}
              >
                {word}
              </Word>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

function Word({
  children,
  progress,
  range,
  highlight,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  highlight: boolean;
}) {
  const opacity = useTransform(progress, range, [0.1, 1]);
  const y = useTransform(progress, range, [14, 0]);
  const blur = useTransform(progress, range, [6, 0]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  return (
    <motion.span
      className={`mr-[0.25em] inline-block ${highlight ? GRADIENT_TEXT : ""}`}
      style={{ opacity, y, filter }}
    >
      {children}
    </motion.span>
  );
}

/* Marquee: two rows of huge type pulled in opposite directions by the scroll,
   leaning into it the faster you scroll. */

function Marquee() {
  const ref = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // Each row travels 30% of its width while the section crosses the screen.
  const forward = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const backward = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]);
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 50,
    stiffness: 400,
  });
  const skewX = useTransform(velocity, [-2000, 2000], [12, -12], {
    clamp: true,
  });
  // Four copies, so the row covers the screen at both ends of its travel.
  // Words are chained with && like shell commands.
  const text = [...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map(
    (word, i) => (
      <span key={i}>
        {word}
        <span
          className={`${mono.className} mx-[0.3em] align-middle text-[0.55em]`}
        >
          &amp;&amp;
        </span>
      </span>
    ),
  );

  return (
    <section
      ref={ref}
      aria-hidden
      className="relative overflow-hidden py-16 text-[16vw] leading-[0.95] font-bold whitespace-nowrap select-none md:text-[11vw]"
    >
      <motion.div style={{ x: forward, skewX }} className="w-max">
        {/* A faint fill, not just a hairline: thin outlines vanish at speed. */}
        <span className="text-white/[0.09] [-webkit-text-stroke:1.5px_rgba(255,255,255,0.3)]">
          {text}
        </span>
      </motion.div>
      <motion.div style={{ x: backward, skewX }} className="w-max">
        <span className={GRADIENT_TEXT}>{text}</span>
      </motion.div>
    </section>
  );
}

/* AI card: swings up into place as it arrives, then the page pins while its
   contents come in one by one. Tilts toward the pointer and carries a
   spinning gradient border. */

function NowCard() {
  const ref = useRef<HTMLElement>(null);
  // While the section's top travels up the screen: the card swings in.
  const { scrollYProgress: arrive } = useScroll({
    target: ref,
    offset: ["start end", "start start"],
  });
  // While the section is pinned: the contents come in.
  const { scrollYProgress: pinned } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const scale = useTransform(arrive, [0, 1], [0.8, 1]);
  const enterTilt = useTransform(arrive, [0, 1], [35, 0]);
  const opacity = useTransform(arrive, [0, 0.5], [0, 1]);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const tiltX = useSpring(0, { stiffness: 150, damping: 15 });
  const tiltY = useSpring(0, { stiffness: 150, damping: 15 });
  const cardRef = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${px}px ${py}px, rgba(99, 102, 241, 0.22), transparent 65%)`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    hovered.current = true;
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    px.set(x);
    py.set(y);
    // Up to 8deg either way, leaning toward the pointer.
    tiltX.set((0.5 - y / box.height) * 16);
    tiltY.set((x / box.width - 0.5) * 16);
  };
  const onLeave = () => {
    hovered.current = false;
    tiltX.set(0);
    tiltY.set(0);
  };
  // On a phone the card follows the tilt, and the spotlight slides with it.
  useTilt();
  useAnimationFrame(() => {
    const card = cardRef.current;
    if (!tilt.on || hovered.current || !card) return;
    tiltX.set(-tilt.y * 12);
    tiltY.set(tilt.x * 12);
    px.set(card.offsetWidth * (0.5 + tilt.x * 0.45));
    py.set(card.offsetHeight * (0.5 + tilt.y * 0.45));
  });

  // Shares of the pinned scroll at which each part comes in; the last ~30%
  // holds the finished card before the page moves on.
  const titleWords = JOB.title.split(" ");
  const titleAt = (i: number): [number, number] => [
    0.06 + i * 0.05,
    0.16 + i * 0.05,
  ];
  const textAt: [number, number] = [0.3, 0.45];
  const tagAt = (i: number): [number, number] => [
    0.45 + i * 0.05,
    0.53 + i * 0.05,
  ];

  return (
    <section ref={ref} className="relative h-[260vh]">
      <div
        className={`sticky top-0 flex h-screen items-center px-6 md:px-16 ${HEADER_SPACE}`}
      >
        <div className="mx-auto w-full max-w-6xl">
          <Prompt command="cat now.md" />
          <motion.div
            className="mt-6"
            style={{
              transformPerspective: 1400,
              scale,
              rotateX: enterTilt,
              opacity,
              transformOrigin: "50% 100%",
            }}
          >
            <motion.div
              ref={cardRef}
              onPointerMove={onMove}
              onPointerLeave={onLeave}
              className="relative overflow-hidden rounded-3xl p-px"
              style={{
                transformPerspective: 1000,
                rotateX: tiltX,
                rotateY: tiltY,
              }}
            >
              <div className="absolute top-1/2 left-1/2 aspect-square w-[250%] -translate-1/2 animate-[spin_7s_linear_infinite] bg-[conic-gradient(from_0deg,#db2777,#6366f1,#5eead4,transparent_75%,#db2777)] motion-reduce:animate-none" />
              <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-[#0a0a0d] p-7 md:p-14">
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{ background: spotlight }}
                />
                <div className="relative">
                  <Reveal
                    progress={pinned}
                    range={[0, 0.08]}
                    className="flex items-center gap-2.5"
                  >
                    <span className="relative flex size-2.5">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal-300 opacity-75 motion-reduce:animate-none" />
                      <span className="relative size-2.5 rounded-full bg-teal-300" />
                    </span>
                    <span className={`${mono.className} text-sm text-teal-300`}>
                      right now
                    </span>
                  </Reveal>
                  <h2 className="mt-5 text-4xl leading-none font-bold md:text-7xl">
                    {titleWords.map((word, i) => (
                      <Fragment key={i}>
                        {i > 0 && " "}
                        <Reveal
                          as="span"
                          progress={pinned}
                          range={titleAt(i)}
                          className="inline-block"
                        >
                          {word}
                        </Reveal>
                      </Fragment>
                    ))}
                  </h2>
                  <Reveal progress={pinned} range={textAt}>
                    <p
                      className={`${mono.className} mt-4 text-[#8b8b96] md:text-lg`}
                    >
                      {JOB.role}
                    </p>
                    <p className="mt-6 max-w-2xl text-base text-gray-400 md:mt-8 md:text-xl">
                      {JOB.description}
                    </p>
                  </Reveal>
                  <ul className="mt-6 flex flex-wrap gap-2 md:mt-8">
                    {JOB.tags.map((tag, i) => (
                      <Reveal
                        key={tag}
                        as="li"
                        progress={pinned}
                        range={tagAt(i)}
                        className={`${mono.className} rounded-full border border-[#303036] px-3 py-1 text-sm text-[#c7c7d1]`}
                      >
                        {tag}
                      </Reveal>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Fades up out of a slight blur while progress crosses range.
function Reveal({
  progress,
  range,
  as = "div",
  className,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  as?: "div" | "span" | "li";
  className?: string;
  children: ReactNode;
}) {
  const opacity = useTransform(progress, range, [0, 1]);
  const y = useTransform(progress, range, [24, 0]);
  const blur = useTransform(progress, range, [8, 0]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  const Tag = motion[as];
  return (
    <Tag className={className} style={{ opacity, y, filter }}>
      {children}
    </Tag>
  );
}

/* Hobbies: the page pins and the cards slide past sideways. */

function Hobbies() {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const distance = useMotionValue(0);
  const x = useTransform(
    [scrollYProgress, distance],
    ([p, d]: number[]) => -p * d,
  );
  const lean = useTiltValues(30);
  const iconShift = useTransform(
    [scrollYProgress, lean.x],
    ([p, t]: number[]) => 80 - 160 * p + t,
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () =>
      distance.set(Math.max(0, track.scrollWidth - window.innerWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [distance]);

  return (
    <section
      ref={ref}
      className="relative h-[400vh]"
      aria-labelledby="hobbies-heading"
    >
      <h2 id="hobbies-heading" className="sr-only">
        Hobbies
      </h2>
      <div
        className={`sticky top-0 flex h-screen flex-col justify-center overflow-hidden ${HEADER_SPACE}`}
      >
        <div className="px-6 md:px-16">
          <Prompt command="ls ~/hobbies" />
        </div>
        <motion.div
          ref={trackRef}
          className="mt-6 flex w-max gap-5 px-6 md:gap-8 md:px-16"
          style={{ x }}
        >
          {HOBBIES.map((hobby, i) => {
            const Icon = HOBBY_ICONS[hobby.id];
            const accent = ACCENTS[i % ACCENTS.length];
            return (
              <article
                key={hobby.id}
                className="relative flex h-[55vh] w-[78vw] shrink-0 flex-col justify-end overflow-hidden rounded-3xl border border-[#26262c] bg-[#0d0d11] p-7 md:h-[60vh] md:w-[42vw] md:p-10 lg:w-[30vw]"
              >
                <div
                  aria-hidden
                  className="absolute -top-1/4 -right-1/4 size-[80%] rounded-full opacity-40 blur-[80px]"
                  style={{ background: accent }}
                />
                <motion.div
                  aria-hidden
                  className="absolute top-8 right-6 text-[9rem] md:text-[12rem]"
                  style={{ x: iconShift, y: lean.y, color: accent }}
                >
                  <Icon />
                </motion.div>
                <h3 className="relative text-4xl font-bold md:text-6xl">
                  {hobby.title}
                </h3>
                <p className="relative mt-3 text-gray-400 md:text-lg">
                  {hobby.text}
                </p>
              </article>
            );
          })}
        </motion.div>
        <div className="mx-6 mt-10 h-1 overflow-hidden rounded-full bg-[#1b1b1f] md:mx-16">
          <motion.div
            className="h-full origin-left bg-gradient-to-r from-pink-600 via-indigo-500 to-teal-300"
            style={{ scaleX: scrollYProgress }}
          />
        </div>
      </div>
    </section>
  );
}

/* Stats: numbers count up the first time they scroll into view. */

function Stats() {
  return (
    <section className="relative px-6 py-24 md:px-16 md:py-40">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4">
        {STATS.map((stat, i) => (
          <Stat key={stat.label} {...stat} delay={i * 0.12} />
        ))}
      </div>
    </section>
  );
}

function Stat({
  value,
  suffix,
  label,
  delay,
}: {
  value: number;
  suffix: string;
  label: string;
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, delay]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        className={`text-6xl font-bold tabular-nums md:text-8xl ${GRADIENT_TEXT}`}
      >
        {shown}
        {suffix}
      </div>
      <div className={`${mono.className} mt-2 text-sm text-[#8b8b96]`}>
        {label}
      </div>
    </motion.div>
  );
}

/* Outro: a spotlight lights the text in a slowly flowing gradient and leaves
   the rest dark. On its own it sweeps back and forth like a wave; with the
   mouse or a finger on the text it follows that, and glides back when it
   leaves. Tilting a phone pushes it around too. */

function Outro() {
  const boxRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const radius = useMotionValue(300);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  // Wave phase offsets, so the wave can pick up wherever the mouse left the light.
  const phase = useRef({ x: 0, y: 0, t: 0 });
  const reduce = useReducedMotion();
  useTilt();
  const mask = useMotionTemplate`radial-gradient(circle ${radius}px at ${mx}px ${my}px, black 25%, transparent 70%)`;

  useAnimationFrame((t) => {
    phase.current.t = t;
    const box = boxRef.current;
    if (!box) return;
    const w = box.offsetWidth;
    const h = box.offsetHeight;
    let x: number, y: number, r: number;
    if (pointer.current) {
      ({ x, y } = pointer.current);
      r = window.innerWidth * 0.22;
    } else {
      const wave = reduce
        ? 0.5
        : (Math.sin(t / 2600 + phase.current.x) + 1) / 2;
      x = w * (0.05 + 0.9 * wave);
      y =
        h * (0.5 + (reduce ? 0 : 0.25 * Math.sin(t / 1700 + phase.current.y)));
      r = window.innerWidth * 0.3;
      // Tilting the phone pushes the light around too.
      x += tilt.x * w * 0.35;
      y += tilt.y * h * 0.4;
    }
    // Ease toward the target, so switching between wave and mouse glides.
    mx.set(mx.get() + (x - mx.get()) * 0.08);
    my.set(my.get() + (y - my.get()) * 0.08);
    radius.set(radius.get() + (r - radius.get()) * 0.08);
  });

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !boxRef.current) return;
    const box = boxRef.current.getBoundingClientRect();
    pointer.current = { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  // On a phone a finger on the text drags the light.
  const onTouch = (e: TouchEvent<HTMLElement>) => {
    const t = e.touches[0];
    if (!t || !boxRef.current) return;
    const box = boxRef.current.getBoundingClientRect();
    pointer.current = { x: t.clientX - box.left, y: t.clientY - box.top };
  };
  const release = () => {
    pointer.current = null;
    const box = boxRef.current;
    if (!box) return;
    // Start the wave from where the light is now: solve the wave for the
    // light's current position.
    const t = phase.current.t;
    const sx = clamp((mx.get() / box.offsetWidth - 0.05) / 0.9) * 2 - 1;
    const sy = Math.max(
      -1,
      Math.min(1, (my.get() / box.offsetHeight - 0.5) / 0.25),
    );
    phase.current.x = Math.asin(sx) - t / 2600;
    phase.current.y = Math.asin(sy) - t / 1700;
  };

  return (
    <section
      className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center"
      aria-labelledby="contact-heading"
    >
      <h2 id="contact-heading" className="sr-only">
        Contact
      </h2>
      <div
        ref={boxRef}
        onPointerMove={onMove}
        onPointerLeave={(e) => e.pointerType === "mouse" && release()}
        onTouchStart={onTouch}
        onTouchMove={onTouch}
        onTouchEnd={release}
        className="relative text-[17vw] leading-[0.9] font-bold tracking-tight md:text-[13vw]"
      >
        <span className="text-[#16161a]">get in touch.</span>
        <motion.span
          aria-hidden
          className="absolute inset-0 animate-[spectrum_10s_linear_infinite] bg-[linear-gradient(90deg,#db2777,#6366f1,#5eead4,#6366f1,#db2777)] bg-[length:50vw_100%] bg-clip-text bg-repeat-x text-transparent motion-reduce:animate-none"
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        >
          get in touch.
        </motion.span>
      </div>
      <a
        href={`mailto:${EMAIL}`}
        className={`${mono.className} group mt-12 inline-flex items-center gap-3 rounded-full border border-[#303036] px-6 py-3 text-[#e7e7ea] transition-colors hover:border-indigo-500`}
      >
        email me
        <span className="transition-transform group-hover:translate-x-1">
          →
        </span>
      </a>
      <p className={`${mono.className} mt-4 text-sm text-[#8b8b96]`}>{EMAIL}</p>
    </section>
  );
}
