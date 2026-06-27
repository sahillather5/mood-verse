import type { MoodId } from "./mood";

export interface Quote {
  id: string;
  text: string;
  author?: string;
  source?: string;
  moodId: MoodId;
  language?: string;
  createdAt: string;
}
