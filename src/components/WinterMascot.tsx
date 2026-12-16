"use client";

import { motion } from "framer-motion";

export function WinterMascot({ size = 56 }: { size?: number }) {
  return (
    <motion.div
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      className="inline-flex items-center justify-center select-none"
      style={{ width: size, height: size }}
      aria-label="Hooty the Winter SAT Owl"
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm"
      >
        {/* Geometric Owl Body */}
        <path
          d="M40 8L56 18L64 38C64 56 54 68 40 68C26 68 16 56 16 38L24 18L40 8Z"
          fill="#111827"
        />
        {/* Star-shaped forehead crest */}
        <path
          d="M40 12L43 19L50 20L44.5 24.5L46 31.5L40 27.5L34 31.5L35.5 24.5L30 20L37 19L40 12Z"
          fill="#F59E0B"
        />
        {/* Eyes */}
        <circle cx="30" cy="36" r="7.5" fill="#FAF9F6" />
        <circle cx="50" cy="36" r="7.5" fill="#FAF9F6" />
        <circle cx="31" cy="36" r="3.5" fill="#111827" />
        <circle cx="49" cy="36" r="3.5" fill="#111827" />
        <circle cx="32" cy="34.5" r="1.2" fill="#FFFFFF" />
        <circle cx="50" cy="34.5" r="1.2" fill="#FFFFFF" />
        {/* Beak */}
        <path d="M37 41L43 41L40 46Z" fill="#D97706" />
        {/* Winter Scarf */}
        <rect x="20" y="49" width="40" height="9" rx="4.5" fill="#D97706" />
        <rect x="46" y="54" width="9" height="16" rx="4" fill="#F59E0B" />
        <line
          x1="24"
          y1="53.5"
          x2="56"
          y2="53.5"
          stroke="#FAF9F6"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
      </svg>
    </motion.div>
  );
}
