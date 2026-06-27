import { generateAIResponse } from "./gemini";
import type { CapsuleOccasion, StoryCard } from "@/types/capsule";

const occasionDescriptions: Record<CapsuleOccasion, string> = {
  birthday: "birthday celebration",
  friendship: "friendship milestone",
  love: "romantic love",
  support: "emotional support",
  motivation: "motivation and encouragement",
  congratulations: "congratulations on an achievement",
  "just-because": "just because I care",
};

const templateStoryCards: Record<CapsuleOccasion, StoryCard[]> = {
  birthday: [
    {
      id: "1",
      title: "Candle Wish",
      description: "Make a wish and blow out the candles. Every year brings new magic.",
      emotion: "joyful",
      icon: "🎂",
    },
    {
      id: "2",
      title: "Cake & Laughter",
      description: "Surrounded by those who love you, every moment tastes sweeter.",
      emotion: "grateful",
      icon: "🎉",
    },
    {
      id: "3",
      title: "Another Year Wiser",
      description: "You grow more beautiful with every passing year. Here's to your journey.",
      emotion: "hopeful",
      icon: "✨",
    },
  ],
  friendship: [
    {
      id: "1",
      title: "Shared Laughter",
      description: "The best moments are the ones spent laughing with you.",
      emotion: "joyful",
      icon: "😄",
    },
    {
      id: "2",
      title: "Through Everything",
      description: "A true friend stands beside you in every season of life.",
      emotion: "grateful",
      icon: "🤝",
    },
    {
      id: "3",
      title: "Forever Connected",
      description: "Distance means nothing when two hearts beat with the same rhythm.",
      emotion: "romantic",
      icon: "💫",
    },
  ],
  love: [
    {
      id: "1",
      title: "First Moment",
      description: "The world stopped when I first saw you. Time has only proven I was right.",
      emotion: "romantic",
      icon: "💕",
    },
    {
      id: "2",
      title: "Growing Together",
      description: "Every day with you teaches me what love truly means.",
      emotion: "hopeful",
      icon: "🌹",
    },
    {
      id: "3",
      title: "Forever & Beyond",
      description: "In a world of endless possibilities, I choose you. Always.",
      emotion: "romantic",
      icon: "💑",
    },
  ],
  support: [
    {
      id: "1",
      title: "You Are Seen",
      description: "Your struggles don't define you. Your strength does.",
      emotion: "grateful",
      icon: "👁️",
    },
    {
      id: "2",
      title: "Gentle Healing",
      description: "Healing happens in the quiet moments. I'm here through all of them.",
      emotion: "melancholic",
      icon: "🌿",
    },
    {
      id: "3",
      title: "Rising Tomorrow",
      description: "Today is hard, but you are harder. Tomorrow brings new light.",
      emotion: "hopeful",
      icon: "🌅",
    },
  ],
  motivation: [
    {
      id: "1",
      title: "Your Potential",
      description: "You have unlimited potential inside you. It's time to unleash it.",
      emotion: "energetic",
      icon: "⚡",
    },
    {
      id: "2",
      title: "Push Forward",
      description: "Every step forward, no matter how small, is a victory worth celebrating.",
      emotion: "inspired",
      icon: "🚀",
    },
    {
      id: "3",
      title: "You've Got This",
      description: "I believe in you even more than you believe in yourself. Go win.",
      emotion: "energetic",
      icon: "🏆",
    },
  ],
  congratulations: [
    {
      id: "1",
      title: "Your Victory",
      description: "You did it. Let that sink in. You actually achieved it.",
      emotion: "joyful",
      icon: "🎯",
    },
    {
      id: "2",
      title: "Earned Glory",
      description: "This success is a reflection of your dedication and brilliance.",
      emotion: "grateful",
      icon: "👑",
    },
    {
      id: "3",
      title: "What's Next",
      description: "You've proven what you're capable of. The world is watching.",
      emotion: "inspired",
      icon: "🌟",
    },
  ],
  "just-because": [
    {
      id: "1",
      title: "Because You Matter",
      description: "You don't need a reason. You're worth every gesture of love.",
      emotion: "grateful",
      icon: "💎",
    },
    {
      id: "2",
      title: "Random Acts of Love",
      description: "The best moments are unplanned. Like this one.",
      emotion: "joyful",
      icon: "🎁",
    },
    {
      id: "3",
      title: "Just Because",
      description: "Life is better with you in it. That's reason enough.",
      emotion: "romantic",
      icon: "🌈",
    },
  ],
};

export async function generateCapsuleContent(input: {
  senderName: string;
  recipientName: string;
  recipientNickname?: string;
  occasion: CapsuleOccasion;
  message: string;
  insideJoke?: string;
  mood: string;
}): Promise<{
  openingMessage: string;
  appreciationText: string;
  quote: string;
  quoteAuthor: string;
  storyCards: StoryCard[];
}> {
  try {
    // Generate opening message
    const openingPrompt = `You are writing a warm, emotional opening message for an Emotion Capsule. 
    The sender is ${input.senderName} and they're creating this ${occasionDescriptions[input.occasion]} capsule for ${input.recipientName}${
      input.recipientNickname ? ` (nickname: ${input.recipientNickname})` : ""
    }.
    
    The mood is ${input.mood}. 
    
    Write a short, heartfelt opening line (1-2 sentences) that welcomes ${input.recipientName} to this special moment. 
    Make it feel personal and cinematic, like the start of a beautiful story.
    The tone should match the ${input.mood} mood.
    
    Reply with just the message, no quotes or extra formatting.`;

    const openingMessage = await generateAIResponse(openingPrompt, "emotion-capsule");

    // Generate appreciation text
    const appreciationPrompt = `Write a warm, genuine paragraph (4-5 sentences) appreciating why ${input.senderName} created this capsule for ${input.recipientName}.
    
    Context:
    - Occasion: ${occasionDescriptions[input.occasion]}
    - Mood: ${input.mood}
    ${input.message ? `- Personal message from sender: ${input.message}` : ""}
    ${input.insideJoke ? `- Inside joke or memory: ${input.insideJoke}` : ""}
    
    Make it feel genuine, specific to them, and emotionally resonant. 
    Don't be generic. Make ${input.recipientName} feel truly seen and loved.
    
    Reply with just the paragraph, no quotes or extra formatting.`;

    const appreciationText = await generateAIResponse(appreciationPrompt, "emotion-capsule");

    // Generate quote
    const quotePrompt = `Generate an inspiring, relevant quote for someone receiving an Emotion Capsule.
    
    Context:
    - Occasion: ${occasionDescriptions[input.occasion]}
    - Mood: ${input.mood}
    - Recipient: ${input.recipientName}
    
    The quote should:
    1. Match the mood and occasion perfectly
    2. Feel timeless and beautiful
    3. Be 1-2 sentences maximum
    4. Resonate emotionally
    
    Format your response as: "QUOTE TEXT" — AUTHOR NAME
    No other text.`;

    const quoteResponse = await generateAIResponse(quotePrompt, "emotion-capsule");
    const [quote, author] = parseQuote(quoteResponse);

    // Use template story cards as fallback, or enhance them with AI
    const templateCards = templateStoryCards[input.occasion] || templateStoryCards["just-because"];

    return {
      openingMessage: openingMessage.trim(),
      appreciationText: appreciationText.trim(),
      quote: quote,
      quoteAuthor: author,
      storyCards: templateCards,
    };
  } catch (error) {
    console.error("Error generating capsule content:", error);
    // Return fallback content
    return getFallbackContent(input);
  }
}

function parseQuote(response: string): [string, string] {
  try {
    const quoteMatch = response.match(/"([^"]+)"\s*—\s*(.+)/);
    if (quoteMatch) {
      return [quoteMatch[1], quoteMatch[2]];
    }
  } catch (e) {
    // ignore
  }

  // Fallback
  const parts = response.split("—");
  if (parts.length === 2) {
    return [parts[0].trim(), parts[1].trim()];
  }

  return [response.trim(), "Anonymous"];
}

function getFallbackContent(input: {
  senderName: string;
  recipientName: string;
  occasion: CapsuleOccasion;
}): {
  openingMessage: string;
  appreciationText: string;
  quote: string;
  quoteAuthor: string;
  storyCards: StoryCard[];
} {
  const fallbackMessages: Record<CapsuleOccasion, string> = {
    birthday: `${input.recipientName}, this moment was made just for you. Let it glow.`,
    friendship: `${input.recipientName}, thank you for being the friend every heart needs.`,
    love: `${input.recipientName}, you are the answer to every beautiful question I've ever had.`,
    support: `${input.recipientName}, your strength inspires me more than words can capture.`,
    motivation: `${input.recipientName}, the world is waiting for the greatness only you can bring.`,
    congratulations: `${input.recipientName}, you did it. And you look absolutely radiant doing it.`,
    "just-because": `${input.recipientName}, because you deserve to know how special you are.`,
  };

  const fallbackAppreciation: Record<CapsuleOccasion, string> = {
    birthday: `Every year, the world gains a little more magic because of you. ${input.senderName} created this capsule to remind you that your presence matters, your joy is contagious, and your existence is a gift. Happy birthday to someone truly irreplaceable.`,
    friendship: `True friendship is a language that needs no translation. ${input.senderName} put their heart into this capsule to celebrate the bond you share—one built on laughter, trust, and countless moments that prove some people are meant to stay in your life forever.`,
    love: `Love isn't just a feeling; it's a choice made over and over again. ${input.senderName} chose you today, and every day before this. This capsule holds a fraction of the warmth their heart holds for you—timeless, genuine, and endlessly deep.`,
    support: `In the hardest moments, we discover who truly sees us. ${input.senderName} sees you. Not just your strength, but your vulnerability. Not just your victories, but your struggles. This capsule is proof that you are never alone in this journey.`,
    motivation: `Greatness isn't inherited; it's ignited. ${input.senderName} knows that fire burns within you, waiting for its moment. This capsule is a match. Light it. Burn bright. The world has been waiting for exactly what only you can give.`,
    congratulations: `Success looks beautiful on you. ${input.senderName} wanted to capture this moment forever—when you proved what you already knew deep down: you are capable of extraordinary things. This achievement is just the beginning.`,
    "just-because": `Sometimes the most meaningful gestures are the ones without a reason. ${input.senderName} created this capsule simply because you are worth it. No occasion needed. Just genuine, authentic care wrapped in emotion and shared across time.`,
  };

  const fallbackQuotes: Record<CapsuleOccasion, [string, string]> = {
    birthday: [
      "Another year older, another year wiser, another year more beautiful.",
      "Unknown",
    ],
    friendship: ["A friend is a soul inhabiting two bodies.", "Aristotle"],
    love: ["We loved with a love that was more than love.", "Edgar Allan Poe"],
    support: ["Strength doesn't come from what you can do. It comes from overcoming the things you once thought you couldn't.", "Rikki Rogers"],
    motivation: ["The only way to do great work is to love what you do.", "Steve Jobs"],
    congratulations: ["Success is not final, failure is not fatal.", "Winston Churchill"],
    "just-because": ["In the middle of difficulty lies opportunity.", "Albert Einstein"],
  };

  const [quote, author] = fallbackQuotes[input.occasion];

  return {
    openingMessage: fallbackMessages[input.occasion],
    appreciationText: fallbackAppreciation[input.occasion],
    quote,
    quoteAuthor: author,
    storyCards: templateStoryCards[input.occasion] || templateStoryCards["just-because"],
  };
}
