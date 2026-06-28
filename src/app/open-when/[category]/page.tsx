"use client";

import { use, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { createSupabaseClient } from "@/lib/supabase/client";
import { getOpenWhenQuote } from "@/lib/supabase/quotes";
import { trackOpenWhen } from "@/lib/achievements/achievementEngine";
import { useAchievements } from "@/hooks/useAchievements";
import { AchievementToast } from "@/components/achievements/AchievementToast";
import Link from "next/link";

const CATEGORY_CONFIG: Record<
  string,
  {
    emoji: string;
    title: string;
    color: string;
    border: string;
    description: string;
  }
> = {
  happy: {
    emoji: "😊",
    title: "Open When You're Happy",
    color: "from-yellow-500/10 to-amber-500/10",
    border: "border-yellow-500/20",
    description: "Celebrate this moment fully.",
  },
  sad: {
    emoji: "😔",
    title: "Open When You're Sad",
    color: "from-blue-500/10 to-indigo-500/10",
    border: "border-blue-500/20",
    description: "It's okay to not be okay.",
  },
  lonely: {
    emoji: "🌧️",
    title: "Open When You Feel Lonely",
    color: "from-slate-500/10 to-blue-500/10",
    border: "border-slate-500/20",
    description: "You are not as alone as you feel.",
  },
  angry: {
    emoji: "😤",
    title: "Open When You're Angry",
    color: "from-red-500/10 to-orange-500/10",
    border: "border-red-500/20",
    description: "Let the fire become fuel.",
  },
  stressed: {
    emoji: "😰",
    title: "Open When You're Stressed",
    color: "from-purple-500/10 to-pink-500/10",
    border: "border-purple-500/20",
    description: "Breathe. One thing at a time.",
  },
  heartbroken: {
    emoji: "💔",
    title: "Open When You're Heartbroken",
    color: "from-rose-500/10 to-pink-500/10",
    border: "border-rose-500/20",
    description: "This pain means you loved deeply.",
  },
  motivated: {
    emoji: "💪",
    title: "Open When You Need Motivation",
    color: "from-orange-500/10 to-red-500/10",
    border: "border-orange-500/20",
    description: "You already have what it takes.",
  },
  missing: {
    emoji: "🌙",
    title: "Open When You Miss Someone",
    color: "from-indigo-500/10 to-purple-500/10",
    border: "border-indigo-500/20",
    description: "Distance cannot erase what was real.",
  },
};

interface OpenWhenCard {
  id: string;
  category: string;
  content: string;
  author?: string;
}

function getFallbackContent(cat: string): string {
  const fallbacks: Record<string, string> = {
    happy:
      "This feeling is real. Soak it in. Take a photo. Call someone you love. Happiness shared doubles. You deserve every bit of this moment.",
    sad:
      "You are allowed to feel this. Don't rush yourself. Sadness is just love with nowhere to go right now. It passes. You will pass through it too.",
    lonely:
      "Somewhere right now, someone else is feeling exactly what you feel. You are never truly alone in your feelings. Reach out to one person today.",
    angry:
      "Your anger is valid. But don't let it make permanent decisions in a temporary moment. Write it down. Walk it off. Then decide.",
    stressed:
      "List three things you can control right now. Focus only on those. Everything else is noise. You have survived 100% of your hardest days.",
    heartbroken:
      "Every love that ends taught you something. You are more capable of love because of this, not less. Healing is not linear. Be patient with yourself.",
    motivated:
      "This energy is rare. Use it now. Don't wait for the perfect moment. Start messy. Start scared. Just start.",
    missing:
      "Missing someone means they mattered. That connection was real. Hold onto what they gave you — the lessons, the laughter, the growth.",
  };
  return (
    fallbacks[cat] ??
    "Whatever brought you here, you are in the right place. You are seen. You are enough. Keep going."
  );
}

export default function OpenWhenCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = use(params);
  const { user } = useAuth();
  const {
    pendingAchievement,
    trigger: triggerAchievement,
    dismiss: dismissAchievement,
  } = useAchievements(user?.id);

  const [cards, setCards]           = useState<OpenWhenCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading]   = useState(true);
  const [isOpen, setIsOpen]         = useState(false);
  const [tracked, setTracked]       = useState(false);

  const config = CATEGORY_CONFIG[category] ?? {
    emoji: "💌",
    title: `Open When — ${category}`,
    color: "from-purple-500/10 to-pink-500/10",
    border: "border-purple-500/20",
    description: "A message just for this moment.",
  };

  useEffect(() => {
    async function loadCards() {
      const supabase = createSupabaseClient();
      const { data } = await supabase
        .from("open_when_cards")
        .select("*")
        .eq("category", category)
        .limit(10);

      if (data && data.length > 0) {
        setCards(data);
      } else {
        // Try quotes pool first — use 3 random quotes for this category
        const quotePromises = [
          getOpenWhenQuote(category),
          getOpenWhenQuote(category),
          getOpenWhenQuote(category),
        ];
        const quotes = await Promise.all(quotePromises);
        const validQuotes = quotes.filter(Boolean);

        if (validQuotes.length > 0) {
          const seen = new Set<string>();
          const uniqueQuotes = validQuotes.filter((q) => {
            if (!q || seen.has(q.content)) return false;
            seen.add(q.content);
            return true;
          });
          setCards(
            uniqueQuotes.map((q) => ({
              id:       q!.id,
              category,
              content:  q!.content,
              author:   q!.author,
            }))
          );
        } else {
          setCards([
            {
              id:       "fallback",
              category,
              content:  getFallbackContent(category),
              author:   "MoodVerse",
            },
          ]);
        }
      }
      setIsLoading(false);
    }

    loadCards();
  }, [category]);

  async function handleOpen() {
    setIsOpen(true);
    if (user?.id && !tracked) {
      setTracked(true);
      await trackOpenWhen(user.id, category);
      triggerAchievement({ type: "openwhen_opened" });
    }
  }

  function handleNext() {
    setIsOpen(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
      setIsOpen(true);
    }, 300);
  }

  const currentCard = cards[currentIndex];

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6 py-16">
      <div className="max-w-lg w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="text-6xl mb-4">{config.emoji}</div>
          <h1 className="text-2xl font-bold text-white">{config.title}</h1>
          <p className="text-white/50 text-sm">{config.description}</p>
        </div>

        {/* Envelope / Card */}
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className={`rounded-[2rem] border-2 ${config.border} bg-gradient-to-br ${config.color} p-10 text-center space-y-6 cursor-pointer hover:scale-105 transition-transform duration-200`}
              onClick={handleOpen}
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="text-6xl"
              >
                💌
              </motion.div>
              <div className="space-y-2">
                <p className="text-white/70 text-sm">A letter is waiting for you</p>
                <p className="text-white font-medium">Tap to open</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className={`rounded-[2rem] border ${config.border} bg-gradient-to-br ${config.color} p-8 space-y-6`}
            >
              <p className="text-white/90 text-lg leading-relaxed font-light">
                {currentCard?.content}
              </p>
              {currentCard?.author && (
                <p className="text-white/40 text-sm">— {currentCard.author}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            href="/open-when"
            className="px-5 py-3 rounded-2xl border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-all text-sm"
          >
            ← Back
          </Link>
          {isOpen && cards.length > 1 && (
            <button
              onClick={handleNext}
              className="flex-1 py-3 rounded-2xl border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-all text-sm"
            >
              Next Letter →
            </button>
          )}
          {isOpen && (
            <button
              onClick={() => setIsOpen(false)}
              className="flex-1 py-3 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-medium transition-all"
            >
              Close & Reflect
            </button>
          )}
        </div>

        {isOpen && cards.length > 1 && (
          <p className="text-center text-xs text-white/30">
            {currentIndex + 1} of {cards.length} letters
          </p>
        )}
      </div>

      <AchievementToast
        achievement={pendingAchievement}
        onDismiss={dismissAchievement}
      />
    </main>
  );
}
