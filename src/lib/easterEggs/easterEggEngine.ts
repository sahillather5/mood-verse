export interface EasterEgg {
  id: string;
  name: string;
  emoji: string;
  message: string;
  discovered: boolean;
}

export const EASTER_EGGS: EasterEgg[] = [
  {
    id: "sigma_lord",
    name: "Sigma Lord",
    emoji: "😎",
    message: "You found the sigma path. Walk alone. Win alone.",
    discovered: false,
  },
  {
    id: "logo_tapper",
    name: "Logo Tapper",
    emoji: "✨",
    message: "You tapped the logo 5 times. Curiosity is a superpower.",
    discovered: false,
  },
  {
    id: "secret_seeker",
    name: "Secret Seeker",
    emoji: "🔍",
    message: "You found the hidden page. Not everyone looks this deep.",
    discovered: false,
  },
  {
    id: "patient_soul",
    name: "Patient Soul",
    emoji: "⏳",
    message: "You waited in silence. Peace finds those who pause.",
    discovered: false,
  },
  {
    id: "konami_master",
    name: "Konami Master",
    emoji: "🕹️",
    message: "↑↑↓↓←→←→. You know the old ways.",
    discovered: false,
  },
];

const STORAGE_KEY = "moodverse_easter_eggs";

export function getDiscoveredEggs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function markEggDiscovered(eggId: string): boolean {
  if (typeof window === "undefined") return false;
  const discovered = getDiscoveredEggs();
  if (discovered.includes(eggId)) return false;
  discovered.push(eggId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(discovered));
  return true;
}

export function getEggById(id: string): EasterEgg | undefined {
  return EASTER_EGGS.find((e) => e.id === id);
}

export function getAllEggsWithStatus(): (EasterEgg & { discovered: boolean })[] {
  const discovered = getDiscoveredEggs();
  return EASTER_EGGS.map((egg) => ({
    ...egg,
    discovered: discovered.includes(egg.id),
  }));
}
