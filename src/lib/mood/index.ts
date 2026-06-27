import { MOODS } from "@/constants";
import type { Mood, MoodId } from "@/types";

export function getMoodById(id: MoodId): Mood {
  return MOODS[id];
}

export function getAllMoods(): Mood[] {
  return Object.values(MOODS);
}
