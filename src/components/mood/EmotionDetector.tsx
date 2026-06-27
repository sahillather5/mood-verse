"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface EmotionDetectorProps {
  onMoodDetected: (moodId: string) => void;
}

interface DetectionResult {
  primaryMood: string;
  confidence: number;
  breakdown: Record<string, number>;
  summary: string;
}

const MOOD_EMOJIS: Record<string, string> = {
  happy: "😊",
  birthday: "🥳",
  love: "❤️",
  friendship: "🤝",
  motivation: "💪",
  sigma: "😎",
  sad: "😔",
  lonely: "🌧️",
  heartbroken: "💔",
  stressed: "😰",
  angry: "😤",
  confused: "🤔",
  achievement: "🏆",
};

const MOOD_NAMES: Record<string, string> = {
  happy: "Happy",
  birthday: "Birthday",
  love: "Love",
  friendship: "Friendship",
  motivation: "Motivated",
  sigma: "Sigma",
  sad: "Sad",
  lonely: "Lonely",
  heartbroken: "Heartbroken",
  stressed: "Stressed",
  angry: "Angry",
  confused: "Confused",
  achievement: "Achievement",
};

export function EmotionDetector({ onMoodDetected }: EmotionDetectorProps) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "detecting" | "result" | "error">("idle");
  const [result, setResult] = useState<DetectionResult | null>(null);

  const handleDetect = async () => {
    if (text.trim().length < 3) return;

    setStatus("detecting");

    try {
      const res = await fetch("/api/ai/detect-mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        return;
      }

      setResult(data as DetectionResult);
      setStatus("result");
    } catch {
      setStatus("error");
    }
  };

  const handleReset = () => {
    setStatus("idle");
    setResult(null);
    setText("");
  };

  // ── Input / Detecting view ─────────────────────────────────────────────
  if (status === "idle" || status === "detecting") {
    return (
      <div className="w-full">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur-3xl">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's on your mind right now? Write freely..."
            rows={5}
            maxLength={500}
            disabled={status === "detecting"}
            className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 p-5 text-white placeholder-white/30 text-base leading-relaxed focus:outline-none focus:border-purple-500/50 transition-colors"
          />

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-white/30">{text.length} / 500</span>

            <button
              type="button"
              onClick={handleDetect}
              disabled={text.trim().length < 3 || status === "detecting"}
              className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-200 ${
                text.trim().length < 3 || status === "detecting"
                  ? "bg-white/5 text-white/20 cursor-not-allowed"
                  : "bg-purple-500 hover:bg-purple-400 text-white"
              }`}
            >
              {status === "detecting" ? (
                <>
                  Detecting
                  <span className="inline-flex gap-1 ml-2">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={{ opacity: [0.2, 1, 0.2] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                        className="w-1 h-1 rounded-full bg-white inline-block"
                      />
                    ))}
                  </span>
                </>
              ) : (
                "Detect My Mood →"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Error view ─────────────────────────────────────────────────────────
  if (status === "error") {
    return (
      <div className="w-full">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur-3xl space-y-6">
          <p className="text-white/70 text-base text-center">
            Something went wrong. Please try again.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="w-full py-3 rounded-2xl border border-white/10 text-white/50 hover:text-white hover:border-white/20 text-sm transition-all duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ── Result view ────────────────────────────────────────────────────────
  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur-3xl space-y-6"
          >
            {/* 1. Detected mood */}
            <div className="text-center">
              <p className="text-6xl">{MOOD_EMOJIS[result.primaryMood] ?? "✦"}</p>
              <p className="text-2xl font-bold text-white mt-2">
                {MOOD_NAMES[result.primaryMood] ?? result.primaryMood}
              </p>
              <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {result.confidence}% confident
              </span>
            </div>

            {/* 2. Summary */}
            <p className="text-white/70 text-base leading-relaxed text-center italic">
              &ldquo;{result.summary}&rdquo;
            </p>

            {/* 3. Breakdown bars */}
            <div>
              <p className="text-xs uppercase tracking-widest text-white/40 mb-3">
                Emotion Breakdown
              </p>
              <div className="space-y-3">
                {Object.entries(result.breakdown)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 3)
                  .map(([moodKey, value], index) => (
                    <div key={moodKey}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-white/70">
                          {MOOD_EMOJIS[moodKey] ?? "✦"} {MOOD_NAMES[moodKey] ?? moodKey}
                        </span>
                        <span className="text-sm text-white/40">{value}%</span>
                      </div>
                      <div className="w-full bg-white/5 h-1.5 rounded-full">
                        <motion.div
                          className="h-full rounded-full bg-purple-400/60"
                          initial={{ width: 0 }}
                          animate={{ width: `${value}%` }}
                          transition={{ duration: 0.8, delay: index * 0.1 }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* 4. Action buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => onMoodDetected(result.primaryMood)}
                className="w-full py-4 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white font-medium transition-all duration-200"
              >
                Enter This Experience
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="w-full py-3 rounded-2xl border border-white/10 text-white/50 hover:text-white hover:border-white/20 text-sm transition-all duration-200"
              >
                Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
