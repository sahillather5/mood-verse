import type { MoodId } from "./mood";

export type CapsuleVisibility = "private" | "shared" | "public";
export type CapsuleOccasion =
  | "birthday"
  | "friendship"
  | "love"
  | "support"
  | "motivation"
  | "congratulations"
  | "just-because";

export interface Capsule {
  id: string;
  userId: string;
  moodId: MoodId;
  title: string;
  content: string;
  visibility: CapsuleVisibility;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
}

export interface EmotionCapsule {
  id: string;
  token: string; // unique share token
  creatorId: string;
  creatorName: string;
  recipientName: string;
  recipientNickname?: string;
  moodId: MoodId;
  occasion: CapsuleOccasion;
  message: string;
  insideJoke?: string;
  favoriteColor?: string;
  openingMessage: string;
  appreciationText: string;
  quote: string;
  quoteAuthor?: string;
  storyCards: StoryCard[];
  signature: string;
  musicTrackId?: string;
  musicTrackName?: string;
  musicArtist?: string;
  musicAudio?: string;
  viewCount: number;
  openedAt?: string;
  createdAt: string;
  expiresAt?: string;
}

export interface StoryCard {
  id: string;
  title: string;
  description: string;
  emotion: string;
  icon: string;
}
