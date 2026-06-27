"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { getLetterByToken, markLetterOpened } from "@/lib/supabase/futureLetters";
import type { FutureLetter } from "@/lib/supabase/futureLetters";
import { getMoodTheme } from "@/lib/mood/themeEngine";
import Link from "next/link";

// Mood emoji lookup — kept local to avoid cross-file coupling
const MOOD_EMOJIS: Record<string, string> = {
  happy:       "😊",
  birthday:    "🥳",
  love:        "❤️",
  friendship:  "🤝",
  motivation:  "💪",
  sigma:       "😎",
  sad:         "😔",
  lonely:      "🌧️",
  heartbroken: "💔",
  stressed:    "😰",
  angry:       "😤",
  confused:    "🤔",
  achievement: "🏆",
};

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
}

export default function LetterViewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

  const [letter, setLetter]         = useState<FutureLetter | null>(null);
  const [isLoading, setIsLoading]   = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [notFound, setNotFound]     = useState(false);
  const [countdown, setCountdown]   = useState<Countdown>({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    async function load() {
      const data = await getLetterByToken(token);
      if (!data) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }
      setLetter(data);
      setIsUnlocked(new Date() >= new Date(data.unlock_at));
      setIsLoading(false);
    }
    load();
  }, [token]);

  useEffect(() => {
    if (!letter || isUnlocked) return;

    function updateCountdown() {
      const diff = new Date(letter!.unlock_at).getTime() - Date.now();
      if (diff <= 0) {
        setIsUnlocked(true);
        return;
      }
      setCountdown({
        days:    Math.floor(diff / 86400000),
        hours:   Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
      });
    }

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);
    return () => clearInterval(interval);
  }, [letter, isUnlocked]);

  async function handleOpenEnvelope() {
    setEnvelopeOpen(true);
    if (letter) await markLetterOpened(letter.id);
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </main>
    );
  }

  // ── Not found ────────────────────────────────────────────────────────────
  if (notFound || !letter) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
        <div className="text-center space-y-4">
          <div className="text-6xl">🔍</div>
          <h1 className="text-2xl font-bold">Letter not found</h1>
          <p className="text-white/50">
            This letter may have been removed or the link is incorrect.
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-3 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white transition-all"
          >
            Go Home
          </Link>
        </div>
      </main>
    );
  }

  const theme = getMoodTheme(letter.mood_id as import("@/types").MoodId);

  // ── Locked ───────────────────────────────────────────────────────────────
  if (!isUnlocked) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center space-y-8">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-8xl"
          >
            🔒
          </motion.div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-white">
              This letter is sealed
            </h1>
            <p className="text-white/50">
              Written by{" "}
              <span className="text-white/80">{letter.author_name}</span> for{" "}
              <span className="text-white/80">{letter.recipient_name}</span>
            </p>
          </div>

          <div className="flex gap-4 justify-center">
            {[
              { value: countdown.days,    label: "Days"    },
              { value: countdown.hours,   label: "Hours"   },
              { value: countdown.minutes, label: "Minutes" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 min-w-[80px]"
              >
                <div className="text-4xl font-bold text-purple-400">
                  {item.value}
                </div>
                <div className="text-xs text-white/40 mt-1 uppercase tracking-widest">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <p className="text-white/40 text-sm">
            Check back on {formatDate(letter.unlock_at)}
          </p>
        </div>
      </main>
    );
  }

  // ── Unlocked — envelope closed ───────────────────────────────────────────
  if (!envelopeOpen) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center space-y-6">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-8xl"
          >
            💌
          </motion.div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-white">
              Your letter is ready
            </h1>
            <p className="text-white/50">
              For{" "}
              <span className="text-white/80">{letter.recipient_name}</span> ·
              From{" "}
              <span className="text-white/80">{letter.author_name}</span>
            </p>
          </div>

          <button
            onClick={handleOpenEnvelope}
            className="px-8 py-4 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white font-medium text-lg transition-all"
          >
            Open Your Letter
          </button>
        </div>
      </main>
    );
  }

  // ── Unlocked — letter open ───────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white">
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ background: theme.background }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 max-w-2xl mx-auto px-6 py-16"
      >
        <div className="mb-8 text-center space-y-1">
          <div className="text-2xl">💌</div>
          <p className="text-white/50 text-sm uppercase tracking-widest">
            A letter for {letter.recipient_name}
          </p>
          <p className="text-white/40 text-sm">From {letter.author_name}</p>
        </div>

        <div className="border-t border-white/10 my-6" />

        <div className="whitespace-pre-wrap text-white/90 text-lg leading-relaxed font-light">
          {letter.letter_content}
        </div>

        <div className="border-t border-white/10 my-8" />

        <div className="text-center space-y-1">
          <p className="text-white/30 text-sm">
            Written on {formatDate(letter.created_at)}
          </p>
          <p className="text-white/30 text-sm">
            Sealed with {MOOD_EMOJIS[letter.mood_id] ?? "✦"} {letter.mood_id}{" "}
            mood
          </p>
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6 text-center space-y-1">
          <p className="text-white/60 text-sm">
            This letter was delivered by MoodVerse
          </p>
          <p className="text-white/40 text-sm italic">
            A place where every emotion finds the right words.
          </p>
        </div>
      </motion.div>
    </main>
  );
}
