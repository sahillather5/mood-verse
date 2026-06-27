"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { StoryCard } from "@/constants/storyCards";
import type { MoodThemeConfig } from "@/lib/mood/themeEngine";

interface StoryChapterProps {
  cards: StoryCard[];
  moodId: string;
  theme: MoodThemeConfig;
}

function toRoman(n: number): string {
  const romans = ["I", "II", "III", "IV"];
  return romans[n] ?? String(n + 1);
}

export function StoryChapter({ cards, moodId, theme }: StoryChapterProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection]       = useState(1);
  const [isHovered, setIsHovered]       = useState(false);
  const [progressKey, setProgressKey]   = useState(0);

  // Reset to first chapter whenever the mood changes
  useEffect(() => {
    setCurrentIndex(0);
    setDirection(1);
    setProgressKey((k) => k + 1);
  }, [moodId]);

  const goNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setDirection(1);
      setCurrentIndex((i) => i + 1);
      setProgressKey((k) => k + 1);
    }
  }, [currentIndex, cards.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((i) => i - 1);
      setProgressKey((k) => k + 1);
    }
  }, [currentIndex]);

  // Auto-advance every 8 s unless hovered or on the last chapter
  useEffect(() => {
    if (isHovered || currentIndex === cards.length - 1) return;
    const id = setInterval(goNext, 8000);
    return () => clearInterval(id);
  }, [currentIndex, isHovered, progressKey, goNext, cards.length]);

  const isFirst     = currentIndex === 0;
  const isLast      = currentIndex === cards.length - 1;
  const card        = cards[currentIndex];
  const isAnimating = !isHovered && !isLast;

  return (
    <div
      className="rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur-3xl shadow-2xl shadow-black/30 min-h-[380px] flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ── Top row ── */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-xs uppercase tracking-widest text-white/50">
          Chapter {currentIndex + 1} of {cards.length}
        </span>
        {isHovered && !isLast && (
          <span className="text-xs text-white/40">⏸</span>
        )}
      </div>

      {/* ── Animated chapter content ── */}
      <div className="flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="relative text-center w-full py-8"
          >
            {/* ── Decorative oversized background numeral ── */}
            <span
              className="absolute inset-0 flex items-center justify-center text-[120px] md:text-[160px] font-black select-none pointer-events-none leading-none"
              style={{ color: theme.primary, opacity: 0.06 }}
              aria-hidden="true"
            >
              {toRoman(currentIndex)}
            </span>

            {/* ── Roman numeral label ── */}
            <p
              className="relative text-base uppercase tracking-[0.5em] mb-6"
              style={{ color: theme.primary }}
            >
              {toRoman(currentIndex)}
            </p>

            {/* ── Decorative line ── */}
            <div
              className="w-12 h-px mx-auto mb-4"
              style={{ backgroundColor: theme.primary, opacity: 0.6 }}
            />

            {/* ── Chapter title ── */}
            <h3 className="relative text-2xl md:text-3xl font-bold text-white">
              {card?.title}
            </h3>

            {/* ── Chapter description ── */}
            <p className="relative text-base md:text-lg text-white/70 leading-relaxed mt-4 max-w-2xl mx-auto">
              {card?.description}
            </p>

            {/* ── Decorative ✦ below description (non-last chapters only) ── */}
            {!isLast && (
              <p
                className="relative mt-6 text-sm select-none"
                style={{ color: theme.primary }}
                aria-hidden="true"
              >
                ✦
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Bottom controls ── */}
      <div className="flex items-center justify-between mt-8">
        {/* Previous */}
        <button
          type="button"
          onClick={() => { goPrev(); }}
          disabled={isFirst}
          className="border border-white/20 rounded-full px-5 py-2 text-sm text-white/70 transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        {/* Dot indicators */}
        <div className="flex items-center gap-2">
          {cards.map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-300"
              style={{
                width:           i === currentIndex ? 24 : 8,
                height:          8,
                backgroundColor: i === currentIndex
                  ? theme.primary
                  : "rgba(255,255,255,0.3)",
              }}
            />
          ))}
        </div>

        {/* Next / Final Chapter */}
        {isLast ? (
          <span className="text-white/40 text-sm">Final Chapter</span>
        ) : (
          <button
            type="button"
            onClick={() => { goNext(); }}
            disabled={isLast}
            className="border border-white/20 rounded-full px-5 py-2 text-sm text-white/70 transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Next
          </button>
        )}
      </div>

      {/* ── Progress bar ── */}
      <div className="w-full h-0.5 bg-white/10 rounded-full mt-6 overflow-hidden">
        <div
          key={`${progressKey}-${currentIndex}`}
          className="h-full rounded-full"
          style={{
            backgroundColor:        theme.primary,
            animationName:          isAnimating ? "story-progress-fill" : "none",
            animationDuration:      "8s",
            animationTimingFunction: "linear",
            animationFillMode:      "forwards",
            animationPlayState:     isHovered ? "paused" : "running",
            width:                  isAnimating ? undefined : isLast ? "100%" : "0%",
          }}
        />
      </div>

      {/* Scoped keyframe — no extra deps */}
      <style>{`
        @keyframes story-progress-fill {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  );
}
