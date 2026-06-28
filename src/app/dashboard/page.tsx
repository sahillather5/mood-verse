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
import { getUserAchievements } from "@/lib/achievements/achievementEngine";
import { useAchievements } from "@/hooks/useAchievements";
import { AchievementToast } from "@/components/achievements/AchievementToast";

const MOODS = [
  { id: "happy",       emoji: "😊", label: "Happy",       color: "#ffd700" },
  { id: "sigma",       emoji: "😎", label: "Sigma",       color: "#ffd700" },
  { id: "love",        emoji: "❤️", label: "Love",        color: "#ff4757" },
  { id: "sad",         emoji: "😔", label: "Sad",         color: "#5352ed" },
  { id: "motivation",  emoji: "💪", label: "Motivated",   color: "#ff6348" },
  { id: "birthday",    emoji: "🥳", label: "Birthday",    color: "#ff6b9d" },
  { id: "angry",       emoji: "😤", label: "Angry",       color: "#ff4757" },
  { id: "lonely",      emoji: "🌧️", label: "Lonely",      color: "#747d8c" },
  { id: "friendship",  emoji: "🤝", label: "Friendship",  color: "#2ed573" },
  { id: "stressed",    emoji: "😰", label: "Stressed",    color: "#eccc68" },
  { id: "heartbroken", emoji: "💔", label: "Heartbroken", color: "#ff4757" },
  { id: "achievement", emoji: "🏆", label: "Achievement", color: "#ffd700" },
  { id: "confused",    emoji: "🤔", label: "Confused",    color: "#a29bfe" },
];

const ACTIONS = [
  {
    icon: "🎭",
    title: "Explore Moods",
    description: "Enter a mood experience",
    href: "/mood",
    color: "from-purple-600/80 to-violet-600/80",
    featured: true,
  },
  {
    icon: "🤖",
    title: "Talk to AI",
    description: "Chat with 12 AI personalities",
    href: "/ai/happy",
    color: "from-cyan-600/80 to-blue-600/80",
    featured: true,
  },
  {
    icon: "💌",
    title: "Create Capsule",
    description: "Make a shareable emotional experience",
    href: "/capsule/create",
    color: "from-pink-600/80 to-rose-600/80",
    featured: false,
  },
  {
    icon: "✉️",
    title: "Future Letters",
    description: "Write to your future self",
    href: "/letter/write",
    color: "from-violet-600/80 to-purple-600/80",
    featured: false,
  },
  {
    icon: "📬",
    title: "Open When Cards",
    description: "Letters for every emotion",
    href: "/open-when",
    color: "from-orange-600/80 to-red-600/80",
    featured: false,
  },
  {
    icon: "🎁",
    title: "Send Award",
    description: "Recognize someone special",
    href: "/gift/create",
    color: "from-yellow-600/80 to-amber-600/80",
    featured: false,
  },
  {
    icon: "🌍",
    title: "Community Wall",
    description: "Share anonymously with the world",
    href: "/community",
    color: "from-teal-600/80 to-cyan-600/80",
    featured: false,
  },
  {
    icon: "🏆",
    title: "Achievements",
    description: "View your unlocked badges",
    href: "/achievements",
    color: "from-amber-600/80 to-yellow-600/80",
    featured: false,
  },
  {
    icon: "🥚",
    title: "Easter Eggs",
    description: "Find hidden secrets",
    href: "/easter-eggs",
    color: "from-amber-600/80 to-orange-600/80",
    featured: false,
  },
];

function getGreeting(username: string): string {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${username} ☀️`;
  if (hour < 17) return `Good afternoon, ${username} 🌤️`;
  if (hour < 21) return `Good evening, ${username} 🌙`;
  return `Hey ${username}, still up? 🌙`;
}

function getMotivationalLine(streak: number): string {
  if (streak === 0) return "Start your mood journey today.";
  if (streak === 1) return "Great start! Day 1 done.";
  if (streak < 7)   return `${streak} days strong. Keep going.`;
  if (streak < 30)  return `${streak} day streak. You're consistent.`;
  return `${streak} days. Legendary.`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  const [checkinStats, setCheckinStats]     = useState<CheckinStats | null>(null);
  const [letters, setLetters]               = useState<FutureLetter[]>([]);
  const [achievementCount, setAchievementCount] = useState(0);
  const [hoveredMood, setHoveredMood]       = useState<string | null>(null);

  const {
    pendingAchievement,
    trigger: triggerAchievement,
    dismiss: dismissAchievement,
  } = useAchievements(user?.id);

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
      getUserAchievements(user.id).then((data) => {
        setAchievementCount(data.length);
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
      <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
          <p className="text-white/40 text-sm">Loading your dashboard...</p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated || !user) return null;

  const username      = user.username || user.email?.split("@")[0] || "Friend";
  const streak        = checkinStats?.currentStreak ?? 0;
  const totalCheckins = checkinStats?.totalCheckins ?? 0;

  const featuredActions = ACTIONS.filter((a) => a.featured);
  const regularActions  = ACTIONS.filter((a) => !a.featured);

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white overflow-x-hidden">
      <ParticleBackground />

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-20 space-y-16">

        {/* ── HEADER ──────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-2"
        >
          <p className="text-sm uppercase tracking-[0.3em] text-purple-400">
            Your Dashboard
          </p>
          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
            {getGreeting(username)}
          </h1>
          <p className="text-white/50 text-lg">{getMotivationalLine(streak)}</p>
        </motion.div>

        {/* ── STATS ROW ───────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            {
              label: "Streak",
              value: streak > 0 ? `${streak}` : "0",
              unit:  streak === 1 ? "day" : "days",
              icon:  "🔥",
              color: "text-orange-400",
              sub:   streak > 0 ? "Keep it going!" : "Start today",
            },
            {
              label: "Check-ins",
              value: String(totalCheckins),
              unit:  "total",
              icon:  "📅",
              color: "text-blue-400",
              sub:   "Mood entries",
            },
            {
              label: "Letters",
              value: String(letters.length),
              unit:  "sealed",
              icon:  "💌",
              color: "text-pink-400",
              sub:   letters.length > 0 ? "Waiting to open" : "Write one",
            },
            {
              label: "Achievements",
              value: String(achievementCount),
              unit:  "/ 8",
              icon:  "🏆",
              color: "text-yellow-400",
              sub:   achievementCount > 0 ? "Unlocked" : "Start exploring",
            },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + idx * 0.08, duration: 0.4 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:border-white/20 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{stat.icon}</span>
                <span className={`text-xs uppercase tracking-widest ${stat.color}`}>
                  {stat.label}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-white">{stat.value}</span>
                <span className="text-white/40 text-sm">{stat.unit}</span>
              </div>
              <p className="text-white/30 text-xs mt-1">{stat.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── QUICK MOOD SELECT ───────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">How are you feeling?</h2>
            <Link
              href="/mood"
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              Detect my mood →
            </Link>
          </div>

          {/* 13 mood buttons — fixed grid without invalid Tailwind classes */}
          <div className="grid grid-cols-7 gap-2">
            {MOODS.map((mood, idx) => (
              <motion.button
                key={mood.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + idx * 0.03, duration: 0.3 }}
                whileHover={{ scale: 1.15, y: -3 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => router.push(`/experience/${mood.id}`)}
                onMouseEnter={() => setHoveredMood(mood.id)}
                onMouseLeave={() => setHoveredMood(null)}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-200"
                style={{
                  borderColor:
                    hoveredMood === mood.id ? mood.color + "60" : undefined,
                  backgroundColor:
                    hoveredMood === mood.id ? mood.color + "15" : undefined,
                }}
                title={mood.label}
              >
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-[10px] text-white/40 truncate w-full text-center leading-none">
                  {mood.label}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* ── FEATURED ACTIONS ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid md:grid-cols-2 gap-4"
        >
          {featuredActions.map((action, idx) => (
            <Link key={idx} href={action.href} className="group block">
              <motion.div
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                className={`rounded-2xl border border-white/10 bg-gradient-to-br ${action.color} p-8 hover:border-white/30 transition-all hover:shadow-lg hover:shadow-purple-500/20`}
              >
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {action.icon}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{action.title}</h3>
                <p className="text-white/70">{action.description}</p>
                <div className="mt-4 flex items-center gap-2 text-white/50 text-sm group-hover:text-white/80 transition-colors">
                  <span>Open</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </motion.div>
            </Link>
          ))}
        </motion.div>

        {/* ── ALL FEATURES GRID ───────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="space-y-4"
        >
          <h2 className="text-xl font-bold text-white">All Features</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {regularActions.map((action, idx) => (
              <Link key={idx} href={action.href} className="group block">
                <motion.div
                  whileHover={{ scale: 1.03, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  className={`rounded-xl border border-white/10 bg-gradient-to-br ${action.color} p-5 hover:border-white/30 transition-all h-full`}
                >
                  <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-200">
                    {action.icon}
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">{action.title}</h3>
                  <p className="text-white/60 text-xs leading-relaxed">
                    {action.description}
                  </p>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* ── TODAY ───────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="space-y-4"
        >
          <h2 className="text-xl font-bold text-white">Today</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <DailyCheckin
              userId={user.id}
              onCheckinComplete={() => {
                getCheckinStats(user.id).then(setCheckinStats);
              }}
            />
            <DailyWisdom />
          </div>
        </motion.div>

        {/* ── RECENT LETTERS ──────────────────────────────────────────── */}
        {letters.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Your Sealed Letters</h2>
              <Link
                href="/letter/write"
                className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
              >
                Write new →
              </Link>
            </div>

            <div className="space-y-3">
              {letters.slice(0, 3).map((letter, idx) => {
                const isUnlocked = new Date() >= new Date(letter.unlock_at);
                const unlockDate = new Date(letter.unlock_at).toLocaleDateString(
                  "en-US",
                  { month: "short", day: "numeric", year: "numeric" }
                );

                return (
                  <motion.div
                    key={letter.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <Link href={`/letter/${letter.token}`}>
                      <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center gap-4 hover:border-white/20 transition-all group">
                        <div className="text-2xl">{isUnlocked ? "💌" : "🔒"}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">
                            For {letter.recipient_name}
                          </p>
                          <p className="text-white/40 text-xs mt-0.5">
                            {isUnlocked
                              ? "Ready to open"
                              : `Opens ${unlockDate}`}
                          </p>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                            isUnlocked
                              ? "bg-green-500/20 text-green-300"
                              : "bg-white/10 text-white/40"
                          }`}
                        >
                          {isUnlocked ? "Unlocked" : "Sealed"}
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── CREATOR NOTE ────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="text-center pt-8 border-t border-white/5"
        >
          <p className="text-white/20 text-sm italic">
            &ldquo;Built with caffeine, late-night ideas, and a lot of hope.&rdquo;
          </p>
          <p className="text-purple-400/50 text-xs mt-1">— Sahil Lather</p>
        </motion.div>
      </div>

      <AchievementToast
        achievement={pendingAchievement}
        onDismiss={dismissAchievement}
      />
    </main>
  );
}
