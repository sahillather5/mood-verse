"use client";

import { motion } from "framer-motion";
import type { Mood } from "@/types";

interface MoodCardProps {
  mood: Mood;
  onSelect: (moodId: Mood["id"]) => void;
}

export function MoodCard({ mood, onSelect }: MoodCardProps) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.05, boxShadow: `0 0 18px ${mood.colors.glow}` }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      onClick={() => onSelect(mood.id)}
      style={{
        borderColor: mood.color,
        backgroundColor: "rgba(255,255,255,0.06)",
      }}
      className="group relative aspect-square w-full max-w-[110px] overflow-hidden rounded-3xl border p-3 text-center backdrop-blur-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/20"
    >
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-2">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
          style={{
            backgroundColor: `${mood.color}20`,
            color: mood.color,
          }}
        >
          {mood.emoji}
        </div>

        <span className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-white">
          {mood.name}
        </span>
      </div>
    </motion.button>
  );
}
