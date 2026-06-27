"use client";

import { useEffect, useState, use, useRef } from "react";
import { motion } from "framer-motion";
import { getGiftByToken } from "@/lib/supabase/digitalGifts";
import { getAwardById } from "@/constants/awards";
import type { DigitalGift } from "@/lib/supabase/digitalGifts";
import Link from "next/link";

export default function GiftViewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

  const [gift, setGift]           = useState<DigitalGift | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound]   = useState(false);
  const [revealed, setRevealed]   = useState(false);
  const certificateRef            = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getGiftByToken(token).then((data) => {
      if (!data) setNotFound(true);
      else setGift(data);
      setIsLoading(false);
    });
  }, [token]);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </main>
    );
  }

  // ── Not found ────────────────────────────────────────────────────────────
  if (notFound || !gift) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
        <div className="text-center space-y-4">
          <div className="text-6xl">🔍</div>
          <h1 className="text-2xl font-bold">Award not found</h1>
          <Link
            href="/"
            className="inline-block px-6 py-3 rounded-2xl bg-purple-500 text-white"
          >
            Go Home
          </Link>
        </div>
      </main>
    );
  }

  const award = getAwardById(gift.award_type);

  // ── Pre-reveal ───────────────────────────────────────────────────────────
  if (!revealed) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
        <div className="text-center space-y-6 max-w-sm">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-8xl"
          >
            🎁
          </motion.div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold">You received an award!</h1>
            <p className="text-white/50">
              From{" "}
              <span className="text-white font-medium">{gift.sender_name}</span>
            </p>
          </div>

          <button
            onClick={() => setRevealed(true)}
            className="w-full px-8 py-4 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white font-medium text-lg transition-all"
          >
            Open Your Award 🎊
          </button>
        </div>
      </main>
    );
  }

  // ── Certificate ──────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white px-6 py-16">
      <div className="max-w-2xl mx-auto space-y-8">
        <motion.div
          ref={certificateRef}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className={`rounded-[2rem] border-2 ${
            award?.border ?? "border-purple-500/30"
          } bg-gradient-to-br from-white/5 to-white/0 backdrop-blur-xl p-10 text-center space-y-6 relative overflow-hidden`}
        >
          {/* Background glow */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              background: `radial-gradient(circle at center, ${
                award?.color ?? "#a855f7"
              }, transparent 70%)`,
            }}
          />

          <div className="relative z-10 space-y-6">
            <p className="text-xs uppercase tracking-[0.4em] text-white/40">
              Certificate of Award
            </p>

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="text-8xl"
            >
              {award?.emoji ?? "🏆"}
            </motion.div>

            <div className="space-y-2">
              <p className="text-white/50 text-sm">This certifies that</p>
              <h1 className="text-4xl font-black text-white">
                {gift.recipient_name}
              </h1>
              <p className="text-white/50 text-sm">has been awarded</p>
              <h2
                className={`text-2xl font-bold bg-gradient-to-r ${
                  award?.gradient ?? "from-purple-400 to-pink-400"
                } bg-clip-text text-transparent`}
              >
                {award?.name ?? gift.award_type}
              </h2>
            </div>

            {gift.ai_citation && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <p className="text-white/70 text-sm italic leading-relaxed">
                  &ldquo;{gift.ai_citation}&rdquo;
                </p>
              </motion.div>
            )}

            <div className="border-t border-white/10 pt-4 space-y-1">
              <p className="text-white/70 text-sm leading-relaxed">
                {gift.personal_message}
              </p>
              <p className="text-white/40 text-sm mt-3">— {gift.sender_name}</p>
            </div>

            <p className="text-white/20 text-xs">
              Issued by MoodVerse ·{" "}
              {new Date(gift.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col gap-3"
        >
          <button
            onClick={() => {
              import("html2canvas").then(({ default: html2canvas }) => {
                if (certificateRef.current) {
                  html2canvas(certificateRef.current, {
                    backgroundColor: "#0A0A0A",
                  }).then((canvas) => {
                    const link = document.createElement("a");
                    link.download = `${gift.recipient_name}-award.png`;
                    link.href = canvas.toDataURL();
                    link.click();
                  });
                }
              });
            }}
            className="w-full py-4 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all text-sm"
          >
            ⬇️ Download Certificate
          </button>
          <Link
            href="/gift/create"
            className="w-full py-4 rounded-2xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-medium transition-all text-center"
          >
            Send an Award to Someone
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
