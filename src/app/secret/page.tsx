"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  markEggDiscovered,
  getEggById,
} from "@/lib/easterEggs/easterEggEngine";
import { EasterEggToast } from "@/components/easterEggs/EasterEggToast";
import type { EasterEgg } from "@/lib/easterEggs/easterEggEngine";
import Link from "next/link";

const SECRET_MESSAGES = [
  "You weren't supposed to find this.",
  "But here you are. Curious. Brave. Interesting.",
  "Most people never look this deep.",
  "You're not most people.",
  "MoodVerse was built for people like you —",
  "the ones who notice things others miss.",
  "Keep going.",
];

export default function SecretPage() {
  const [visibleLines, setVisibleLines] = useState(0);
  const [egg, setEgg]                   = useState<EasterEgg | null>(null);
  const [showEgg, setShowEgg]           = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= SECRET_MESSAGES.length) {
          clearInterval(interval);
          // Trigger egg after all lines are visible
          setTimeout(() => {
            markEggDiscovered("secret_seeker");
            const eggData = getEggById("secret_seeker");
            if (eggData) {
              setEgg(eggData);
              setShowEgg(true);
            }
          }, 1000);
          return prev;
        }
        return prev + 1;
      });
    }, 800);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
      <div className="max-w-lg w-full space-y-6">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs uppercase tracking-[0.4em] text-purple-400/60 mb-8"
        >
          // classified
        </motion.p>

        <div className="space-y-4">
          {SECRET_MESSAGES.map((line, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{
                opacity: idx < visibleLines ? 1 : 0,
                x:       idx < visibleLines ? 0 : -20,
              }}
              transition={{ duration: 0.5 }}
              className={`text-lg leading-relaxed ${
                idx === 0
                  ? "text-white/40 font-mono text-sm"
                  : idx >= 4
                  ? "text-white font-medium"
                  : "text-white/70"
              }`}
            >
              {line}
            </motion.p>
          ))}
        </div>

        {visibleLines >= SECRET_MESSAGES.length && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="pt-8 space-y-4"
          >
            <div className="h-px bg-white/10" />
            <div className="flex gap-4">
              <Link
                href="/"
                className="px-6 py-3 rounded-2xl border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-all text-sm"
              >
                Go Home
              </Link>
              <Link
                href="/achievements"
                className="px-6 py-3 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-medium transition-all"
              >
                View Achievements
              </Link>
            </div>
            <p className="text-white/20 text-xs">
              Psst — try typing &ldquo;sigma&rdquo; anywhere on the site.
            </p>
          </motion.div>
        )}
      </div>

      <EasterEggToast
        egg={showEgg ? egg : null}
        onDismiss={() => setShowEgg(false)}
      />
    </main>
  );
}
