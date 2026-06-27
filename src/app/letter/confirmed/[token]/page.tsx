"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { getLetterByToken } from "@/lib/supabase/futureLetters";
import type { FutureLetter } from "@/lib/supabase/futureLetters";
import Link from "next/link";

export default function LetterSentPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const router = useRouter();
  const [letter, setLetter]   = useState<FutureLetter | null>(null);
  const [copied, setCopied]   = useState(false);
  const [origin, setOrigin]   = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    getLetterByToken(token).then(setLetter);
  }, [token]);

  function copyLink() {
    navigator.clipboard.writeText(`${origin}/letter/${token}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  // suppress unused-variable warning — router kept for potential future use
  void router;

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-8">
        <motion.div
          animate={{ rotate: [0, -5, 5, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="text-8xl"
        >
          💌
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-3"
        >
          <h1 className="text-3xl font-bold text-white">
            Your letter has been sealed
          </h1>
          {letter && (
            <p className="text-white/50">
              Opens on{" "}
              <span className="text-purple-300 font-medium">
                {formatDate(letter.unlock_at)}
              </span>
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3"
        >
          <p className="text-white/50 text-sm">Share this link</p>
          <p className="text-purple-300 text-sm break-all font-mono">
            {origin}/letter/{token}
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
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col gap-3"
        >
          <Link
            href="/letter/write"
            className="py-3 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-all text-sm"
          >
            Write another letter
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
