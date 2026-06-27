"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { EasterEgg } from "@/lib/easterEggs/easterEggEngine";

interface EasterEggToastProps {
  egg: EasterEgg | null;
  onDismiss: () => void;
}

export function EasterEggToast({ egg, onDismiss }: EasterEggToastProps) {
  useEffect(() => {
    if (!egg) return;
    const t = setTimeout(onDismiss, 5000);
    return () => clearTimeout(t);
  }, [egg, onDismiss]);

  return (
    <AnimatePresence>
      {egg && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.5, rotate: 10 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none"
        >
          <div
            className="pointer-events-auto relative max-w-sm w-full mx-6 rounded-[2rem] border border-yellow-500/30 bg-black/95 backdrop-blur-xl p-8 text-center shadow-2xl shadow-yellow-500/10 cursor-pointer"
            onClick={onDismiss}
          >
            {/* Glow */}
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-yellow-500/5 to-purple-500/5 pointer-events-none" />

            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xs uppercase tracking-[0.4em] text-yellow-500/70 mb-4"
            >
              🥚 Easter Egg Found
            </motion.p>

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="text-7xl mb-4"
            >
              {egg.emoji}
            </motion.div>

            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-bold text-white mb-3"
            >
              {egg.name}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-white/60 text-sm leading-relaxed italic"
            >
              &ldquo;{egg.message}&rdquo;
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-white/20 text-xs mt-4"
            >
              Tap to dismiss
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
