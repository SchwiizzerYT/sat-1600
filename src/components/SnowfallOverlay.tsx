"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

export function SnowfallOverlay({ active }: { active: boolean }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 4.3) % 100}%`,
        delay: (i % 7) * 0.6,
        duration: 6 + (i % 5) * 1.4,
        size: 3 + (i % 4) * 1.5,
        opacity: 0.25 + (i % 4) * 0.12,
      })),
    []
  );

  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden"
      aria-hidden="true"
    >
      {flakes.map((flake) => (
        <motion.div
          key={flake.id}
          initial={{ y: -20, x: 0 }}
          animate={{
            y: ["0vh", "105vh"],
            x: [0, flake.id % 2 === 0 ? 18 : -18, 0],
          }}
          transition={{
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            position: "absolute",
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
          }}
          className="rounded-full bg-amber-500/40 shadow-[0_0_6px_rgba(245,158,11,0.35)]"
        />
      ))}
    </div>
  );
}
