"use client";

import { useEffect, useState } from "react";

const GLYPHS = "0123456789abcdefx#*";

/**
 * React Bits-inspired subtle cryptographic scramble effect.
 * Immediately renders the target text on SSR for zero hydration mismatch,
 * then runs a short, crisp scramble whenever `text` changes on the client.
 */
export function DecryptedText({
  text,
  className = "",
  speedMs = 26,
}: {
  text: string;
  className?: string;
  speedMs?: number;
}) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(text);
      return;
    }

    let iteration = 0;
    const step = Math.max(1, text.length / 10);
    const id = window.setInterval(() => {
      const revealed = Math.floor(iteration);
      const next = text
        .split("")
        .map((char, idx) => {
          if (char === " " || char === "·" || char === "$" || char === ".") {
            return char;
          }
          if (idx < revealed) return char;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");

      setDisplay(next);
      iteration += step;

      if (iteration >= text.length) {
        setDisplay(text);
        window.clearInterval(id);
      }
    }, speedMs);

    return () => window.clearInterval(id);
  }, [text, speedMs]);

  return <span className={className}>{display}</span>;
}
