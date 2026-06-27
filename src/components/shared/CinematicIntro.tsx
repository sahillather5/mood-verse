"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface CinematicIntroProps {
  onComplete: () => void;
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [stage, setStage] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const addTimer = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  useEffect(() => {
    // If already seen this session, skip immediately
    if (sessionStorage.getItem("mv_intro_seen")) {
      onComplete();
      return;
    }

    // Stage timeline
    addTimer(() => setStage(1), 400);   // glitch text
    addTimer(() => setStage(2), 1600);  // orb
    addTimer(() => setStage(3), 2600);  // tagline
    addTimer(() => setStage(4), 3800);  // trigger exit slide
    addTimer(() => {
      sessionStorage.setItem("mv_intro_seen", "true");
      onComplete();
    }, 4400);

    return () => {
      timers.current.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stage 0 — pure black, render nothing visible
  if (stage === 0) {
    return (
      <div className="fixed inset-0 z-[9999] bg-black" />
    );
  }

  return (
    <motion.div
      key="cinematic-intro"
      className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center overflow-hidden"
      animate={stage === 4 ? { y: "-100%" } : { y: 0 }}
      transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
    >
      {/* ── Section A — Glitch text (stages 1–4) ── */}
      {stage >= 1 && (
        <div className="flex flex-col items-center gap-4">
          <p
            style={{
              fontFamily: "monospace",
              fontSize: "clamp(11px, 2vw, 14px)",
              letterSpacing: "0.4em",
              color: "#00ff88",
              animation: stage === 1 ? "mv-glitch 0.15s infinite" : "none",
            }}
          >
            INITIALIZING MOODVERSE...
          </p>

          {stage === 1 && (
            <motion.div
              className="h-px bg-white/10 rounded overflow-hidden"
              style={{ width: "192px" }}
            >
              <motion.div
                className="h-full rounded"
                style={{ backgroundColor: "#00ff88" }}
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.1, ease: "linear" }}
              />
            </motion.div>
          )}
        </div>
      )}

      {/* ── Section B — Orb (stages 2–4) ── */}
      {stage >= 2 && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mt-10"
          style={{
            width: "96px",
            height: "96px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, #a855f7 0%, #6366f1 50%, #0ea5e9 100%)",
            boxShadow:
              "0 0 60px rgba(168,85,247,0.6), 0 0 120px rgba(99,102,241,0.3)",
            animation: "mv-orb-pulse 1.5s ease-in-out infinite",
          }}
        />
      )}

      {/* ── Section C — MoodVerse title + tagline (stages 3–4) ── */}
      {stage >= 3 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-10 flex flex-col items-center gap-4 text-center px-8"
        >
          <p
            className="font-bold bg-clip-text text-transparent"
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontSize: "clamp(28px, 5vw, 40px)",
              backgroundImage: "linear-gradient(90deg, #a855f7, #22d3ee, #a855f7)",
              letterSpacing: "-0.02em",
            }}
          >
            MoodVerse
          </p>
          <p
            className="font-light text-white/80 leading-relaxed"
            style={{
              fontSize: "clamp(14px, 2.5vw, 18px)",
              maxWidth: "480px",
              letterSpacing: "0.02em",
            }}
          >
            A Place Where Every Emotion
            <br />
            Finds The Right Words
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
