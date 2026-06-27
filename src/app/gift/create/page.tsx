"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { saveDigitalGift } from "@/lib/supabase/digitalGifts";
import { AWARDS } from "@/constants/awards";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 transition-colors";

export default function CreateGiftPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [step, setStep]                   = useState(1);
  const [selectedAward, setSelectedAward] = useState<string | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName]       = useState(user?.username ?? "");
  const [personalMessage, setPersonalMessage] = useState("");
  const [isSubmitting, setIsSubmitting]   = useState(false);
  const [error, setError]                 = useState("");

  const award = AWARDS.find((a) => a.id === selectedAward);

  async function handleSubmit() {
    if (
      !selectedAward ||
      !recipientName.trim() ||
      !senderName.trim() ||
      !personalMessage.trim()
    )
      return;

    setIsSubmitting(true);
    setError("");

    try {
      // Generate AI citation — optional, continue without it on failure
      let aiCitation: string | null = null;
      try {
        const res = await fetch("/api/ai/generate-citation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientName,
            senderName,
            awardName:        award?.name,
            awardDescription: award?.description,
          }),
        });
        const data = await res.json();
        aiCitation = data.citation ?? null;
      } catch {
        // silently skip
      }

      const gift = await saveDigitalGift({
        sender_id:       user?.id ?? null,
        sender_name:     senderName,
        recipient_name:  recipientName,
        award_type:      selectedAward,
        personal_message: personalMessage,
        ai_citation:     aiCitation,
      });

      router.push(`/gift/sent/${gift.token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white px-6 py-16">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-10">
          <p className="text-sm uppercase tracking-[0.28em] text-purple-400 mb-3">
            Digital Gifts
          </p>
          <h1 className="text-4xl font-bold text-white">Send an Award</h1>
          <p className="text-white/50 mt-2">
            Recognize someone with a personalized digital award.
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3 mb-10">
          {[1, 2].map((s, i) => (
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
              {i < 1 && (
                <div
                  className={`flex-1 h-px transition-all duration-300 ${
                    step > s + 1 ? "bg-purple-500/40" : "bg-white/10"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* ── STEP 1 — Choose Award ── */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold">Choose an Award</h2>

                <div className="grid grid-cols-2 gap-3">
                  {AWARDS.map((a) => (
                    <div
                      key={a.id}
                      onClick={() => setSelectedAward(a.id)}
                      className={`rounded-2xl border p-5 cursor-pointer transition-all duration-200 ${
                        selectedAward === a.id
                          ? `${a.border} bg-white/10`
                          : "border-white/10 bg-white/5 hover:border-white/30"
                      }`}
                    >
                      <div className="text-3xl mb-2">{a.emoji}</div>
                      <div className="text-sm font-bold text-white">{a.name}</div>
                      <div className="text-xs text-white/50 mt-1">
                        {a.description}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  disabled={!selectedAward}
                  onClick={() => setStep(2)}
                  className={`w-full py-4 rounded-2xl font-medium transition-all duration-200 ${
                    selectedAward
                      ? "bg-purple-500 hover:bg-purple-400 text-white"
                      : "bg-white/5 text-white/20 cursor-not-allowed"
                  }`}
                >
                  Continue →
                </button>
              </div>
            )}

            {/* ── STEP 2 — Recipient + message ── */}
            {step === 2 && award && (
              <div className="space-y-6">
                {/* Award preview */}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 flex items-center gap-4">
                  <div className="text-4xl">{award.emoji}</div>
                  <div>
                    <div className="text-white font-bold">{award.name}</div>
                    <div className="text-white/50 text-sm">
                      {award.description}
                    </div>
                  </div>
                </div>

                <h2 className="text-2xl font-bold">Who is this for?</h2>

                <div className="space-y-3">
                  <input
                    className={inputClass}
                    placeholder="Recipient's name"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                  <input
                    className={inputClass}
                    placeholder="Your name"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                  />
                  <textarea
                    className={`${inputClass} resize-none`}
                    rows={4}
                    maxLength={300}
                    placeholder="Write a personal message..."
                    value={personalMessage}
                    onChange={(e) => setPersonalMessage(e.target.value)}
                  />
                  <p className="text-xs text-white/30 text-right">
                    {personalMessage.length} / 300
                  </p>
                </div>

                {error && (
                  <p className="text-red-400 text-sm text-center">{error}</p>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="px-6 py-4 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all"
                  >
                    ← Back
                  </button>
                  <button
                    disabled={
                      isSubmitting ||
                      !recipientName.trim() ||
                      !senderName.trim() ||
                      !personalMessage.trim()
                    }
                    onClick={handleSubmit}
                    className={`flex-1 py-4 rounded-2xl font-medium transition-all duration-200 ${
                      !isSubmitting &&
                      recipientName.trim() &&
                      senderName.trim() &&
                      personalMessage.trim()
                        ? `bg-gradient-to-r ${award.gradient} text-white`
                        : "bg-white/5 text-white/20 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting
                      ? "Generating Award..."
                      : `Send ${award.emoji} Award`}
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
