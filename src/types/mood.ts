export type MoodId =
  | "happy"
  | "birthday"
  | "love"
  | "friendship"
  | "motivation"
  | "sigma"
  | "sad"
  | "lonely"
  | "heartbroken"
  | "stressed"
  | "angry"
  | "confused"
  | "achievement";

export interface MoodColorConfig {
  primary: string;
  secondary: string;
  background: string;
  gradient: [string, string];
  glow: string;
}

export interface Mood {
  id: MoodId;
  slug: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  background: string;
  particleStyle: string;
  musicMoodTag: string;
  colors: MoodColorConfig;
}
