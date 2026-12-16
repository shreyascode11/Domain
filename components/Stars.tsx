"use client";

import { useEffect } from "react";
import { sound } from "@/lib/audio";
import { IconStar } from "./Icons";

/**
 * A row of three stars, `earned` of them lit. With `animate`, they stamp in
 * one by one (and chime, when `chime` is set).
 */
export function Stars({ earned, size = 28, animate = false, chime = false, delay = 0 }: { earned: number; size?: number; animate?: boolean; chime?: boolean; delay?: number }) {
  useEffect(() => {
    if (!chime) return;
    const timers = Array.from({ length: earned }, (_, i) => setTimeout(() => sound.star(i), delay + 120 + i * 260));
    return () => timers.forEach(clearTimeout);
  }, [chime, earned, delay]);

  return (
    <span className="inline-flex items-end gap-1" role="img" aria-label={`${earned} of 3 stars`}>
      {[0, 1, 2].map((i) => {
        const lit = i < earned;
        const big = i === 1;
        return (
          <span
            key={i}
            className={animate ? "star-in" : undefined}
            style={animate ? { animationDelay: `${delay + i * 260}ms` } : undefined}
          >
            <IconStar
              size={big ? size * 1.3 : size}
              className={lit ? "text-gold-300 drop-shadow-[0_3px_0_#7a3d00]" : "text-ink-700 drop-shadow-[0_2px_0_#0b0a1f]"}
            />
          </span>
        );
      })}
    </span>
  );
}
