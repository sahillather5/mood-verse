"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { UseMoodMusicReturn } from "@/hooks/useMoodMusic";
import { getRandomDisclaimerLine } from "@/lib/music/saavnEngine";

type MusicControlProps = Pick<
  UseMoodMusicReturn,
  | "isPlaying"
  | "isMuted"
  | "toggle"
  | "volume"
  | "setVolume"
  | "track"
  | "currentJamendoTrack"
  | "currentSaavnTrack"
  | "isLoading"
  | "language"
  | "setLanguage"
>;

// ── Icons ──────────────────────────────────────────────────────────────────

function MusicNoteIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9 3v10.55A4 4 0 1 0 11 17V7h4V3H9Z" />
    </svg>
  );
}

function MutedIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9 3v10.55A4 4 0 1 0 11 17V7h4V3H9Z" opacity="0.35" />
      <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 5v14l11-7L8 5Z" />
    </svg>
  );
}

function PauseIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="6"  y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

// ── Component ──────────────────────────────────────────────────────────────

export function MusicControl({
  isPlaying,
  isMuted,
  toggle,
  volume,
  setVolume,
  track,
  currentJamendoTrack,
  currentSaavnTrack,
  isLoading,
  language,
  setLanguage,
}: MusicControlProps) {
  const [showVolume, setShowVolume]       = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [disclaimerText, setDisclaimerText] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  // ── Close volume slider on outside click ─────────────────────────────────
  useEffect(() => {
    if (!showVolume) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowVolume(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showVolume]);

  // ── Show disclaimer toast when switching to Hindi ─────────────────────────
  useEffect(() => {
    if (language === "hi") {
      setDisclaimerText(getRandomDisclaimerLine());
      setShowDisclaimer(true);
      const t = setTimeout(() => setShowDisclaimer(false), 5000);
      return () => clearTimeout(t);
    }
  }, [language]);

  // ── Label logic ───────────────────────────────────────────────────────────
  const labelLine1 = (() => {
    if (isMuted)             return "Music Off";
    if (isLoading)           return "Loading music...";
    if (currentSaavnTrack)   return currentSaavnTrack.name;
    if (currentJamendoTrack) return currentJamendoTrack.name;
    return track.label;
  })();

  const labelLine2 = !isMuted
    ? (currentSaavnTrack?.artist ?? currentJamendoTrack?.artist_name ?? null)
    : null;

  return (
    <motion.div
      ref={containerRef}
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
    >
      {/* ── Disclaimer toast (Hindi mode) ── */}
      <AnimatePresence>
        {showDisclaimer && (
          <motion.div
            key="disclaimer"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="max-w-[260px] rounded-2xl border border-orange-500/20 bg-black/90 backdrop-blur-md px-4 py-3 text-xs text-white/70 leading-relaxed whitespace-pre-line shadow-xl"
          >
            <p className="text-orange-400/80 text-[10px] uppercase tracking-widest mb-1.5">
              🎵 About Hindi Mode
            </p>
            {disclaimerText}
            <button
              onClick={() => setShowDisclaimer(false)}
              className="block mt-2 text-white/30 hover:text-white/60 text-[10px] transition-colors"
            >
              got it ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Volume slider ── */}
      <AnimatePresence>
        {showVolume && (
          <motion.div
            key="volume-slider"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-4 py-2 backdrop-blur-md"
          >
            <span className="text-xs text-white/50 select-none">Vol</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="h-1 w-24 cursor-pointer accent-white"
              aria-label="Music volume"
            />
            <span className="w-6 text-right text-xs text-white/50 select-none">
              {Math.round(volume * 100)}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main pill ── */}
      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-4 py-2.5 shadow-2xl shadow-black/40 backdrop-blur-md">

        {/* Music note icon — click to toggle volume slider */}
        <button
          type="button"
          onClick={() => setShowVolume((v) => !v)}
          className="flex-shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-none"
          aria-label="Toggle volume control"
          title="Volume"
        >
          {isMuted ? (
            <MutedIcon className="h-4 w-4 text-white/40" />
          ) : (
            <MusicNoteIcon className="h-4 w-4 text-white/70" />
          )}
        </button>

        {/* Track info */}
        <div className="flex flex-col min-w-0 max-w-[160px]">
          {!isMuted && (currentJamendoTrack || currentSaavnTrack) && (
            <span className="text-[9px] text-purple-400/80 uppercase tracking-widest leading-none mb-0.5 select-none">
              ♪ Now Playing
            </span>
          )}
          <span className="truncate text-xs font-medium text-white/70 select-none leading-none">
            {labelLine1}
          </span>
          {labelLine2 && (
            <span className="truncate text-[10px] text-white/40 select-none leading-none mt-0.5">
              {labelLine2}
            </span>
          )}
        </div>

        {/* BPM badge — only when no track loaded yet */}
        {!isMuted && !currentJamendoTrack && !currentSaavnTrack && !isLoading && (
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/40 select-none flex-shrink-0">
            {track.bpm} BPM
          </span>
        )}

        {/* Loading spinner */}
        {isLoading && !isMuted && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-3.5 h-3.5 border-2 border-white/20 border-t-white/60 rounded-full flex-shrink-0"
          />
        )}

        {/* Language toggle */}
        <button
          type="button"
          onClick={() => setLanguage(language === "en" ? "hi" : "en")}
          className="flex-shrink-0 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold transition-all hover:bg-white/15 focus-visible:outline-none"
          aria-label="Switch music language"
          title={language === "en" ? "Switch to Hindi/Punjabi" : "Switch to English"}
        >
          <motion.span
            key={language}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
            className={language === "en" ? "text-blue-300" : "text-orange-300"}
          >
            {language === "en" ? "EN" : "HI"}
          </motion.span>
        </button>

        {/* Play / Pause toggle */}
        <button
          type="button"
          onClick={toggle}
          className="ml-1 rounded-full bg-white/10 p-1.5 transition-colors duration-150 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 flex-shrink-0"
          aria-label={isMuted ? "Play music" : "Stop music"}
        >
          {isPlaying && !isMuted ? (
            <PauseIcon className="h-3.5 w-3.5 text-white" />
          ) : (
            <PlayIcon className="h-3.5 w-3.5 text-white" />
          )}
        </button>
      </div>
    </motion.div>
  );
}
