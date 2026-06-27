import type { MoodId } from "@/types";

export interface StoryCard {
  title: string;
  description: string;
}

export const STORY_CARDS: Record<MoodId, StoryCard[]> = {
  happy: [
    { title: "Morning Glow", description: "You wake up with a lightness that brightens every moment." },
    { title: "Golden Energy", description: "Good news flows and each step feels effortless." },
    { title: "Warm Connections", description: "Small gestures turn into joyful memories." },
    { title: "Sunset Reflection", description: "The day closes with gratitude and a bright heart." },
  ],
  birthday: [
    { title: "Sparkling Start", description: "Gifts of laughter and warmth fill the room." },
    { title: "Colorful Cheers", description: "Every message feels like a confetti shower." },
    { title: "Sweet Moments", description: "Candles glow softly as wishes take form." },
    { title: "Memory Treasure", description: "The celebration stays with you long after tonight." },
  ],
  love: [
    { title: "Morning Heart", description: "Soft whispers and bright warmth begin your day." },
    { title: "Affectionate Pulse", description: "Every detail feels richer with tenderness." },
    { title: "Warm Embrace", description: "Shared moments create a steady glow inside." },
    { title: "Loving Calm", description: "Sweet confidence flows through your evening." },
  ],
  friendship: [
    { title: "Shared Smile", description: "A message from a friend brings a gentle spark." },
    { title: "Candid Moments", description: "Comfort and laughter make things feel easy." },
    { title: "Support Circle", description: "You notice how much your people care." },
    { title: "Quiet Joy", description: "The day closes with warmth from honest connection." },
  ],
  motivation: [
    { title: "Rise Up", description: "Your focus sharpens and momentum builds fast." },
    { title: "Strong Steps", description: "Every choice feels intentional and forward-moving." },
    { title: "Fuel the Fire", description: "Challenge becomes energy, not resistance." },
    { title: "Forward Victory", description: "The path ahead feels clear and exciting." },
  ],
  sigma: [
    { title: "Steady Presence", description: "Calm confidence settles in and sharpens your edge." },
    { title: "Focused Frame", description: "Every detail is precise, sleek, and intentional." },
    { title: "Quiet Command", description: "You move through the moment with low-key power." },
    { title: "Cinematic Night", description: "The world feels polished, bold, and in your control." },
  ],
  sad: [
    { title: "Soft Silence", description: "The quiet feels heavy, but safe to sit with." },
    { title: "Gentle Rain", description: "Slow thoughts drift like clouds in a calm sky." },
    { title: "Kind Pause", description: "You allow yourself space without judgment." },
    { title: "Quiet Comfort", description: "A small warmth finds its way back to you." },
  ],
  lonely: [
    { title: "Empty Room", description: "The stillness reminds you of your own rhythm." },
    { title: "Distant Sound", description: "Small echoes become a source of reflection." },
    { title: "Deep Thought", description: "You connect with your inner voice slowly." },
    { title: "Gentle Return", description: "A small comfort appears in the pause." },
  ],
  heartbroken: [
    { title: "The Silence", description: "The air feels fragile and every feeling is raw." },
    { title: "The Questions", description: "You wonder what it means to heal again." },
    { title: "The Healing", description: "Soft strength grows inside each small moment." },
    { title: "The New Beginning", description: "A new path starts with careful, gentle steps." },
  ],
  stressed: [
    { title: "Tight Moments", description: "The pressure is real, but you are steady in it." },
    { title: "Shifting Weight", description: "You begin to notice tension and breathe through it." },
    { title: "Focused Reset", description: "A small pause brings a clearer view." },
    { title: "Calmer Field", description: "The storm softens and you find your center again." },
  ],
  angry: [
    { title: "Ignited Edge", description: "Your energy is sharp and ready to move." },
    { title: "Rising Heat", description: "The intensity pushes you toward change." },
    { title: "Intentional Force", description: "You channel the rush into action." },
    { title: "Power Shift", description: "The fire becomes strength and clarity." },
  ],
  confused: [
    { title: "Question Mark", description: "Thoughts swirl and the path feels uncertain." },
    { title: "Twisted Lines", description: "You explore every angle with a curious mind." },
    { title: "Slow Clarity", description: "A new pattern begins to emerge from the fog." },
    { title: "Quiet Insight", description: "The confusion becomes a helpful turning point." },
  ],
  achievement: [
    { title: "The Win", description: "A milestone shines and you feel proud inside." },
    { title: "Reflection", description: "You honor how far you’ve come with calm grace." },
    { title: "Rising Light", description: "The momentum pushes you toward a new peak." },
    { title: "Celebration", description: "The victory sparkles like gold in the air." },
  ],
};
