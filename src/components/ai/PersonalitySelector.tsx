"use client";

import { motion } from "framer-motion";
import type { AiPersonality } from "@/lib/ai/personalities";
import { PERSONALITIES, PERSONALITY_EMOJIS, PERSONALITY_LABELS } from "@/lib/ai/personalities";

interface PersonalitySelectorProps {
  selected: AiPersonality;
  onSelect: (personality: AiPersonality) => void;
}

export function PersonalitySelector({ selected, onSelect }: PersonalitySelectorProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {PERSONALITIES.map((personality) => {
        const isActive = selected === personality;

        return (
          <button
            key={personality}
            type="button"
            onClick={() => onSelect(personality)}
            className={`relative overflow-hidden rounded-3xl border px-4 py-4 text-left transition-all duration-200 ${
              isActive
                ? "border-white bg-white/10 text-white shadow-lg shadow-white/5"
                : "border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:bg-white/10"
            }`}
          >
            {isActive ? (
              <motion.span
                layoutId="personality-tab"
                className="absolute inset-0 rounded-3xl bg-white/10"
              />
            ) : null}
            <div className="relative flex items-center gap-3">
              <span className="text-lg">{PERSONALITY_EMOJIS[personality]}</span>
              <span className="text-sm font-semibold">{PERSONALITY_LABELS[personality]}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
