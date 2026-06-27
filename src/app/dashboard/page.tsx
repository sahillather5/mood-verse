"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { ParticleBackground } from "@/components/shared/ParticleBackground";
import { DailyCheckin } from "@/components/daily/DailyCheckin";
import { DailyWisdom } from "@/components/daily/DailyWisdom";
import { getCheckinStats } from "@/lib/supabase/dailyCheckins";
import type { CheckinStats } from "@/lib/supabase/dailyCheckins";
import { getUserLetters } from "@/lib/supabase/futureLetters";
import type { FutureLetter } from "@/lib/supabase/futureLetters";
import { useAchievements } from "@/hooks/useAchievements";
import { AchievementToast } from "@/components/achievements/AchievementToast";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();
  const [checkinStats, setCheckinStats] = useState<CheckinStats | null>(null);
  const [letters, setLetters] = useState<FutureLetter[]>([]);
  const { pendingAchievement, trigger: triggerAchievement, dismiss: dismissAchievement } = useAchievements(user?.id);

  useEffect(() => {
    if (user?.id) {
      getCheckinStats(user.id).then((stats) => {
        setCheckinStats(stats);
        if (stats.currentStreak >= 7) {
          triggerAchievement({ type: "checkin" });
        }
      });
      getUserLetters(user.id).then((data) => {
        setLetters(data);
        if (data.length >= 1) {
          triggerAchievement({ type: "letter_sent" });
        }
      });
    }
  }, [user?.id]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }} className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full mx-auto mb-4" />
          <p className="text-white/60">Loading your dashboard...</p>
        </motion.div>
      </main>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const username = user.username || user.email?.split("@")[0] || "Friend";

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const actions = [
    {
      icon: "💌",
      title: "Create Capsule",
      description: "Make a personalized experience for someone",
      href: "/capsule/create",
      color: "from-pink-600 to-rose-600",
    },
    {
      icon: "😊",
      title: "Check In",
      description: "Track your mood for today",
      href: "/daily",
      color: "from-blue-600 to-purple-600",
    },
    {
      icon: "🤖",
      title: "Talk to AI",
      description: "Chat with your mood companion",
      href: "/ai/happy",
      color: "from-purple-600 to-pink-600",
    },
    {
      icon: "💌",
      title: "Open When Cards",
      description: "Find letters for your emotions",
      href: "/open-when",
      color: "from-orange-600 to-red-600",
    },
    {
      icon: "✉️",
      title: "Future Letters",
      description: "Write a letter to your future self",
      href: "/letter/write",
      color: "from-violet-600 to-purple-600",
    },
    {
      icon: "🏆",
      title: "Achievements",
      description: "View your unlocked badges",
      href: "/achievements",
      color: "from-amber-600 to-yellow-600",
    },
    {
      icon: "🏆",
      title: "Send Award",
      description: "Recognize someone with a digital award",
      href: "/gift/create",
      color: "from-yellow-600 to-amber-600",
    },
    {
      icon: "🌍",
      title: "Community Wall",
      description: "Share anonymously with the world",
      href: "/community",
      color: "from-teal-600 to-cyan-600",
    },
    {
      icon: "🥚",
      title: "Easter Eggs",
      description: "Find hidden secrets across MoodVerse",
      href: "/easter-eggs",
      color: "from-amber-600 to-orange-600",
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 overflow-hidden">
      <ParticleBackground />

      {/* Header */}
      <header className="relative z-10 px-6 py-12 lg:px-8 border-b border-white/10 backdrop-blur-md bg-black/20">
        <motion.div
          className="mx-auto max-w-6xl"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl md:text-6xl font-black text-white mb-2">
            Welcome back, <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">{username}</span>
          </h1>
          <p className="text-white/60 text-lg">Your mood awaits</p>
        </motion.div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 px-6 py-16 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-20">
          {/* Stats Section */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-3 gap-6"
          >
            {[
              {
                label: "Mood Streak",
                value: checkinStats ? `${checkinStats.currentStreak} days` : "—",
                icon: "🔥",
                description:
                  checkinStats && checkinStats.currentStreak > 0
                    ? "Keep it going!"
                    : "Start your streak today",
              },
              {
                label: "Sealed Letters",
                value: String(letters.length),
                icon: "💌",
                description:
                  letters.length > 0
                    ? "Letters waiting to open"
                    : "Write your first letter",
              },
              {
                label: "Achievements",
                value: "🏆",
                icon: "🏆",
                description: "View your badges",
              },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 hover:border-white/20 transition-colors"
              >
                <div className="text-4xl mb-3">{stat.icon}</div>
                <p className="text-white/60 text-sm uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-white/50 text-sm">{stat.description}</p>
              </motion.div>
            ))}
          </motion.section>

          {/* Quick Actions */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <h2 className="text-3xl font-bold text-white">Quick Actions</h2>

            <div className="grid md:grid-cols-2 gap-6">
              {actions.map((action, idx) => (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                >
                  <Link href={action.href} className="group block">
                    <div className={`rounded-2xl border border-white/10 bg-gradient-to-br ${action.color} p-8 hover:border-white/30 transition-all cursor-pointer hover:shadow-lg hover:shadow-purple-500/20`}>
                      <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                        {action.icon}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">{action.title}</h3>
                      <p className="text-white/80">{action.description}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Today — Daily Check-in + Wisdom */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-bold text-white">Today</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <DailyCheckin
                userId={user.id}
                onCheckinComplete={(moodId) => {
                  getCheckinStats(user.id).then(setCheckinStats);
                }}
              />
              <DailyWisdom />
            </div>
          </motion.section>
        </div>
      </div>

      {/* Background Gradients */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/50 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

      <AchievementToast
        achievement={pendingAchievement}
        onDismiss={dismissAchievement}
      />
    </main>
  );
}
