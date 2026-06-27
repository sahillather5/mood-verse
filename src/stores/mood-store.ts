import { create } from "zustand";
import { DEFAULT_MOOD_ID, MOODS } from "@/constants";
import type { Mood, MoodId } from "@/types";

interface MoodState {
  activeMoodId: MoodId;
  activeMoodColor: string;
  activeMoodConfig: Mood;
  setActiveMoodId: (moodId: MoodId) => void;
}

export const useMoodStore = create<MoodState>((set) => ({
  activeMoodId: DEFAULT_MOOD_ID,
  activeMoodColor: MOODS[DEFAULT_MOOD_ID].colors.primary,
  activeMoodConfig: MOODS[DEFAULT_MOOD_ID],
  setActiveMoodId: (moodId) =>
    set({
      activeMoodId: moodId,
      activeMoodColor: MOODS[moodId].colors.primary,
      activeMoodConfig: MOODS[moodId],
    }),
}));
