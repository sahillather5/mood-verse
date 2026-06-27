export interface Achievement {
  id: string;
  name: string;
  emoji: string;
  description: string;
  hint: string;
  isHidden: boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "emotion_explorer",
    name: "Emotion Explorer",
    emoji: "🧭",
    description: "Visited 5 different moods",
    hint: "Explore different mood experiences",
    isHidden: false,
  },
  {
    id: "sigma_master",
    name: "Sigma Master",
    emoji: "😎",
    description: "Used Sigma AI 10 times",
    hint: "Chat with Sigma AI repeatedly",
    isHidden: false,
  },
  {
    id: "birthday_hero",
    name: "Birthday Hero",
    emoji: "🎂",
    description: "Created a Birthday capsule",
    hint: "Create a capsule with birthday occasion",
    isHidden: false,
  },
  {
    id: "mood_warrior",
    name: "Mood Warrior",
    emoji: "🔥",
    description: "Checked in 7 days in a row",
    hint: "Maintain a 7-day streak",
    isHidden: false,
  },
  {
    id: "letter_sender",
    name: "Letter Sender",
    emoji: "💌",
    description: "Sent your first future letter",
    hint: "Write and seal a future letter",
    isHidden: false,
  },
  {
    id: "capsule_creator",
    name: "Capsule Creator",
    emoji: "🫧",
    description: "Created 3 emotion capsules",
    hint: "Create multiple emotion capsules",
    isHidden: false,
  },
  {
    id: "open_heart",
    name: "Open Heart",
    emoji: "💝",
    description: "Opened 5 Open When cards",
    hint: "Explore the Open When section",
    isHidden: false,
  },
  {
    id: "hidden_legend",
    name: "Hidden Legend",
    emoji: "👑",
    description: "Explored MoodVerse for 30 days",
    hint: "???",
    isHidden: true,
  },
];
