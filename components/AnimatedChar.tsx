import { motion, MotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { externalLinkProps } from "@/lib/links";

interface AnimatedCharProps {
  char: string;
  scrollY: MotionValue<number>;
  url?: string;
}

export default function AnimatedChar({
  char,
  scrollY,
  url,
}: Readonly<AnimatedCharProps>) {
  const [randomOffset] = useState(() => Math.random() * 200);
  const charOpacity = useTransform(
    scrollY,
    [randomOffset, randomOffset + 200],
    [1, 0],
  );

  return (
    <motion.span style={{ opacity: charOpacity }}>
      {url ? (
        <Link href={url} {...externalLinkProps(url)}>
          {char}
        </Link>
      ) : (
        char
      )}
    </motion.span>
  );
}
