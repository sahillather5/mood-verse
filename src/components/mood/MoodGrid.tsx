"use client";

import type { MoodId } from "@/types";
import { MOOD_LIST } from "@/constants";
import { MoodCard } from "./MoodCard";

interface MoodGridProps {
  onMoodSelect: (moodId: MoodId) => void;
}

export function MoodGrid({ onMoodSelect }: MoodGridProps) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5 justify-items-center">
      {MOOD_LIST.map((mood) => (
        <MoodCard key={mood.id} mood={mood} onSelect={onMoodSelect} />
      ))}
    </div>
  );
}
