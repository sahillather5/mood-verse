export interface Award {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  gradient: string;
  border: string;
}

export const AWARDS: Award[] = [
  {
    id: "best_friend",
    name: "Best Friend Award",
    emoji: "🤝",
    description: "For the one who has always been there",
    color: "#f9a8d4",
    gradient: "from-pink-500 to-rose-500",
    border: "border-pink-500/30",
  },
  {
    id: "sigma_award",
    name: "Sigma Award",
    emoji: "😎",
    description: "For the one who walks their own path",
    color: "#ffd700",
    gradient: "from-yellow-500 to-amber-500",
    border: "border-yellow-500/30",
  },
  {
    id: "motivation_medal",
    name: "Motivation Medal",
    emoji: "💪",
    description: "For the one who never gives up",
    color: "#fb923c",
    gradient: "from-orange-500 to-red-500",
    border: "border-orange-500/30",
  },
  {
    id: "legend_certificate",
    name: "Legend Certificate",
    emoji: "👑",
    description: "For the one who is simply legendary",
    color: "#a855f7",
    gradient: "from-purple-500 to-violet-500",
    border: "border-purple-500/30",
  },
  {
    id: "chaos_trophy",
    name: "Chaos Creator Trophy",
    emoji: "🌪️",
    description: "For the one who makes everything interesting",
    color: "#22d3ee",
    gradient: "from-cyan-500 to-blue-500",
    border: "border-cyan-500/30",
  },
  {
    id: "late_reply",
    name: "Late Reply Champion",
    emoji: "📵",
    description: "For the one who replies 3 days later",
    color: "#4ade80",
    gradient: "from-green-500 to-emerald-500",
    border: "border-green-500/30",
  },
  {
    id: "vibe_check",
    name: "Vibe Check Master",
    emoji: "✨",
    description: "For the one who always passes the vibe check",
    color: "#818cf8",
    gradient: "from-indigo-500 to-purple-500",
    border: "border-indigo-500/30",
  },
  {
    id: "loyalty_badge",
    name: "Loyalty Badge",
    emoji: "🛡️",
    description: "For the one who stayed when others left",
    color: "#f87171",
    gradient: "from-red-500 to-pink-500",
    border: "border-red-500/30",
  },
];

export function getAwardById(id: string): Award | undefined {
  return AWARDS.find((a) => a.id === id);
}
