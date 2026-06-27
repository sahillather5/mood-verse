"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { MOODS, DEFAULT_MOOD_ID } from "@/constants";
import { getMoodTheme } from "@/lib/mood/themeEngine";
import type { AiPersonality } from "@/lib/ai/personalities";
import {
  PERSONALITY_EMOJIS,
  PERSONALITY_LABELS,
  PERSONALITY_STYLES,
} from "@/lib/ai/personalities";
import { ChatBubble } from "@/components/ai/ChatBubble";
import { PersonalitySelector } from "@/components/ai/PersonalitySelector";
import { useAuth } from "@/hooks/useAuth";
import { trackSigmaMessage } from "@/lib/achievements/achievementEngine";
import { useAchievements } from "@/hooks/useAchievements";
import { AchievementToast } from "@/components/achievements/AchievementToast";

interface AIChatPageProps {
  mood: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const getStarterMessage = (personality: AiPersonality, moodId: string) => {
  if (personality === "sigma" && moodId === "sad") {
    return "You're still here. That means something.";
  }

  if (personality === "friend" && moodId === "lonely") {
    return "Hey. I'm here. What's going on?";
  }

  if (personality === "motivator" && moodId === "stressed") {
    return "Let's break this down together.";
  }

  if (personality === "sigma") {
    return "Speak. I will respond with strength.";
  }

  if (personality === "friend") {
    return "Hey, I’m here. Tell me what’s on your mind.";
  }

  if (personality === "motivator") {
    return "Tell me what you want to take on today.";
  }

  if (personality === "roast") {
    return "Alright, spill it. I’ll give it to you straight with a smile.";
  }

  if (personality === "support") {
    return "I’m here for you. Share what you’re feeling when you’re ready.";
  }

  return "Tell me what you’re dealing with and I’ll answer.";
};

export function AIChatPage({ mood }: AIChatPageProps) {
  const moodId = useMemo(() => (Object.prototype.hasOwnProperty.call(MOODS, mood) ? mood : DEFAULT_MOOD_ID), [mood]);
  const selectedMood = MOODS[moodId as keyof typeof MOODS] ?? MOODS[DEFAULT_MOOD_ID];
  const theme = getMoodTheme(moodId as keyof typeof MOODS);
  const [personality, setPersonality] = useState<AiPersonality>("sigma");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const starterMessage = useMemo(() => getStarterMessage(personality, moodId), [personality, moodId]);
  const personalityStyle = PERSONALITY_STYLES[personality];

  const { user } = useAuth();
  const { pendingAchievement, trigger: triggerAchievement, dismiss: dismissAchievement } = useAchievements(user?.id);

  useEffect(() => {
    setMessages([
      {
        id: `starter-${personality}-${moodId}`,
        role: "assistant",
        content: starterMessage,
      },
    ]);
    setError(null);
  }, [personality, moodId, starterMessage]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, isLoading]);

  const handleSend = async () => {
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) {
      return;
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const pendingMessages = [...messages, userMessage];
    setMessages(pendingMessages);
    setInputValue("");
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmed,
          personality,
          mood: moodId,
          conversationHistory: pendingMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error || "AI service is unavailable right now.");
      }

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: payload?.response || "Sorry, I couldn't generate a response right now.",
      };

      setMessages((current) => [...current, assistantMessage]);

      if (personality === "sigma" && user?.id) {
        trackSigmaMessage(user.id, trimmed).then(() => {
          triggerAchievement({ type: "sigma_message" });
        });
      }
    } catch (sendError) {
      const message = sendError instanceof Error ? sendError.message : "Something went wrong. Try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <main className="min-h-screen bg-[#050508] text-white" style={{ background: theme.background }}>
      <div className="relative overflow-hidden pb-24">
        <div className="absolute inset-x-0 top-0 h-60 bg-gradient-to-b from-black/80 via-black/40 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-3xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="space-y-3">
                <p className="text-sm uppercase tracking-[0.35em] text-white/60">AI Personality Lab</p>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80">
                    <span className="text-lg">{selectedMood.emoji}</span>
                    <span>{selectedMood.name}</span>
                  </div>
                  <p className="text-sm text-white/70">Mood theme driven by your selected experience.</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/80">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10" style={{ backgroundColor: theme.primary }}>
                  {PERSONALITY_EMOJIS[personality]}
                </span>
                <div>
                  <p className="font-semibold text-white">{PERSONALITY_LABELS[personality]}</p>
                  <p className="text-xs text-white/60">Theme: {selectedMood.name}</p>
                </div>
              </div>
            </div>

            <PersonalitySelector selected={personality} onSelect={setPersonality} />
          </div>

          <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="flex min-h-[calc(100vh-220px)] flex-col rounded-[2rem] border border-white/10 bg-white/5 p-4 shadow-2xl shadow-black/20 backdrop-blur-3xl sm:p-6">
              <div className="mb-4 rounded-[1.75rem] border border-white/10 bg-black/30 p-4 text-sm text-white/70">
                Chat with {PERSONALITY_LABELS[personality]} about what you are feeling. Keep it short and direct when possible.
              </div>

              <div className="flex-1 space-y-3 overflow-hidden">
                <div className="flex flex-col gap-3 overflow-y-auto pr-2">
                  {messages.map((message) => (
                    <ChatBubble
                      key={message.id}
                      message={message.content}
                      isUser={message.role === "user"}
                      personality={personality}
                    />
                  ))}

                  {isLoading ? (
                    <div className="flex justify-start px-2 py-1">
                      <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-[2rem] ${personalityStyle.surface} p-4 shadow-xl shadow-black/20`}
                      >
                        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.28em] text-white/60">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm">
                            {PERSONALITY_EMOJIS[personality]}
                          </span>
                          Typing...
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-white/80" />
                          <span
                            className="h-2.5 w-2.5 animate-pulse rounded-full bg-white/80"
                            style={{ animationDelay: "0.15s" }}
                          />
                          <span
                            className="h-2.5 w-2.5 animate-pulse rounded-full bg-white/80"
                            style={{ animationDelay: "0.3s" }}
                          />
                        </div>
                      </motion.div>
                    </div>
                  ) : null}

                  <div ref={chatEndRef} />
                </div>
              </div>

              <form onSubmit={(event) => { event.preventDefault(); handleSend(); }} className="mt-4 rounded-[1.75rem] border border-white/10 bg-black/30 p-4 shadow-inner shadow-black/20 sm:p-5">
                <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                  <textarea
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={2}
                    placeholder="Write your message..."
                    className="min-h-[80px] w-full resize-none rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-white/30 focus:ring-1 focus:ring-white/20"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !inputValue.trim()}
                    className="inline-flex items-center justify-center rounded-3xl bg-gradient-to-r from-orange-500 to-yellow-400 px-6 py-4 text-sm font-semibold text-black transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Send
                  </button>
                </div>
                {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
              </form>
            </div>

            <aside className="space-y-6 rounded-[2rem] border border-white/10 bg-black/20 p-6 text-white/80 shadow-2xl shadow-black/20 backdrop-blur-3xl">
              <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                <h2 className="text-lg font-semibold text-white">AI Personality Notes</h2>
                <p className="mt-3 text-sm leading-6 text-white/70">
                  {PERSONALITY_LABELS[personality]} will use a unique voice, tone, and pacing. The mood selected here influences the visual style and contextual energy of your chat.
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                <h3 className="text-sm uppercase tracking-[0.32em] text-white/50">Mood spotlight</h3>
                <p className="mt-3 text-lg font-semibold text-white">{selectedMood.name}</p>
                <p className="mt-2 text-sm leading-6 text-white/70">{selectedMood.description}</p>
              </div>
              <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                <h3 className="text-sm uppercase tracking-[0.32em] text-white/50">Style preview</h3>
                <div className="mt-4 space-y-3">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-white" style={{ boxShadow: `0 0 0 1px ${personalityStyle.accent}` }}>
                    <p className="text-sm font-semibold">Accent color</p>
                    <p className="mt-2 text-sm text-white/70">{personalityStyle.accent}</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-white">
                    <p className="text-sm font-semibold">Avatar</p>
                    <p className="mt-2 text-sm text-white/70">{PERSONALITY_EMOJIS[personality]} {PERSONALITY_LABELS[personality]}</p>
                  </div>
                </div>
              </div>
            </aside>
          </section>
        </div>
      </div>

      <AchievementToast
        achievement={pendingAchievement}
        onDismiss={dismissAchievement}
      />
    </main>
  );
}
