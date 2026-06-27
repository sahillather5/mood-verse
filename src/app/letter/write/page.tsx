"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { saveFutureLetter } from "@/lib/supabase/futureLetters";

const MOOD_OPTIONS = [
  { id: "happy",       emoji: "😊", label: "Happy"       },
  { id: "birthday",    emoji: "🥳", label: "Birthday"    },
  { id: "love",        emoji: "❤️", label: "Love"        },
  { id: "friendship",  emoji: "🤝", label: "Friendship"  },
  { id: "motivation",  emoji: "💪", label: "Motivation"  },
  { id: "sigma",       emoji: "😎", label: "Sigma"       },
  { id: "sad",         emoji: "😔", label: "Sad"         },
  { id: "lonely",      emoji: "🌧️", label: "Lonely"      },
  { id: "heartbroken", emoji: "💔", label: "Heartbroken" },
  { id: "stressed",    emoji: "😰", label: "Stressed"    },
  { id: "angry",       emoji: "😤", label: "Angry"       },
  { id: "confused",    emoji: "🤔", label: "Confused"    },
  { id: "achievement", emoji: "🏆", label: "Achievement" },
];

const UNLOCK_OPTIONS = [
  { months: 1,  label: "1 Month",  description: "A short journey ahead" },
  { months: 3,  label: "3 Months", description: "A season from now"     },
  { months: 6,  label: "6 Months", description: "Half a year later"     },
  { months: 12, label: "1 Year",   description: "A full year from now"  },
];

function getUnlockDate(
  months: number,
  customDate: string,
  useCustom: boolean
): string {
  if (useCustom && customDate) return new Date(customDate).toISOString();
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
}

function formatUnlockDate(
  months: number,
  customDate: string,
  useCustom: boolean
): string {
  const d = new Date(getUnlockDate(months, customDate, useCustom));
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function WriteLetterPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [step, setStep] = useState(1);
  const [recipientType, setRecipientType] = useState<
    "self" | "friend" | "partner" | null
  >(null);
  const [recipientName, setRecipientName]   = useState("");
  const [authorName, setAuthorName]         = useState(user?.username ?? "");
  const [letterContent, setLetterContent]   = useState("");
  const [moodId, setMoodId]                 = useState("happy");
  const [unlockMonths, setUnlockMonths]     = useState(1);
  const [customDate, setCustomDate]         = useState("");
  const [useCustomDate, setUseCustomDate]   = useState(false);
  const [isSubmitting, setIsSubmitting]     = useState(false);
  const [error, setError]                   = useState("");

  const recipientPlaceholder =
    (
      {
        self:    "What do you call your future self?",
        friend:  "Your friend's name",
        partner: "Your partner's name",
      } as Record<string, string>
    )[recipientType ?? ""] ?? "Recipient's name";

  async function handleSubmit() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError("");

    try {
      const letter = await saveFutureLetter({
        author_id:      user?.id ?? null,
        author_name:    authorName,
        recipient_type: recipientType as "self" | "friend" | "partner",
        recipient_name: recipientName,
        letter_content: letterContent,
        mood_id:        moodId,
        unlock_at:      getUnlockDate(unlockMonths, customDate, useCustomDate),
      });
      router.push(`/letter/confirmed/${letter.token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 transition-colors";

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white px-6 py-16">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-10">
          <p className="text-sm uppercase tracking-[0.28em] text-purple-400 mb-3">
            Future Letters
          </p>
          <h1 className="text-4xl font-bold text-white">Write a Letter</h1>
          <p className="text-white/50 mt-2">
            Seal it. Send it. Open it when the time is right.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-3 mb-10">
          {[1, 2, 3].map((s, i) => (
            <div key={s} className="flex items-center gap-3 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 flex-shrink-0 ${
                  step > s
                    ? "bg-purple-500/40 text-purple-300"
                    : step === s
                    ? "bg-purple-500 text-white"
                    : "bg-white/10 text-white/30"
                }`}
              >
                {step > s ? "✓" : s}
              </div>
              {i < 2 && (
                <div
                  className={`flex-1 h-px transition-all duration-300 ${
                    step > s + 1 ? "bg-purple-500/40" : "bg-white/10"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* ── STEP 1 ── */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">
                  Who is this letter for?
                </h2>

                <div className="space-y-3">
                  {[
                    { type: "self"    as const, emoji: "🪞", title: "To Myself",   desc: "A message to your future self" },
                    { type: "friend"  as const, emoji: "🤝", title: "To a Friend", desc: "For someone who means a lot"   },
                    { type: "partner" as const, emoji: "❤️", title: "To My Partner", desc: "For the one you love"        },
                  ].map((opt) => (
                    <div
                      key={opt.type}
                      onClick={() => setRecipientType(opt.type)}
                      className={`rounded-2xl border p-6 cursor-pointer transition-all duration-200 ${
                        recipientType === opt.type
                          ? "border-purple-500 bg-purple-500/10"
                          : "border-white/10 bg-white/5 hover:border-white/30"
                      }`}
                    >
                      <div className="text-4xl mb-2">{opt.emoji}</div>
                      <div className="text-xl font-bold text-white">{opt.title}</div>
                      <div className="text-white/60 text-sm mt-1">{opt.desc}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <input
                    className={inputClass}
                    placeholder="Your name"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                  />
                  <input
                    className={inputClass}
                    placeholder={recipientPlaceholder}
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                </div>

                <button
                  disabled={
                    !recipientType ||
                    !authorName.trim() ||
                    !recipientName.trim()
                  }
                  onClick={() => setStep(2)}
                  className={`w-full py-4 rounded-2xl font-medium transition-all duration-200 ${
                    recipientType && authorName.trim() && recipientName.trim()
                      ? "bg-purple-500 hover:bg-purple-400 text-white"
                      : "bg-white/5 text-white/20 cursor-not-allowed"
                  }`}
                >
                  Continue →
                </button>
              </div>
            )}

            {/* ── STEP 2 ── */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    Write your letter
                  </h2>
                  <p className="text-white/50 text-sm mt-1">
                    To {recipientName} ·{" "}
                    {recipientType === "self"
                      ? "From your past self"
                      : `From ${authorName}`}
                  </p>
                </div>

                <textarea
                  className={`${inputClass} resize-none leading-relaxed`}
                  rows={10}
                  maxLength={2000}
                  placeholder={`Dear ${recipientName},\n\nWhen you read this...`}
                  value={letterContent}
                  onChange={(e) => setLetterContent(e.target.value)}
                />
                <p className="text-xs text-white/30 text-right -mt-3">
                  {letterContent.length} / 2000
                </p>

                <div>
                  <p className="text-sm text-white/50 mb-3">
                    Choose the mood for this letter
                  </p>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {MOOD_OPTIONS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setMoodId(m.id)}
                        className={`rounded-xl border p-2 flex flex-col items-center gap-1 cursor-pointer transition-all duration-200 ${
                          moodId === m.id
                            ? "border-purple-500 bg-purple-500/20"
                            : "border-white/10 bg-white/5 hover:border-white/20"
                        }`}
                      >
                        <span className="text-xl">{m.emoji}</span>
                        <span className="text-xs text-white/50">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="px-6 py-4 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all"
                  >
                    ← Back
                  </button>
                  <button
                    disabled={letterContent.trim().length < 20}
                    onClick={() => setStep(3)}
                    className={`flex-1 py-4 rounded-2xl font-medium transition-all duration-200 ${
                      letterContent.trim().length >= 20
                        ? "bg-purple-500 hover:bg-purple-400 text-white"
                        : "bg-white/5 text-white/20 cursor-not-allowed"
                    }`}
                  >
                    Continue →
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 3 ── */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">
                  When should this letter unlock?
                </h2>

                <div className="grid grid-cols-2 gap-3">
                  {UNLOCK_OPTIONS.map((opt) => (
                    <div
                      key={opt.months}
                      onClick={() => {
                        setUnlockMonths(opt.months);
                        setUseCustomDate(false);
                      }}
                      className={`rounded-2xl border p-5 cursor-pointer transition-all duration-200 text-center ${
                        unlockMonths === opt.months && !useCustomDate
                          ? "border-purple-500 bg-purple-500/10"
                          : "border-white/10 bg-white/5 hover:border-white/20"
                      }`}
                    >
                      <div className="text-xl font-bold text-white">
                        {opt.label}
                      </div>
                      <div className="text-white/50 text-sm mt-1">
                        {opt.description}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <button
                    onClick={() => setUseCustomDate(!useCustomDate)}
                    className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                  >
                    {useCustomDate ? "Use preset duration" : "Choose custom date"}
                  </button>
                  {useCustomDate && (
                    <input
                      type="date"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className={`${inputClass} mt-3`}
                    />
                  )}
                </div>

                <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 p-4 text-center">
                  <p className="text-white/50 text-sm">
                    This letter will unlock on
                  </p>
                  <p className="text-xl font-bold text-purple-300 mt-1">
                    {formatUnlockDate(unlockMonths, customDate, useCustomDate)}
                  </p>
                </div>

                {error && (
                  <p className="text-red-400 text-sm text-center">{error}</p>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(2)}
                    className="px-6 py-4 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all"
                  >
                    ← Back
                  </button>
                  <button
                    disabled={isSubmitting || (useCustomDate && !customDate)}
                    onClick={handleSubmit}
                    className={`flex-1 py-4 rounded-2xl font-medium transition-all duration-200 ${
                      !isSubmitting && (!useCustomDate || customDate)
                        ? "bg-purple-500 hover:bg-purple-400 text-white"
                        : "bg-white/5 text-white/20 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting ? "Sealing..." : "Seal & Send 💌"}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
