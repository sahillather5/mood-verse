"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  saveDailyCheckin,
  getCheckinStats,
} from "@/lib/supabase/dailyCheckins";
import type { CheckinStats } from "@/lib/supabase/dailyCheckins";

interface DailyCheckinProps {
  userId: string;
  onCheckinComplete?: (moodId: string) => void;
}

const QUICK_MOODS = [
  { id: "happy",     emoji: "😊", label: "Happy"    },
  { id: "motivated", emoji: "💪", label: "Motivated" },
  { id: "sad",       emoji: "😔", label: "Sad"       },
  { id: "stressed",  emoji: "😰", label: "Stressed"  },
  { id: "sigma",     emoji: "😎", label: "Sigma"     },
  { id: "lonely",    emoji: "🌧️", label: "Lonely"    },
];

const MOOD_EMOJI_MAP: Record<string, string> = Object.fromEntries(
  QUICK_MOODS.map(({ id, emoji }) => [id, emoji])
);

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Returns the last 7 calendar dates (today first) as YYYY-MM-DD strings. */
function getLast7Dates(): string[] {
  const dates: string[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    dates.push(cursor.toISOString().split("T")[0]);
    cursor.setDate(cursor.getDate() - 1);
  }
  return dates;
}

export function DailyCheckin({ userId, onCheckinComplete }: DailyCheckinProps) {
  const [stats, setStats] = useState<CheckinStats | null>(null);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"loading" | "idle" | "submitting" | "done">("loading");

  useEffect(() => {
    getCheckinStats(userId).then((s) => {
      setStats(s);
      setStatus(s.todayCheckin ? "done" : "idle");
    });
  }, [userId]);

  const handleCheckin = async () => {
    if (!selectedMood) return;
    setStatus("submitting");

    await saveDailyCheckin(userId, selectedMood, note || undefined);
    const refreshed = await getCheckinStats(userId);
    setStats(refreshed);
    setStatus("done");
    onCheckinComplete?.(selectedMood);
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (status === "loading") {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 flex items-center justify-center min-h-[200px]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full"
        />
      </div>
    );
  }

  // ── Already checked in today ─────────────────────────────────────────────
  if (status === "done" && stats?.todayCheckin) {
    const last7 = getLast7Dates();
    const checkedSet = new Set(
      stats.recentCheckins.map((c) => c.checked_in_at.split("T")[0])
    );
    // Build a map date→mood_id for the last 7 days
    const dateToMood: Record<string, string> = {};
    for (const c of stats.recentCheckins) {
      const d = c.checked_in_at.split("T")[0];
      if (!dateToMood[d]) dateToMood[d] = c.mood_id;
    }

    const todayMoodId = stats.todayCheckin.mood_id;
    const todayEmoji = MOOD_EMOJI_MAP[todayMoodId] ?? "✦";
    const todayLabel =
      QUICK_MOODS.find((m) => m.id === todayMoodId)?.label ?? todayMoodId;

    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 space-y-4"
        >
          {/* Checkmark */}
          <div className="flex flex-col items-center gap-2 pt-2">
            <div className="w-12 h-12 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center text-green-400 text-xl">
              ✓
            </div>
            <p className="text-white font-medium">Checked in today</p>
            <p className="text-white/60 text-sm">
              {todayEmoji} {todayLabel}
            </p>
          </div>

          {/* Streak */}
          <p className="text-center text-xl font-bold text-purple-400">
            🔥 {stats.currentStreak} day streak
          </p>

          {/* 7-day calendar */}
          <div className="flex justify-center gap-2 pt-2">
            {last7.reverse().map((date) => {
              const hasCheckin = checkedSet.has(date);
              const dayIdx = new Date(date + "T12:00:00").getDay();
              const emoji = hasCheckin ? (MOOD_EMOJI_MAP[dateToMood[date]] ?? "✦") : null;

              return (
                <div key={date} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs border transition-colors ${
                      hasCheckin
                        ? "bg-purple-500/40 border-purple-500/50"
                        : "bg-white/5 border-white/10"
                    }`}
                  >
                    {emoji}
                  </div>
                  <span className="text-xs text-white/30">{DAY_NAMES[dayIdx]}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // ── Check-in form ────────────────────────────────────────────────────────
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 space-y-4">
      <p className="text-white font-medium">How are you feeling today?</p>

      {/* Mood selector */}
      <div className="grid grid-cols-3 gap-2">
        {QUICK_MOODS.map((mood) => (
          <button
            key={mood.id}
            type="button"
            onClick={() => setSelectedMood(mood.id)}
            className={`rounded-xl border p-3 flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer text-center ${
              selectedMood === mood.id
                ? "border-purple-500 bg-purple-500/20 text-white scale-105"
                : "border-white/10 bg-white/5 text-white/70 hover:border-white/30"
            }`}
          >
            <span className="text-2xl">{mood.emoji}</span>
            <span className="text-xs text-white/50">{mood.label}</span>
          </button>
        ))}
      </div>

      {/* Optional note */}
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Add a note... (optional)"
        maxLength={200}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 transition-colors"
      />

      {/* Submit */}
      <button
        type="button"
        onClick={handleCheckin}
        disabled={!selectedMood || status === "submitting"}
        className={`w-full py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
          !selectedMood || status === "submitting"
            ? "bg-white/5 text-white/20 cursor-not-allowed"
            : "bg-purple-500 hover:bg-purple-400 text-white"
        }`}
      >
        {status === "submitting" ? "Checking in..." : "Check In Today"}
      </button>
    </div>
  );
}
