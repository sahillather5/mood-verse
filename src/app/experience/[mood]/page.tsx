"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { useMoodStore } from "@/stores";
import { MOODS, DEFAULT_MOOD_ID, STORY_CARDS, FALLBACK_QUOTES } from "@/constants";
import { getMoodTheme } from "@/lib/mood/themeEngine";
import { MoodHero } from "@/components/mood/MoodHero";
import { StoryChapter } from "@/components/mood/StoryChapter";
import { ParticleSystem } from "@/components/mood/ParticleSystem";
import { useMoodMusic } from "@/hooks/useMoodMusic";
import { MusicControl } from "@/components/shared/MusicControl";
import { useAuth } from "@/hooks/useAuth";
import { trackMoodVisit } from "@/lib/achievements/achievementEngine";
import { useAchievements } from "@/hooks/useAchievements";
import { AchievementToast } from "@/components/achievements/AchievementToast";
import type { MoodId, Quote } from "@/types";

const moodGreetings: Record<MoodId, string> = {
  happy:       "Your day is lit with warmth and golden chances.",
  birthday:    "A celebration just for you — let the party begin.",
  love:        "Your heart is open to all the soft hues of love.",
  friendship:  "Gather close. Today feels like a shared smile.",
  motivation:  "This is your moment to rise with fierce energy.",
  sigma:       "Step into cinematic calm and uncompromised style.",
  sad:         "Gentle moments are okay — you are seen.",
  lonely:      "Quiet reflection can lead to inner peace.",
  heartbroken: "Every broken piece is part of a new story.",
  stressed:    "Breathe. You are stronger than the noise.",
  angry:       "Focus your fire into forward motion.",
  confused:    "Curiosity is the first step toward clarity.",
  achievement: "Your victory sparkles with earned brilliance.",
};

const creatorNotes: Record<MoodId, string> = {
  happy:       "Sahil says: keep shining and make every moment count.",
  birthday:    "Sahil says: celebrate yourself with joy and grace.",
  love:        "Sahil says: let every warm feeling guide you gently.",
  friendship:  "Sahil says: cherish those who stand beside you.",
  motivation:  "Sahil says: you have the power to move mountains.",
  sigma:       "Sahil says: own your moment with bold refinement.",
  sad:         "Sahil says: be gentle with yourself as you heal.",
  lonely:      "Sahil says: your inner world holds quiet strength.",
  heartbroken: "Sahil says: every tender step leads to new beginnings.",
  stressed:    "Sahil says: calm focus turns pressure into clarity.",
  angry:       "Sahil says: channel your fire into purposeful motion.",
  confused:    "Sahil says: trust the process as answers reveal themselves.",
  achievement: "Sahil says: honor your success and prepare for more.",
};

const quoteStyles: Record<MoodId, string> = {
  happy:       "text-yellow-100 font-semibold text-2xl",
  birthday:    "text-pink-100 font-semibold text-2xl",
  love:        "text-rose-100 font-semibold italic text-2xl",
  friendship:  "text-emerald-100 font-medium text-2xl",
  motivation:  "text-orange-100 font-bold text-2xl",
  sigma:       "text-yellow-200 font-black text-3xl tracking-tight",
  sad:         "text-slate-100 font-medium italic text-2xl",
  lonely:      "text-slate-200 font-medium text-2xl",
  heartbroken: "text-rose-200 font-semibold text-2xl",
  stressed:    "text-amber-100 font-semibold text-2xl",
  angry:       "text-red-200 font-bold text-2xl",
  confused:    "text-violet-100 font-medium text-2xl",
  achievement: "text-yellow-200 font-semibold text-2xl",
};

// ── Detected mood banner ───────────────────────────────────────────────────
function DetectedBanner({
  moodName,
  moodEmoji,
}: {
  moodName: string;
  moodEmoji: string;
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 4000);
    return () => clearTimeout(t);
  }, []);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full border border-purple-500/30 bg-purple-500/10 backdrop-blur-xl text-sm text-white/80 flex items-center gap-2 shadow-lg"
    >
      <span>✦</span>
      <span>MoodVerse detected</span>
      <span>{moodEmoji}</span>
      <strong className="text-white">{moodName}</strong>
      <span>— based on what you shared</span>
      <button
        onClick={() => setVisible(false)}
        className="ml-2 text-white/40 hover:text-white transition-colors"
      >
        ✕
      </button>
    </motion.div>
  );
}

export default function ExperiencePage({
  params,
  searchParams,
}: {
  params: Promise<{ mood: string }>;
  searchParams?: Promise<{ detected?: string }>;
}) {
  const resolvedParams      = use(params);
  const resolvedSearchParams = searchParams ? use(searchParams) : {};
  const { mood: rawMood }   = resolvedParams;
  const router              = useRouter();
  const activeMoodConfig    = useMoodStore((state) => state.activeMoodConfig);
  const setActiveMoodId     = useMoodStore((state) => state.setActiveMoodId);

  const rawMoodId      = rawMood as MoodId | undefined;
  const moodId         = rawMoodId && MOODS[rawMoodId] ? rawMoodId : DEFAULT_MOOD_ID;
  const selectedMood   = MOODS[moodId] ?? activeMoodConfig ?? MOODS[DEFAULT_MOOD_ID];
  const validatedMoodId = selectedMood.id;
  const theme          = getMoodTheme(validatedMoodId);
  const greeting       = moodGreetings[validatedMoodId] ?? "Feel the mood come alive.";
  const storyCards     = STORY_CARDS[validatedMoodId] ?? STORY_CARDS[DEFAULT_MOOD_ID];

  const [quote, setQuote]           = useState<Quote | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(true);

  const music = useMoodMusic(validatedMoodId);

  const { user } = useAuth();
  const {
    pendingAchievement,
    trigger: triggerAchievement,
    dismiss: dismissAchievement,
  } = useAchievements(user?.id);

  useEffect(() => {
    if (MOODS[moodId] && activeMoodConfig.id !== moodId) {
      setActiveMoodId(moodId);
    }
  }, [moodId, activeMoodConfig.id, setActiveMoodId]);

  useEffect(() => {
    if (!user?.id) return;
    trackMoodVisit(user.id, validatedMoodId).then(() => {
      triggerAchievement({ type: "mood_visit" });
    });
  }, [validatedMoodId, user?.id]);

  useEffect(() => {
    // Check session cache first — avoid repeat Supabase calls
    const cacheKey = `quote_${moodId}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        setQuote(JSON.parse(cached));
        setLoadingQuote(false);
        return;
      } catch {
        sessionStorage.removeItem(cacheKey);
      }
    }

    async function loadQuote() {
      setLoadingQuote(true);
      try {
        const supabase = createSupabaseClient();
        const { data, error } = await supabase
          .from("quotes")
          .select("id, text, author, mood_id, created_at")
          .eq("mood_id", moodId)
          .limit(10);

        if (error) throw error;

        let selected: Quote;
        if (data && data.length > 0) {
          selected = data[Math.floor(Math.random() * data.length)] as unknown as Quote;
        } else {
          const fallback = FALLBACK_QUOTES[selectedMood.id] ?? FALLBACK_QUOTES[DEFAULT_MOOD_ID];
          selected = {
            id: `${selectedMood.id}-fallback`,
            text: fallback[Math.floor(Math.random() * fallback.length)],
            author: "MoodVerse",
            moodId: selectedMood.id,
            createdAt: new Date().toISOString(),
          };
        }
        // Cache for this session
        sessionStorage.setItem(cacheKey, JSON.stringify(selected));
        setQuote(selected);
      } catch {
        const fallback = FALLBACK_QUOTES[selectedMood.id] ?? FALLBACK_QUOTES[DEFAULT_MOOD_ID];
        setQuote({
          id: `${selectedMood.id}-fallback`,
          text: fallback[Math.floor(Math.random() * fallback.length)],
          author: "MoodVerse",
          moodId: selectedMood.id,
          createdAt: new Date().toISOString(),
        });
      } finally {
        setLoadingQuote(false);
      }
    }

    loadQuote();
  }, [moodId, selectedMood.id]);

  const quoteText   = quote?.text ?? "Gathering the right words for your mood...";
  const quoteAuthor = quote?.author ? `— ${quote.author}` : "";

  return (
    <main
      className="min-h-screen overflow-hidden text-white relative"
      style={{ background: theme.background }}
    >
      {/* ── Mood-specific particle system ── */}
      <ParticleSystem moodId={validatedMoodId} className="z-0" />

      {resolvedSearchParams?.detected === "true" && (
        <DetectedBanner
          moodName={selectedMood.name}
          moodEmoji={selectedMood.emoji}
        />
      )}

      <MoodHero mood={selectedMood} theme={theme} greeting={greeting} />

      <section className="relative z-10 overflow-hidden px-6 py-16 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-white/10 bg-white/5 p-10 backdrop-blur-3xl shadow-2xl shadow-black/30">
          <div className="mb-10 flex flex-col gap-4 text-center">
            <p className="text-sm uppercase tracking-[0.35em] text-white/60">Quote for your mood</p>
            <motion.blockquote
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className={quoteStyles[validatedMoodId]}
            >
              {loadingQuote ? (
                <span className="inline-block w-64 h-6 bg-white/10 rounded-full animate-pulse" />
              ) : quoteText}
            </motion.blockquote>
            {quoteAuthor && <p className="text-sm text-white/60">{quoteAuthor}</p>}
          </div>
        </div>
      </section>

      <section className="relative z-10 px-6 py-16 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <p className="text-sm uppercase tracking-[0.32em] text-white/60">Your Journey</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">
              The {selectedMood.name} Story
            </h2>
          </div>
          <StoryChapter cards={storyCards} moodId={validatedMoodId} theme={theme} />
        </div>
      </section>

      <section className="relative z-10 px-6 pb-16 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur-3xl shadow-2xl shadow-black/30">
          <div className="grid gap-4 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => router.push(`/ai/${selectedMood.id}`)}
              style={{ backgroundColor: theme.primary }}
              className="rounded-3xl px-6 py-4 text-sm font-semibold text-black transition-all duration-200 hover:brightness-110"
            >
              Talk to AI
            </button>
            <button
              type="button"
              onClick={() => router.push("/capsule/create")}
              style={{ backgroundColor: theme.primary }}
              className="rounded-3xl px-6 py-4 text-sm font-semibold text-black transition-all duration-200 hover:brightness-110"
            >
              Create Capsule
            </button>
            <button
              type="button"
              onClick={() => router.push("/open-when")}
              style={{ backgroundColor: theme.primary }}
              className="rounded-3xl px-6 py-4 text-sm font-semibold text-black transition-all duration-200 hover:brightness-110"
            >
              Open When Cards
            </button>
          </div>
        </div>
      </section>

      <section className="relative z-10 px-6 pb-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 h-px w-full bg-white/10" />
            <p className="text-center text-sm uppercase tracking-[0.35em] text-white/50">
              From Sahil Lather
            </p>
            <p className="mt-4 text-center text-lg leading-8 text-white/75">
              {creatorNotes[selectedMood.id]}
            </p>
          </div>
        </div>
      </section>

      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/50 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />

      <MusicControl
        isPlaying={music.isPlaying}
        isMuted={music.isMuted}
        toggle={music.toggle}
        volume={music.volume}
        setVolume={music.setVolume}
        track={music.track}
        currentJamendoTrack={music.currentJamendoTrack}
        isLoading={music.isLoading}
      />

      <AchievementToast
        achievement={pendingAchievement}
        onDismiss={dismissAchievement}
      />
    </main>
  );
}
