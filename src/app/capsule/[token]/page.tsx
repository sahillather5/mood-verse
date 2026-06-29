"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { getCapsuleByToken, markCapsuleAsOpened } from "@/lib/supabase/capsules";
import { getMoodTheme } from "@/lib/mood/themeEngine";
import { MOODS } from "@/constants";
import { ParticleBackground } from "@/components/shared/ParticleBackground";
import type { EmotionCapsule } from "@/types/capsule";

export default function CapsuleViewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewlyCreated = searchParams.get("created") === "true";
  const [showShareBanner, setShowShareBanner] = useState(false);
  const [copied, setCopied] = useState(false);

  const [capsule, setCapsule] = useState<EmotionCapsule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (isNewlyCreated) {
      setShowShareBanner(true);
    }
  }, [isNewlyCreated]);

  function handleCopyLink() {
    const url = window.location.href.replace("?created=true", "");
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  }

  useEffect(() => {
    async function loadCapsule() {
      try {
        const data = await getCapsuleByToken(token);
        if (!data) {
          setError("Capsule not found");
          return;
        }
        setCapsule(data);
        await markCapsuleAsOpened(data.id);
      } catch (err) {
        console.error("Error loading capsule:", err);
        setError("Failed to load capsule");
      } finally {
        setLoading(false);
      }
    }

    loadCapsule();
  }, [token]);

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }} className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full mx-auto mb-4" />
          <p className="text-white/60">Loading your Emotion Capsule...</p>
        </motion.div>
      </main>
    );
  }

  if (error || !capsule) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
          <div className="text-6xl mb-4">📭</div>
          <h1 className="text-3xl font-bold text-white mb-2">Capsule Not Found</h1>
          <p className="text-white/60 mb-8">{error || "The capsule you're looking for doesn't exist or has expired."}</p>
          <button
            onClick={() => router.push("/capsule")}
            className="px-8 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold hover:shadow-lg transition-all"
          >
            Go Home
          </button>
        </motion.div>
      </main>
    );
  }

  const theme = getMoodTheme(capsule.moodId);
  const moodData = MOODS[capsule.moodId];

  if (!opened) {
    return <EnvelopeScene capsule={capsule} theme={theme} moodData={moodData} onOpen={() => setOpened(true)} />;
  }

  return (
    <>
      {showShareBanner && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-0 left-0 right-0 z-50 px-4 py-4 bg-black/90 backdrop-blur-xl border-b border-white/10"
        >
          <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 text-center sm:text-left">
              <p className="text-white font-bold text-sm">
                🎉 Capsule created successfully!
              </p>
              <p className="text-white/50 text-xs mt-0.5">
                Share this link with {capsule.recipientName}
              </p>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <button
                onClick={handleCopyLink}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  copied
                    ? "bg-green-500 text-white"
                    : "bg-purple-500 hover:bg-purple-400 text-white"
                }`}
              >
                {copied ? "✓ Copied!" : "Copy Link"}
              </button>
              <button
                onClick={() => setShowShareBanner(false)}
                className="px-4 py-2 rounded-xl text-sm text-white/50 hover:text-white border border-white/10 hover:border-white/30 transition-all"
              >
                Dismiss
              </button>
            </div>
          </div>
        </motion.div>
      )}
      <CapsuleContent capsule={capsule} theme={theme} moodData={moodData} />
    </>
  );
}

function EnvelopeScene({ capsule, theme, moodData, onOpen }: { capsule: EmotionCapsule; theme: any; moodData: any; onOpen: () => void }) {
  const [showText, setShowText] = useState(false);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 overflow-hidden" style={{ background: theme.background }}>
      <ParticleBackground />

      <motion.div className="text-center z-10">
        {/* Envelope */}
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }} className="mb-8">
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-9xl"
          >
            💌
          </motion.div>
        </motion.div>

        {/* To text */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.4 }}>
          <p className="text-white/60 uppercase tracking-widest text-sm mb-2">A message for</p>
          <h1 className="text-5xl md:text-6xl font-black text-white mb-8">{capsule.recipientName}</h1>
        </motion.div>

        {/* From text */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} className="mb-12">
          <p className="text-white/50">From {capsule.creatorName}</p>
        </motion.div>

        {/* Open button */}
        <motion.button
          onClick={() => {
            setShowText(true);
            setTimeout(onOpen, 300);
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-12 py-4 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all"
        >
          Open Capsule
        </motion.button>

        {showText && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-8">
            <p className="text-white/40 text-sm">Opening...</p>
          </motion.div>
        )}
      </motion.div>
    </main>
  );
}

function CapsuleContent({ capsule, theme, moodData }: { capsule: EmotionCapsule; theme: any; moodData: any }) {
  const [showOpening, setShowOpening] = useState(false);
  const [showAppreciation, setShowAppreciation] = useState(false);
  const [showQuote, setShowQuote] = useState(false);
  const [showStories, setShowStories] = useState(false);
  const [showSignature, setShowSignature] = useState(false);

  useEffect(() => {
    setShowOpening(true);
    const t1 = setTimeout(() => setShowAppreciation(true), 800);
    const t2 = setTimeout(() => setShowQuote(true), 1600);
    const t3 = setTimeout(() => setShowStories(true), 2400);
    const t4 = setTimeout(() => setShowSignature(true), 3200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  return (
    <main className="min-h-screen text-white overflow-hidden" style={{ background: theme.background }}>
      <ParticleBackground />

      {/* Header */}
      <header className="relative z-10 px-4 py-8 border-b border-white/10 backdrop-blur-md bg-black/20">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs text-white/50 uppercase tracking-widest">For</p>
            <h1 className="text-3xl md:text-4xl font-black">{capsule.recipientName}</h1>
          </div>
          <div className="text-right">
            <p className="text-sm text-white/60">From</p>
            <p className="text-xl font-bold">{capsule.creatorName}</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12 space-y-12">
        {/* Opening message */}
        {showOpening && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md p-8 md:p-12">
            <p className="text-xs text-white/50 uppercase tracking-widest mb-4">Opening</p>
            <TypewriterText text={capsule.openingMessage} className="text-4xl md:text-5xl font-black leading-tight" />
          </motion.section>
        )}

        {/* Appreciation */}
        {showAppreciation && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md p-8 md:p-12">
            <p className="text-xs text-white/50 uppercase tracking-widest mb-4">Why You Matter</p>
            <p className="text-lg leading-relaxed text-white/90">{capsule.appreciationText}</p>
          </motion.section>
        )}

        {/* Quote */}
        {showQuote && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md p-8 md:p-12">
            <blockquote className="text-2xl md:text-3xl italic text-white mb-4">"{capsule.quote}"</blockquote>
            <p className="text-white/60">— {capsule.quoteAuthor}</p>
          </motion.section>
        )}

        {/* Story Cards */}
        {showStories && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <p className="text-xs text-white/50 uppercase tracking-widest">Your Stories</p>
            <div className="grid md:grid-cols-3 gap-6">
              {capsule.storyCards.map((card, idx) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 hover:border-white/30 transition-colors"
                >
                  <div className="text-4xl mb-3">{card.icon}</div>
                  <h3 className="text-lg font-bold mb-2">{card.title}</h3>
                  <p className="text-white/70 text-sm leading-relaxed">{card.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Signature */}
        {showSignature && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md p-8 md:p-12 text-center">
            <p className="text-white/60 mb-2">With all my heart,</p>
            <p className="text-3xl font-black">{capsule.signature}</p>
            <p className="text-xs text-white/40 mt-6">Created with MoodVerse</p>
          </motion.section>
        )}

        {/* Stats */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.5 }} className="text-center py-8 border-t border-white/10">
          <p className="text-white/50 text-sm">View Count: {capsule.viewCount}</p>
          {capsule.openedAt && <p className="text-white/40 text-xs mt-2">Opened on {new Date(capsule.openedAt).toLocaleDateString()}</p>}
        </motion.div>
      </div>
    </main>
  );
}

function TypewriterText({ text, className }: { text: string; className: string }) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [text]);

  return <p className={className}>{displayedText}</p>;
}
