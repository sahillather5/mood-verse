"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAllEggsWithStatus } from "@/lib/easterEggs/easterEggEngine";
import Link from "next/link";

export default function EasterEggsPage() {
  const [eggs, setEggs] = useState<ReturnType<typeof getAllEggsWithStatus>>([]);

  useEffect(() => {
    setEggs(getAllEggsWithStatus());
  }, []);

  const discoveredCount = eggs.filter((e) => e.discovered).length;

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white px-6 py-16">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-10">
          <p className="text-sm uppercase tracking-[0.28em] text-yellow-500/70 mb-3">
            Hidden Secrets
          </p>
          <h1 className="text-4xl font-bold text-white">Easter Eggs</h1>
          <p className="text-white/50 mt-2">
            {discoveredCount} of {eggs.length} discovered
          </p>

          {/* Progress bar */}
          <div className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden max-w-xs">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${
                  eggs.length > 0
                    ? (discoveredCount / eggs.length) * 100
                    : 0
                }%`,
              }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full"
            />
          </div>
        </div>

        {/* Egg list */}
        <div className="space-y-4 mb-12">
          {eggs.map((egg, idx) => (
            <motion.div
              key={egg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className={`rounded-2xl border p-5 flex items-center gap-5 transition-all ${
                egg.discovered
                  ? "border-yellow-500/20 bg-yellow-500/5"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <div
                className={`text-4xl flex-shrink-0 ${
                  !egg.discovered ? "grayscale opacity-30" : ""
                }`}
              >
                {egg.discovered ? egg.emoji : "🥚"}
              </div>

              <div className="flex-1 min-w-0">
                <h3
                  className={`font-bold mb-1 ${
                    egg.discovered ? "text-white" : "text-white/30"
                  }`}
                >
                  {egg.discovered ? egg.name : "???"}
                </h3>
                <p
                  className={`text-sm leading-relaxed ${
                    egg.discovered
                      ? "text-white/60 italic"
                      : "text-white/20"
                  }`}
                >
                  {egg.discovered
                    ? `"${egg.message}"`
                    : "Keep exploring to find this secret"}
                </p>
              </div>

              {egg.discovered && (
                <div className="flex-shrink-0 text-yellow-500 text-xl">✓</div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Hints */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Hints</h2>
          <ul className="space-y-2 text-sm text-white/50">
            <li>💡 Try clicking the MoodVerse logo multiple times</li>
            <li>💡 Type something on your keyboard while browsing</li>
            <li>💡 Sometimes the best things are found by exploring URLs</li>
            <li>💡 Patience is a virtue</li>
            <li>💡 Some games have secret codes</li>
          </ul>
        </div>

        <div className="mt-8 flex gap-3">
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-2xl border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-all text-sm"
          >
            Back to Dashboard
          </Link>
          <Link
            href="/achievements"
            className="px-6 py-3 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-medium transition-all"
          >
            View Achievements
          </Link>
        </div>
      </div>
    </main>
  );
}
