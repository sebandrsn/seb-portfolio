"use client";
import { useEffect, useState } from "react";

export function TypewriterText() {
  const typingSpeed = 100;
  const erasingSpeed = 50;
  const pauseBeforeErase = 1000;
  const pauseBeforeTyping = 500;

  const [displayed, setDisplayed] = useState("");
  const [messageIndex, setMessageIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    const messages = [
      "Hello, I'm Sebastian 👋",
      "Full-stack dev. These days it's mostly Node.js and TypeScript.",
      "I build tools that put AI agents to work.",
      "Like factory: Linear issues in, reviewed pull requests out.",
      "Plan → implement → test → review → ship. Agents run the lanes, I approve.",
      "Less typing code, more designing the systems that write it.",
      "Years of C# and .NET taught me to build things that last.",
      "Building from Östersund, Sweden ❄️",
    ];

    let timeout: NodeJS.Timeout;

    if (isTyping) {
      if (displayed.length < messages[messageIndex].length) {
        timeout = setTimeout(() => {
          setDisplayed(messages[messageIndex].slice(0, displayed.length + 1));
        }, typingSpeed);
      } else {
        timeout = setTimeout(() => {
          setIsTyping(false);
        }, pauseBeforeErase);
      }
    } else if (displayed.length > 0) {
      timeout = setTimeout(() => {
        setDisplayed(messages[messageIndex].slice(0, displayed.length - 1));
      }, erasingSpeed);
    } else {
      timeout = setTimeout(() => {
        setMessageIndex((prev) => (prev + 1) % messages.length);
        setIsTyping(true);
      }, pauseBeforeTyping);
    }

    return () => clearTimeout(timeout);
  }, [displayed, isTyping, messageIndex]);

  return (
    <div className="whitespace-pre-wrap">
      {displayed}
      <span
        aria-hidden
        className="ml-px inline-block h-[1.15em] w-[0.55em] translate-y-[0.2em] animate-[blink_1.05s_steps(1)_infinite] bg-teal-300 motion-reduce:animate-none"
      />
    </div>
  );
}
