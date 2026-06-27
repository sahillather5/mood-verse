"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { getUserAchievements } from "@/lib/achievements/achievementEngine";
import { ACHIEVEMENTS } from "@/constants/achievements";
import type { UnlockedAchievement } from "@/lib/achievements/achievementEngine";
import Link from "next/link";

export default function AchievementsPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [unlocked, setUnlocked] = useState<UnlockedAchievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push("/auth/login");
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (user?.id) {
      getUserAchievements(user.id).then((data) => {
        setUnlocked(data);
        setLoading(false);
      });
    }
  }, [user?.id]);

  if (isLoading || loading) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </main>
    );
  }

  const unlockedIds    = new Set(unlocked.map((a) => a.achievement_id));
  const unlockedCount  = unlockedIds.size;

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white px-6 py-16">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-10">
          <p className="text-sm uppercase tracking-[0.28em] text-purple-400 mb-3">
            Your Progress
          </p>
          <h1 className="text-4xl font-bold text-white">Achievements</h1>
          <p className="text-white/50 mt-2">
            {unlockedCount} of {ACHIEVEMENTS.length} unlocked
          </p>

          {/* Progress bar */}
          <div className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden max-w-xs">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%`,
              }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-purple-500 rounded-full"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="grid md:grid-cols-2 gap-4">
          {ACHIEVEMENTS.map((achievement, idx) => {
            const isUnlocked    = unlockedIds.has(achievement.id);
            const unlockedEntry = unlocked.find(
              (a) => a.achievement_id === achievement.id
            );
            const showHidden = achievement.isHidden && !isUnlocked;

            return (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`rounded-2xl border p-6 transition-all duration-200 ${
                  isUnlocked
                    ? "border-purple-500/30 bg-purple-500/5"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <div
                  className={`text-4xl mb-3 ${
                    !isUnlocked ? "grayscale opacity-40" : ""
                  }`}
                >
                  {showHidden ? "❓" : achievement.emoji}
                </div>

                <h3
                  className={`text-lg font-bold mb-1 ${
                    isUnlocked ? "text-white" : "text-white/40"
                  }`}
                >
                  {showHidden ? "???" : achievement.name}
                </h3>

                <p
                  className={`text-sm ${
                    isUnlocked ? "text-white/60" : "text-white/30"
                  }`}
                >
                  {isUnlocked ? achievement.description : achievement.hint}
                </p>

                {isUnlocked && unlockedEntry && (
                  <p className="text-xs text-purple-400 mt-3">
                    Unlocked {formatDate(unlockedEntry.unlocked_at)}
                  </p>
                )}

                {!isUnlocked && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-white/20 text-sm">🔒</span>
                    <span className="text-xs text-white/20">Locked</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-2xl border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-all text-sm"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
