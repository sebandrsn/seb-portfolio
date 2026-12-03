"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { FaLinkedin } from "react-icons/fa";
import { IoLogoGithub } from "react-icons/io";
import { MdEmail } from "react-icons/md";
import { EMAIL } from "@/data/contact";
import { HERO_HEIGHT_VH, TOPBAR_AT } from "@/lib/hero";

const LINKS = [
  {
    href: "https://github.com/sebandrsn",
    label: "GitHub profile",
    Icon: IoLogoGithub,
    external: true,
  },
  {
    href: "https://www.linkedin.com/in/sebastian-andersson-981641138",
    label: "LinkedIn profile",
    Icon: FaLinkedin,
    external: true,
  },
  { href: `mailto:${EMAIL}`, label: `Email ${EMAIL}`, Icon: MdEmail },
];

// Slides down once the hero's particles have landed as the photo. A thin
// gradient line along its bottom edge fills as you scroll the page.
export function TopBar() {
  const { scrollY, scrollYProgress } = useScroll();
  const [shown, setShown] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const heroScroll = ((HERO_HEIGHT_VH - 100) / 100) * window.innerHeight;
    setShown(y > heroScroll * TOPBAR_AT);
  });

  return (
    <header
      className={`fixed inset-x-0 top-0 z-10 flex items-center justify-between border-b border-[#1b1b1f] bg-black/60 px-[max(5vw,20px)] py-3 backdrop-blur-md transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] md:py-4 ${
        shown ? "translate-y-0" : "-translate-y-[110%]"
      }`}
    >
      <p className="bg-gradient-to-r from-pink-600 via-indigo-500 to-teal-300 bg-clip-text text-4xl leading-none font-bold text-transparent md:text-5xl lg:text-6xl">
        sebastian
      </p>
      <nav aria-label="Contact" className="flex md:gap-2">
        {LINKS.map(({ href, label, Icon, external }) => (
          <a
            key={href}
            href={href}
            aria-label={label}
            tabIndex={shown ? undefined : -1}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="grid size-12 place-items-center rounded-xl text-[#8b8b96] transition-colors hover:bg-[#16161a] hover:text-white focus-visible:bg-[#16161a] focus-visible:text-white focus-visible:outline-none md:size-18"
          >
            <Icon className="size-9 md:size-13" />
          </a>
        ))}
      </nav>
      <div className="absolute inset-x-0 -bottom-px h-0.5">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-pink-600 via-indigo-500 to-teal-300"
          style={{ scaleX: scrollYProgress }}
        />
      </div>
    </header>
  );
}
