export type OpenWhenCategory = "sad" | "lonely" | "motivation" | "angry" | "stressed" | "miss-someone" | "happy" | "heartbroken";

export interface OpenWhenCard {
  category: OpenWhenCategory;
  label: string;
  emoji: string;
  color: string;
  bgGradient: string;
  messages: string[];
  quotes: string[];
  actions: string[];
}

const openWhenCards: Record<OpenWhenCategory, OpenWhenCard> = {
  sad: {
    category: "sad",
    label: "Open When You Feel Sad",
    emoji: "🌧️",
    color: "from-blue-600 to-blue-900",
    bgGradient: "from-blue-900 via-slate-900 to-blue-950",
    messages: [
      "It's okay to feel sad. Sadness is not weakness—it's proof that you love deeply and feel things fully. This moment will pass, and you'll find your light again.",
      "I know today feels heavy. But here's what I know about you: you've survived every hard day so far. You're stronger than you think, even when you don't feel it.",
      "Sadness is like rain. It feels endless, but it always ends. And when it does, the world is somehow fresher, greener, more alive. You're going through something that will make you more beautiful on the other side.",
    ],
    quotes: [
      "The cure for anything is salt water: sweat, tears, or the sea. — Isak Dinesen",
      "Sorrow is how we learn to love. — David Grossman",
      "The night is darkest just before the dawn. — Thomas Fuller",
    ],
    actions: [
      "Call someone who makes you feel less alone",
      "Take a walk in nature and let yourself feel everything",
      "Write down three things you're grateful for, no matter how small",
    ],
  },
  lonely: {
    category: "lonely",
    label: "Open When You Feel Lonely",
    emoji: "🌙",
    color: "from-purple-600 to-purple-900",
    bgGradient: "from-purple-900 via-slate-900 to-purple-950",
    messages: [
      "Hey. I know it feels like no one is there. But someone thought of you enough to leave this here. You are not forgotten.",
      "Loneliness is painful, but it also means you have a heart capable of deep connection. The very fact that you feel alone means you're meant for belonging.",
      "You are not alone in this feeling. Right now, someone across the world is feeling exactly what you feel. You're part of something bigger than yourself.",
    ],
    quotes: [
      "Loneliness is a sign you are in desperate need of yourself. — Rupi Kaur",
      "We are all alone. Born alone, die alone. But in between, we can connect. — David Benioff",
      "I used to think the worst thing in life was to end up alone. It's not. The worst thing in life is to end up with people who make you feel alone. — Robin Williams",
    ],
    actions: [
      "Reach out to one person and tell them you're thinking of them",
      "Join an online community about something you love",
      "Treat yourself like you would treat your best friend",
    ],
  },
  motivation: {
    category: "motivation",
    label: "Open When You Need Motivation",
    emoji: "⚡",
    color: "from-yellow-500 to-orange-600",
    bgGradient: "from-amber-900 via-slate-900 to-orange-950",
    messages: [
      "You've done hard things before. You survived moments that felt impossible. This is no different. You have what it takes.",
      "The only way out is through. One step, one breath, one moment at a time. You don't need to see the whole staircase. Just the next step.",
      "I believe in you. Not just when you're at your best, but right now, in this moment of doubt. You are capable of more than you know.",
    ],
    quotes: [
      "The future is created by what you do today, not tomorrow. — Bill Gates",
      "Don't watch the clock; do what it does. Keep going. — Sam Levenson",
      "You are braver than you believe, stronger than you seem, and smarter than you think. — A.A. Milne",
    ],
    actions: [
      "Do one small thing you've been putting off",
      "Remind yourself of a time you overcame something hard",
      "Take a cold shower or run—reset your nervous system",
    ],
  },
  angry: {
    category: "angry",
    label: "Open When You Feel Angry",
    emoji: "🔥",
    color: "from-red-600 to-red-900",
    bgGradient: "from-red-900 via-slate-900 to-orange-950",
    messages: [
      "Your anger is valid. It's a signal that something matters to you, that a boundary was crossed. Feel it. Don't bury it. But also, don't let it consume you.",
      "Anger is just hurt's way of protecting itself. Under this fire, there's something tender. Take care of that part of you first.",
      "You have every right to be angry. Someone hurt you. Someone let you down. But you also have the right to forgive—not for them, but for your own peace.",
    ],
    quotes: [
      "For every minute you are angry you lose sixty seconds of happiness. — Ralph Waldo Emerson",
      "Anger makes dull men witty, but it keeps them poor. — Francis Bacon",
      "The greatest remedy for anger is delay. — Thomas Paine",
    ],
    actions: [
      "Get your body moving—punch a pillow, run, dance, scream into the void",
      "Write an angry letter to the person/situation, then burn it (safely)",
      "Ask yourself: what am I really hurt about beneath this anger?",
    ],
  },
  stressed: {
    category: "stressed",
    label: "Open When You Feel Stressed",
    emoji: "😰",
    color: "from-indigo-600 to-indigo-900",
    bgGradient: "from-indigo-900 via-slate-900 to-blue-950",
    messages: [
      "Your body is in fight-or-flight. Your nervous system doesn't know the difference between a real threat and an imagined one. Ground yourself. You are safe, right now, in this moment.",
      "You are trying to do too much. Permission granted: You don't have to do it all today. You don't have to do it all this week. Breathe. Let some things wait.",
      "Stress is a sign that you care. You're holding a lot. But you can't pour from an empty cup. Let something go. Just for today.",
    ],
    quotes: [
      "Stress is nothing more than a socially acceptable form of mental illness. — Richard Carlson",
      "You stress over things you can't control. You get anxious about the future. You get sad about the past. But right now, in this moment, you're okay.",
      "Sometimes you will go through hard times. That's when you show your strength. — Bob Marley",
    ],
    actions: [
      "Do a 5-minute breathing exercise: 4 counts in, 4 counts hold, 4 counts out",
      "Step outside for 10 minutes—let the wind or sun touch your skin",
      "Tell someone what you're stressed about. Say it out loud. Let it out.",
    ],
  },
  "miss-someone": {
    category: "miss-someone",
    label: "Open When You Miss Someone",
    emoji: "💭",
    color: "from-pink-600 to-rose-900",
    bgGradient: "from-rose-900 via-slate-900 to-pink-950",
    messages: [
      "Missing someone means you loved deeply. That feeling, as painful as it is, is beautiful. It's proof that they mattered. They still matter.",
      "The distance between you doesn't diminish what you had. The memories are still yours. The impact they had on you is permanent. They're with you in the ways they changed you.",
      "It's okay to cry. It's okay to scroll through old photos. It's okay to feel the weight of their absence. Grief is just love with nowhere to go—until you find new ways to honor it.",
    ],
    quotes: [
      "Missing someone is a small price to pay for having had them in your life. — Unknown",
      "The pain of missing you is bearable. It's when you have to stop missing someone that it becomes unbearable. — Unknown",
      "Even absence feels like presence when you love someone. — Fawn Weaver",
    ],
    actions: [
      "Write them a letter—say all the things you'd say if you could",
      "Do something that reminds you of them and celebrate that memory",
      "Tell someone else a favorite story about this person—keep their memory alive",
    ],
  },
  happy: {
    category: "happy",
    label: "Open When You Feel Happy",
    emoji: "🌟",
    color: "from-green-500 to-emerald-700",
    bgGradient: "from-emerald-900 via-slate-900 to-green-950",
    messages: [
      "Capture this moment. Feel it fully. You deserve this joy. This is what you've been working toward. You're here. You made it.",
      "Happiness looks good on you. Don't apologize for it. Don't dim it. Shine as brightly as you want to. Others' envy of your joy says nothing about your worth.",
      "Right now, in this moment, everything is okay. You don't have to fear the next moment. Just be here. Be happy. Let yourself feel light.",
    ],
    quotes: [
      "Happiness is not something ready made. It comes from your own actions. — Dalai Lama",
      "For every minute you're angry you lose sixty seconds of happiness. — Ralph Waldo Emerson",
      "The greatest happiness you can have is knowing that you don't necessarily require happiness. — William Saroyan",
    ],
    actions: [
      "Savor this moment—take a photo, write it down, tell someone",
      "Do something kind for someone else while you're in this good space",
      "Plan something to look forward to and maintain this momentum",
    ],
  },
  heartbroken: {
    category: "heartbroken",
    label: "Open When You Feel Heartbroken",
    emoji: "💔",
    color: "from-red-600 to-rose-900",
    bgGradient: "from-rose-900 via-slate-900 to-red-950",
    messages: [
      "I won't tell you it doesn't hurt. It does. But I will tell you this: heartbreak means you loved fully. And that's not a mistake. That's beautiful, even now.",
      "You will think of them at odd moments for a while. You'll see their favorite color and feel a pang. You'll hear a song. But slowly, the sharp pain becomes a soft ache, then just a memory of what was.",
      "You're grieving the future you imagined. That's real loss. Honor it. Feel it. But also know: the future is still yours to write. It just looks different now. And it will be okay.",
    ],
    quotes: [
      "Ever has it been that love knows not its own depth until the hour of separation. — Khalil Gibran",
      "The heart was meant to be broken. — Oscar Wilde",
      "Heartbreak is how we learn to love differently. — Unknown",
    ],
    actions: [
      "Let yourself cry without judgment—feel everything",
      "Delete the photos if you need to, or store them away for later",
      "Invest in yourself this week—a new hobby, book, class, or time with friends",
    ],
  },
};

export function getOpenWhenCard(category: OpenWhenCategory): OpenWhenCard {
  return openWhenCards[category];
}

export function getRandomMessage(category: OpenWhenCategory): string {
  const card = openWhenCards[category];
  return card.messages[Math.floor(Math.random() * card.messages.length)];
}

export function getRandomQuote(category: OpenWhenCategory): string {
  const card = openWhenCards[category];
  return card.quotes[Math.floor(Math.random() * card.quotes.length)];
}

export function getRandomAction(category: OpenWhenCategory): string {
  const card = openWhenCards[category];
  return card.actions[Math.floor(Math.random() * card.actions.length)];
}

export function getAllOpenWhenCards(): OpenWhenCard[] {
  return Object.values(openWhenCards);
}
