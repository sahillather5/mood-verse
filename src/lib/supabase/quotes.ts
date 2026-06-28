import { createSupabaseClient } from "./client";
import { generateAIResponse } from "@/lib/ai/gemini";

export interface Quote {
  id: string;
  mood: string;
  content: string;
  author: string;
  category: string;
}

const VALID_MOODS = [
  "achievement", "angry", "birthday", "confused", "friendship",
  "happy", "heartbroken", "lonely", "love", "motivation",
  "sad", "sigma", "stressed",
] as const;

type ValidMood = (typeof VALID_MOODS)[number];

// In-memory cache per session — avoid repeated DB calls
const quoteCache: Record<string, Quote[]> = {};

export async function getRandomQuote(moodId: string): Promise<Quote | null> {
  const mood = moodId as ValidMood;
  if (!VALID_MOODS.includes(mood)) return null;

  // Use cache if available
  if (quoteCache[mood] && quoteCache[mood].length > 0) {
    const pool = quoteCache[mood];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("quotes")
    .select("*")
    .eq("mood", mood)
    .limit(50);

  if (error || !data || data.length === 0) {
    return {
      id:       "fallback",
      mood,
      content:  getFallbackQuote(mood),
      author:   "MoodVerse",
      category: "reflection",
    };
  }

  quoteCache[mood] = data as Quote[];

  // Trigger background generation if pool is small
  if (data.length < 20) {
    generateAndSaveQuotes(mood).catch(() => {});
  }

  const pool = quoteCache[mood];
  return pool[Math.floor(Math.random() * pool.length)];
}

export async function getOpenWhenQuote(category: string): Promise<Quote | null> {
  const categoryToMood: Record<string, ValidMood> = {
    happy:       "happy",
    sad:         "sad",
    lonely:      "lonely",
    angry:       "angry",
    stressed:    "stressed",
    heartbroken: "heartbroken",
    motivated:   "motivation",
    missing:     "lonely",
    confused:    "confused",
    love:        "love",
  };

  const mood = categoryToMood[category] ?? "happy";
  return getRandomQuote(mood);
}

async function generateAndSaveQuotes(mood: ValidMood): Promise<void> {
  try {
    const prompt = `Generate 5 unique, emotionally resonant quotes for someone feeling "${mood}".
Rules:
- Each quote must be original, not a famous quote
- Each must be specific to the "${mood}" emotion
- Must feel genuine and human, not generic
- Length: 1-3 sentences each
- NO numbering, NO bullet points
- Separate each quote with exactly this separator: |||
- Do not include author names
- Do not include quotation marks

Output format example:
First quote here|||Second quote here|||Third quote here|||Fourth quote here|||Fifth quote here`;

    const response = await generateAIResponse(prompt, "neutral");
    if (!response || response.includes("Sorry")) return;

    const quotes = response
      .split("|||")
      .map((q) => q.trim())
      .filter((q) => q.length > 20 && q.length < 300);

    if (quotes.length === 0) return;

    const supabase = createSupabaseClient();
    const rows = quotes.map((content) => ({
      mood,
      content,
      author:   "MoodVerse AI",
      category: "ai-generated",
    }));

    await supabase.from("quotes").insert(rows);

    // Update cache
    const newQuotes: Quote[] = rows.map((r, i) => ({
      id: `ai-${Date.now()}-${i}`,
      ...r,
    }));
    quoteCache[mood] = [...(quoteCache[mood] ?? []), ...newQuotes];
  } catch {
    // Silent fail — background generation should never crash the app
  }
}

function getFallbackQuote(mood: string): string {
  const fallbacks: Record<string, string> = {
    happy:       "Joy is not something you find. It is something you build, one honest moment at a time.",
    sad:         "You do not have to be okay right now. You just have to keep breathing.",
    angry:       "Anger is information. It is telling you something crossed a line. Listen to it, then decide.",
    love:        "You deserve a love that does not make you wonder if it is real.",
    sigma:       "Walk your path. The crowd will make noise but they will not walk it for you.",
    motivation:  "You do not have to be great to start. But you have to start to be great.",
    heartbroken: "Heartbreak is proof that you loved with your whole self. That is not a mistake.",
    lonely:      "You are not alone in feeling alone. That is the strange truth about loneliness.",
    stressed:    "You cannot pour from an empty cup. Rest is not laziness. It is maintenance.",
    confused:    "Confusion is not failure. It is the beginning of understanding.",
    friendship:  "Real friends are not the ones who appear in your best moments.",
    birthday:    "Another year of choosing to keep going. That deserves to be celebrated.",
    achievement: "You did not get lucky. You showed up when you did not feel like it.",
  };
  return fallbacks[mood] ?? "You are exactly where you need to be right now.";
}
