"use client";

import { motion } from "framer-motion";
import type { Mood } from "@/types";
import type { MoodThemeConfig } from "@/lib/mood/themeEngine";
import { ParticleSystem } from "./ParticleSystem";

interface MoodHeroProps {
  mood: Mood;
  theme: MoodThemeConfig;
  greeting: string;
}

export function MoodHero({ mood, theme, greeting }: MoodHeroProps) {
  return (
    <section className="relative isolate overflow-hidden px-6 py-20 lg:py-28">
      <div className="absolute inset-0" style={{ background: theme.gradient }} />
      <div className="absolute inset-0 bg-black/20" />
      <ParticleSystem moodId={mood.id} className="absolute inset-0" />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="relative mx-auto max-w-5xl rounded-[2rem] border border-white/10 bg-white/10 p-10 shadow-[0_40px_120px_rgba(0,0,0,0.35)] backdrop-blur-3xl"
      >
        <div className="flex flex-col items-center justify-center gap-6 text-center">
          <div
            className="flex h-28 w-28 items-center justify-center rounded-full border-2"
            style={{ borderColor: theme.primary, backgroundColor: `${theme.primary}20`, color: theme.primary }}
          >
            <span className="text-6xl">{mood.emoji}</span>
          </div>

          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.3em] text-white/70">Experience</p>
            <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl">
              {mood.name}
            </h1>
            <p className="mx-auto max-w-3xl text-lg leading-8 text-white/80">{greeting}</p>
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-5 py-3 text-sm text-white/80">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.primary }} />
            <span>Theme: {mood.name} — {theme.particleStyle} particles</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
