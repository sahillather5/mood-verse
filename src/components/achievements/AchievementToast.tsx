"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Achievement } from "@/constants/achievements";

interface AchievementToastProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

export function AchievementToast({
  achievement,
  onDismiss,
}: AchievementToastProps) {
  useEffect(() => {
    if (!achievement) return;
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [achievement, onDismiss]);

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none"
        >
          <div
            className="pointer-events-auto rounded-[2rem] border border-purple-500/30 bg-black/90 backdrop-blur-xl p-10 text-center max-w-sm w-full mx-6 shadow-2xl shadow-purple-500/20"
            onClick={onDismiss}
          >
            <p className="text-xs uppercase tracking-[0.4em] text-purple-400 mb-4">
              Achievement Unlocked
            </p>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="text-7xl mb-4"
            >
              {achievement.emoji}
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {achievement.name}
            </h2>
            <p className="text-white/60 text-sm leading-relaxed">
              {achievement.description}
            </p>
            <p className="text-white/30 text-xs mt-4">Tap to dismiss</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
