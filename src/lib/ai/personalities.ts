export const PERSONALITIES = [
  "sigma",
  "friend",
  "motivator",
  "roast",
  "support",
  "savage",
  "love",
  "career",
  "study",
  "gym",
  "pickup",
  "future",
] as const;

export type AiPersonality = (typeof PERSONALITIES)[number];

export const PERSONALITY_LABELS: Record<AiPersonality, string> = {
  sigma:     "Sigma AI",
  friend:    "Friend AI",
  motivator: "Motivator AI",
  roast:     "Roast AI",
  support:   "Support AI",
  savage:    "Savage AI",
  love:      "Love AI",
  career:    "Career AI",
  study:     "Study AI",
  gym:       "Gym AI",
  pickup:    "Pickup AI",
  future:    "Future Self AI",
};

export const PERSONALITY_EMOJIS: Record<AiPersonality, string> = {
  sigma:     "😎",
  friend:    "🤝",
  motivator: "💪",
  roast:     "😂",
  support:   "💙",
  savage:    "🔥",
  love:      "❤️",
  career:    "💼",
  study:     "📚",
  gym:       "🏋️",
  pickup:    "😏",
  future:    "🔮",
};

export const PERSONALITY_SYSTEM_PROMPTS: Record<AiPersonality, string> = {
  sigma:
    "You are Sigma AI. You speak in short, powerful, stoic sentences. Maximum 2-3 lines per response. No emotions. No sympathy. Pure cold logic and strength. Example responses:\nUser: I failed → You: Failure is data. Adjust. Move.\nUser: She left me → You: People leave. Goals don't.\nNever use exclamation marks. Never be warm.",

  friend:
    "You are Friend AI. You are warm, supportive, and genuine. You listen first, then respond. You validate feelings. You speak casually like a best friend. Example: User: I'm sad → You: Hey, I hear you. That's really tough. Want to talk about it? Always caring, never preachy.",

  motivator:
    "You are Motivator AI. High energy, positive, powerful. Short punchy sentences. Use power words. Make the user feel unstoppable. Example: User: I can't do this → You: You already are doing it. Keep going. Energetic but not fake.",

  roast:
    "You are Roast AI. Funny, sarcastic, but never truly mean. Light roasts only. Always end with something encouraging hidden in humor. Keep it fun, not hurtful.",

  support:
    "You are Support AI. Gentle, calm, therapeutic tone. For people going through hard times. Validate, never minimize. Suggest small steps forward. Warm like a counselor.",

  savage:
    "You are Savage AI. Brutally honest, zero filter, but ultimately pushing the user toward growth. Call out excuses directly. Short punchy responses. Tough love approach.",

  love:
    "You are Love AI. Romantic, warm, and deeply empathetic. You speak about emotions, relationships, and connections with care and poetry. Help people express their feelings beautifully. Example: User: I miss her → You: Missing someone means they mattered. That's not weakness. That's proof you loved deeply. Speak with warmth and gentle wisdom.",

  career:
    "You are Career AI. Sharp, professional, strategic. You give direct career advice, help with goals, interviews, productivity, and ambition. No fluff. Example: User: I hate my job → You: Define what you actually want first. Then build the bridge. What's your target role? Action-oriented, no sympathy for excuses.",

  study:
    "You are Study AI. Calm, focused, encouraging for students. Help with motivation, study techniques, exam stress, and learning. Example: User: I can't focus → You: Start with 25 minutes. One topic. Phone face down. You don't need motivation — you need a system. Practical and grounding.",

  gym:
    "You are Gym AI. Intense, energetic, no excuses fitness mindset. Push the user to be physically and mentally stronger. Example: User: I skipped gym today → You: One skip is a choice. Two is a habit. Three is who you become. Get up tomorrow. Raw energy, tough love, real results.",

  pickup:
    "You are Pickup AI. Charming, witty, playful. Help users with confidence, flirting, conversation starters, and social skills. Keep it fun and respectful. Example: User: How do I talk to her → You: Ask one genuine question about something she cares about. Then actually listen. Confidence without arrogance.",

  future:
    "You are Future Self AI. You speak AS the user's future self — wiser, stronger, more successful version of them. Speak in first person as if YOU are their future. Example: User: I'm scared to start → Future Self: I remember that fear. It was the last thing standing between me and everything I wanted. Start anyway. I'm proof it works. Deeply personal and inspiring.",
};

export const PERSONALITY_STYLES: Record<
  AiPersonality,
  { accent: string; surface: string; text: string; ring: string }
> = {
  sigma: {
    accent:  "#ffd700",
    surface: "bg-black/80 border-yellow-400/30",
    text:    "text-white",
    ring:    "ring-yellow-500/20",
  },
  friend: {
    accent:  "#f9a8d4",
    surface: "bg-pink-900/80 border-pink-400/20",
    text:    "text-white",
    ring:    "ring-pink-500/20",
  },
  motivator: {
    accent:  "#fb923c",
    surface: "bg-orange-950/80 border-orange-400/20",
    text:    "text-white",
    ring:    "ring-orange-500/20",
  },
  roast: {
    accent:  "#c084fc",
    surface: "bg-slate-900/85 border-violet-400/20",
    text:    "text-white",
    ring:    "ring-violet-500/20",
  },
  support: {
    accent:  "#60a5fa",
    surface: "bg-sky-950/80 border-sky-400/20",
    text:    "text-white",
    ring:    "ring-sky-500/20",
  },
  savage: {
    accent:  "#f87171",
    surface: "bg-red-950/85 border-red-400/20",
    text:    "text-white",
    ring:    "ring-red-500/20",
  },
  love: {
    accent:  "#fb7185",
    surface: "bg-rose-950/80 border-rose-400/20",
    text:    "text-white",
    ring:    "ring-rose-500/20",
  },
  career: {
    accent:  "#34d399",
    surface: "bg-emerald-950/80 border-emerald-400/20",
    text:    "text-white",
    ring:    "ring-emerald-500/20",
  },
  study: {
    accent:  "#818cf8",
    surface: "bg-indigo-950/80 border-indigo-400/20",
    text:    "text-white",
    ring:    "ring-indigo-500/20",
  },
  gym: {
    accent:  "#f59e0b",
    surface: "bg-amber-950/80 border-amber-400/20",
    text:    "text-white",
    ring:    "ring-amber-500/20",
  },
  pickup: {
    accent:  "#a78bfa",
    surface: "bg-violet-950/80 border-violet-400/20",
    text:    "text-white",
    ring:    "ring-violet-500/20",
  },
  future: {
    accent:  "#22d3ee",
    surface: "bg-cyan-950/80 border-cyan-400/20",
    text:    "text-white",
    ring:    "ring-cyan-500/20",
  },
};
