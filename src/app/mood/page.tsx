"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMoodStore } from "@/stores";
import { MoodGrid } from "@/components/mood/MoodGrid";
import { EmotionDetector } from "@/components/mood/EmotionDetector";
import type { MoodId } from "@/types";

export default function MoodSelectionPage() {
  const router = useRouter();
  const setActiveMoodId = useMoodStore((state) => state.setActiveMoodId);
  const [isNavigating, setIsNavigating] = useState(false);
  const [activeTab, setActiveTab] = useState<"pick" | "detect">("pick");

  const handleMoodSelect = (moodId: MoodId) => {
    setActiveMoodId(moodId);
    setIsNavigating(true);

    window.setTimeout(() => {
      router.push(`/experience/${moodId}`);
    }, 220);
  };

  const handleDetectedMood = (moodId: string) => {
    setActiveMoodId(moodId as MoodId);
    setIsNavigating(true);

    window.setTimeout(() => {
      router.push(`/experience/${moodId}?detected=true`);
    }, 220);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#0A0A0A] text-white">
      <div className="relative isolate">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-violet-500/10 to-transparent blur-3xl" />
        <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-16 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12 max-w-3xl"
          >
            <p className="text-sm uppercase tracking-[0.28em] text-fuchsia-400">
              Mood Selection
            </p>
            <h1 className="mt-6 text-5xl font-semibold tracking-tight sm:text-6xl">
              How are you feeling today?
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-300">
              Choose your emotion and let MoodVerse create your experience
            </p>

            {/* Tab Switcher */}
            <div className="mt-8 inline-flex rounded-full border border-white/10 bg-white/5 p-1">
              <button
                onClick={() => setActiveTab("pick")}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeTab === "pick"
                    ? "bg-purple-500 text-white"
                    : "text-white/50 hover:text-white"
                }`}
              >
                Choose Mood
              </button>
              <button
                onClick={() => setActiveTab("detect")}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeTab === "detect"
                    ? "bg-purple-500 text-white"
                    : "text-white/50 hover:text-white"
                }`}
              >
                ✦ Detect My Mood
              </button>
            </div>
          </motion.div>

          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="flex-1 mt-4"
          >
            {activeTab === "pick" ? (
              <MoodGrid onMoodSelect={handleMoodSelect} />
            ) : (
              <div className="max-w-2xl">
                <EmotionDetector onMoodDetected={handleDetectedMood} />
              </div>
            )}
          </motion.section>
        </div>
      </div>

      {isNavigating && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#0A0A0A] opacity-95"
        />
      )}
    </main>
  );
}
