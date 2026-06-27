"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { getGiftByToken } from "@/lib/supabase/digitalGifts";
import { getAwardById } from "@/constants/awards";
import type { DigitalGift } from "@/lib/supabase/digitalGifts";
import Link from "next/link";

export default function GiftSentPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [gift, setGift]     = useState<DigitalGift | null>(null);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    getGiftByToken(token).then(setGift);
  }, [token]);

  const award = gift ? getAwardById(gift.award_type) : null;

  function copyLink() {
    navigator.clipboard.writeText(`${origin}/gift/${token}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-8">
        <motion.div
          animate={{ rotate: [0, -5, 5, 0], scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="text-8xl"
        >
          {award?.emoji ?? "🏆"}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h1 className="text-3xl font-bold">Award Sent!</h1>
          {gift && (
            <p className="text-white/50">
              {award?.name} for{" "}
              <span className="text-white font-medium">
                {gift.recipient_name}
              </span>
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3"
        >
          <p className="text-white/50 text-sm">Share this link</p>
          <p className="text-purple-300 text-sm break-all font-mono">
            {origin}/gift/{token}
          </p>
          <button
            onClick={copyLink}
            className="w-full py-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-medium transition-all"
          >
            {copied ? "Copied! ✓" : "Copy Link"}
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col gap-3"
        >
          <Link
            href="/gift/create"
            className="py-3 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all text-sm"
          >
            Send another award
          </Link>
          <Link
            href="/dashboard"
            className="py-3 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all text-sm"
          >
            Go to Dashboard
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
