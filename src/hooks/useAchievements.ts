"use client";

import { useState, useCallback } from "react";
import { checkAndUnlockAchievements } from "@/lib/achievements/achievementEngine";
import type { AchievementEvent } from "@/lib/achievements/achievementEngine";
import type { Achievement } from "@/constants/achievements";

export function useAchievements(userId: string | undefined) {
  const [pendingAchievement, setPendingAchievement] =
    useState<Achievement | null>(null);

  const trigger = useCallback(
    async (event: AchievementEvent) => {
      if (!userId) return;
      try {
        const unlocked = await checkAndUnlockAchievements(userId, event);
        if (unlocked.length > 0) {
          setPendingAchievement(unlocked[0]);
        }
      } catch (err) {
        console.error("[useAchievements]", err);
      }
    },
    [userId]
  );

  const dismiss = useCallback(() => setPendingAchievement(null), []);

  return { pendingAchievement, trigger, dismiss };
}
