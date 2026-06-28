"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MOODS, DEFAULT_MOOD_ID } from "@/constants";
import { getMoodTheme } from "@/lib/mood/themeEngine";
import type { AiPersonality } from "@/lib/ai/personalities";
import { useAuth } from "@/hooks/useAuth";
import { trackSigmaMessage } from "@/lib/achievements/achievementEngine";
import { useAchievements } from "@/hooks/useAchievements";
import { AchievementToast } from "@/components/achievements/AchievementToast";
import { Navbar } from "@/components/layout/Navbar";
import Link from "next/link";

interface AIChatPageProps {
  mood: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isTransition?: boolean;
}

const CHAT_PERSONALITIES: {
  id: AiPersonality;
  label: string;
  emoji: string;
  tagline: string;
  color: string;
}[] = [
  { id: "sigma",        label: "Sigma",       emoji: "😎", tagline: "Cold truth. No excuses.",         color: "from-zinc-800 to-zinc-900 border-yellow-500/30"    },
  { id: "friend",       label: "Friend",       emoji: "🤝", tagline: "Real talk. Real care.",           color: "from-blue-900 to-blue-950 border-blue-500/30"      },
  { id: "love",         label: "Love",         emoji: "❤️", tagline: "Soft, sincere, and true.",        color: "from-rose-900 to-rose-950 border-rose-500/30"      },
  { id: "motivator",    label: "Coach",        emoji: "💪", tagline: "Fire when you need it.",          color: "from-orange-900 to-orange-950 border-orange-500/30" },
  { id: "roast",        label: "Roast",        emoji: "😂", tagline: "Funny. Sharp. Kinda true.",       color: "from-red-900 to-red-950 border-red-500/30"         },
  { id: "therapist",    label: "Therapist",    emoji: "🧠", tagline: "Here to help you understand.",    color: "from-teal-900 to-teal-950 border-teal-500/30"      },
  { id: "gym",          label: "Gym Coach",    emoji: "🏋️", tagline: "Body and mind, both.",            color: "from-green-900 to-green-950 border-green-500/30"   },
  { id: "career",       label: "Career",       emoji: "💼", tagline: "Strategy. Direction. Growth.",    color: "from-indigo-900 to-indigo-950 border-indigo-500/30" },
  { id: "philosopher",  label: "Philosopher",  emoji: "🌌", tagline: "A different lens entirely.",      color: "from-violet-900 to-violet-950 border-violet-500/30" },
  { id: "poet",         label: "Poet",         emoji: "✍️", tagline: "Feel it through words.",          color: "from-pink-900 to-pink-950 border-pink-500/30"      },
  { id: "sigma_female", label: "Nova",         emoji: "⚡", tagline: "Sharp. Elegant. Unbothered.",     color: "from-purple-900 to-purple-950 border-purple-500/30" },
  { id: "villain",      label: "Villain",      emoji: "🎭", tagline: "Chess, not checkers.",            color: "from-slate-900 to-slate-950 border-slate-500/30"   },
];

const STARTER_PROMPTS: Partial<Record<AiPersonality, string[]>> = {
  sigma:        ["I keep procrastinating everything", "How do I stop caring what people think", "I feel stuck and don't know why"],
  friend:       ["I'm having a rough day", "I don't know what to do about this situation", "I just need to talk to someone"],
  love:         ["I miss someone", "I don't know if I love them anymore", "How do I open my heart again"],
  motivator:    ["I've been losing motivation", "I want to make a big change", "I keep giving up on my goals"],
  roast:        ["Roast my excuses", "I've been lazy lately", "Tell me the hard truth about my situation"],
  therapist:    ["I've been feeling anxious", "I don't understand why I feel this way", "I keep repeating the same patterns"],
  gym:          ["I can't stay consistent with workouts", "I'm struggling with body image", "How do I build discipline"],
  career:       ["I hate my job but need the money", "I want to switch careers", "I feel behind compared to others"],
  philosopher:  ["What's the point of all this", "I'm questioning everything lately", "Does anything actually matter"],
  poet:         ["I can't express how I feel", "Something beautiful happened today", "I'm carrying something heavy"],
  sigma_female: ["I keep shrinking myself for others", "How do I set better boundaries", "I want to stop people-pleasing"],
  villain:      ["Everyone underestimates me", "I want to make a power move", "How do I outsmart this situation"],
};

const PERSONALITY_TRANSITIONS: Record<AiPersonality, string> = {
  sigma:        "Sigma mode. I've read the room. Let's cut through the noise.",
  friend:       "Hey, I've got you. Tell me what's going on — I'm listening.",
  love:         "I'm here now. Whatever you're feeling, let's sit with it together. 💙",
  motivator:    "Alright, I'm in. Whatever we were talking about — let's turn it into fuel. 🔥",
  roast:        "Oh interesting... I've seen this conversation. This is genuinely concerning. 😂 Let's go.",
  therapist:    "I've been following along. There's a lot here worth exploring. Where do you want to start?",
  gym:          "I caught up. Now let's channel whatever this is into something physical and powerful. 💪",
  career:       "Noted everything. Let me give you the strategic lens on this situation.",
  philosopher:  "I've observed. Now let me offer you a completely different way to see all of this.",
  poet:         "I've felt the weight of this conversation. Let me speak to it differently... ✍️",
  sigma_female: "I see exactly what's happening here. Unbothered. Let's be precise. ⚡",
  villain:      "Fascinating. I've assessed the situation. Now let's think several moves ahead. 🎭",
  // Legacy personalities kept for API compatibility
  support:      "I'm here now. Let's take this slowly and carefully.",
  savage:       "Got the full picture. Time to be brutally honest.",
  study:        "I've reviewed the situation. Let's approach this systematically.",
  pickup:       "Interesting dynamics here. Let me reframe this for you.",
  future:       "I remember this moment. This is where it all changed.",
};

function timeLabel(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function AIChatPage({ mood }: AIChatPageProps) {
  const moodId = Object.prototype.hasOwnProperty.call(MOODS, mood) ? mood : DEFAULT_MOOD_ID;
  const selectedMood = MOODS[moodId as keyof typeof MOODS] ?? MOODS[DEFAULT_MOOD_ID];
  const theme = getMoodTheme(moodId as keyof typeof MOODS);

  const [personality, setPersonality]           = useState<AiPersonality>("sigma");
  const [messages, setMessages]                 = useState<Message[]>([]);
  const [input, setInput]                       = useState("");
  const [isLoading, setIsLoading]               = useState(false);
  const [isTyping, setIsTyping]                 = useState(false);
  const [showPersonalities, setShowPersonalities] = useState(false);

  const previousPersonalityRef = useRef<AiPersonality>("sigma");

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLTextAreaElement>(null);

  const { user } = useAuth();
  const {
    pendingAchievement,
    trigger: triggerAchievement,
    dismiss: dismissAchievement,
  } = useAchievements(user?.id);

  const currentPersonality =
    CHAT_PERSONALITIES.find((p) => p.id === personality) ?? CHAT_PERSONALITIES[0];
  const starters = STARTER_PROMPTS[personality] ?? STARTER_PROMPTS.sigma ?? [];

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Clear chat when personality changes — REPLACED BY transition injection below
  // (old clear-on-switch useEffect removed)

  // Inject a transition message when personality switches mid-conversation
  useEffect(() => {
    if (previousPersonalityRef.current === personality) return;

    if (messages.length > 0) {
      const transitionMsg: Message = {
        role:         "assistant",
        content:      PERSONALITY_TRANSITIONS[personality],
        timestamp:    new Date(),
        isTransition: true,
      };
      setMessages((prev) => [...prev, transitionMsg]);
    }

    previousPersonalityRef.current = personality;
    setInput("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personality]);

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      role:      "user",
      content:   trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    setIsTyping(true);

    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }

    try {
      const conversationHistory = messages
        .filter((m) => !m.isTransition)
        .map((m) => ({
          role:    m.role,
          content: m.content,
        }));

      const res = await fetch("/api/ai/chat", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          personality,
          mood: moodId,
          conversationHistory,
        }),
      });

      const data = await res.json();
      setIsTyping(false);

      const assistantMsg: Message = {
        role:      "assistant",
        content:   data.response || "Something went wrong. Try again.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (personality === "sigma" && user?.id) {
        trackSigmaMessage(user.id, trimmed).then(() => {
          triggerAchievement({ type: "sigma_message" });
        });
      }
    } catch {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          role:      "assistant",
          content:   "Connection issue. Please try again.",
          timestamp: new Date(),
        },
      ]);
    }

    setIsLoading(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function useStarter(prompt: string) {
    setInput(prompt);
    inputRef.current?.focus();
  }

  // Suppress unused theme variable warning — keep for potential future background use
  void theme;

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-4 pt-20 pb-6 gap-4">

        {/* ── PERSONALITY SELECTOR ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-3"
        >
          {/* Active personality pill */}
          <button
            onClick={() => setShowPersonalities(!showPersonalities)}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl border bg-gradient-to-r ${currentPersonality.color} hover:opacity-90 transition-all`}
          >
            <span className="text-3xl">{currentPersonality.emoji}</span>
            <div className="flex-1 text-left">
              <p className="text-white font-bold">{currentPersonality.label}</p>
              <p className="text-white/60 text-sm">{currentPersonality.tagline}</p>
            </div>
            <motion.span
              animate={{ rotate: showPersonalities ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className="text-white/40 text-lg"
            >
              ▾
            </motion.span>
          </button>

          {/* Personality grid */}
          <AnimatePresence>
            {showPersonalities && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-3 sm:grid-cols-4 gap-2 overflow-hidden"
              >
                {CHAT_PERSONALITIES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setPersonality(p.id);
                      setShowPersonalities(false);
                      inputRef.current?.focus();
                    }}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-center ${
                      personality === p.id
                        ? "border-purple-500 bg-purple-500/20"
                        : "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10"
                    }`}
                  >
                    <span className="text-2xl">{p.emoji}</span>
                    <span className="text-xs text-white/70 font-medium leading-tight">
                      {p.label}
                    </span>
                    <span className="text-xs text-white/30 leading-tight hidden sm:block">
                      {p.tagline}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── CHAT AREA ────────────────────────────────────────────── */}
        <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden flex flex-col min-h-[420px]">

          {/* Messages scroll area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">

            {/* Empty state with starters */}
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col items-center justify-center h-full gap-6 py-12"
              >
                <div className="text-7xl">{currentPersonality.emoji}</div>
                <div className="text-center space-y-2">
                  <p className="text-white/60 text-lg font-medium">
                    {currentPersonality.label}
                  </p>
                  <p className="text-white/30 text-sm">{currentPersonality.tagline}</p>
                </div>

                <div className="space-y-2 w-full max-w-sm">
                  <p className="text-white/20 text-xs text-center uppercase tracking-widest">
                    Start with...
                  </p>
                  {starters.map((s, idx) => (
                    <motion.button
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + idx * 0.1 }}
                      onClick={() => useStarter(s)}
                      className="w-full text-left px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white/60 text-sm hover:border-purple-500/40 hover:text-white hover:bg-white/10 transition-all"
                    >
                      {s}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Message bubbles */}
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex gap-3 ${
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      msg.role === "user"
                        ? "bg-purple-500 text-white"
                        : "bg-white/10 text-white"
                    }`}
                  >
                    {msg.role === "user" ? "U" : currentPersonality.emoji}
                  </div>

                  {/* Bubble + timestamp */}
                  <div
                    className={`max-w-[75%] space-y-1 flex flex-col ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-purple-500/80 text-white rounded-tr-sm"
                          : msg.isTransition
                          ? "bg-white/5 text-white/50 rounded-tl-sm border border-white/5 italic text-xs"
                          : "bg-white/10 text-white/90 rounded-tl-sm border border-white/10"
                      }`}
                    >
                      {msg.isTransition && (
                        <span className="text-white/30 text-xs not-italic block mb-1">
                          — switched to {CHAT_PERSONALITIES.find((p) => p.id === personality)?.label}
                        </span>
                      )}
                      {msg.content}
                    </div>
                    <span className="text-white/20 text-xs px-1">
                      {timeLabel(msg.timestamp)}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="flex gap-3 items-center"
                >
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm">
                    {currentPersonality.emoji}
                  </div>
                  <div className="bg-white/10 border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5 items-center">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          delay:   i * 0.15,
                        }}
                        className="w-2 h-2 rounded-full bg-white/60"
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={bottomRef} />
          </div>

          {/* ── INPUT AREA ── */}
          <div className="border-t border-white/10 p-4">
            <div className="flex gap-3 items-end">
              <textarea
                ref={inputRef}
                className="flex-1 resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 transition-colors text-sm leading-relaxed min-h-[44px] max-h-32"
                placeholder={`Message ${currentPersonality.label}...`}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height =
                    Math.min(e.target.scrollHeight, 128) + "px";
                }}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                  input.trim() && !isLoading
                    ? "bg-purple-500 hover:bg-purple-400 text-white shadow-lg shadow-purple-500/30"
                    : "bg-white/5 text-white/20 cursor-not-allowed"
                }`}
                aria-label="Send message"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M14 8L2 2l4 6-4 6 12-6z" fill="currentColor" />
                  </svg>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between mt-2 px-1">
              <span className="text-white/20 text-xs">
                Enter to send · Shift+Enter for new line
              </span>
              {messages.length > 0 && (
                <button
                  onClick={() => setMessages([])}
                  className="text-white/20 hover:text-white/50 text-xs transition-colors"
                >
                  Clear chat
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── BOTTOM LINKS ────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-1">
          <Link
            href={`/experience/${selectedMood.id}`}
            className="text-sm text-white/30 hover:text-white/60 transition-colors"
          >
            ← Back to {selectedMood.name} experience
          </Link>
          <Link
            href="/mood"
            className="text-sm text-purple-400/60 hover:text-purple-400 transition-colors"
          >
            Change mood
          </Link>
        </div>
      </div>

      <AchievementToast
        achievement={pendingAchievement}
        onDismiss={dismissAchievement}
      />
    </main>
  );
}
