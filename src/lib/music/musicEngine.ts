export interface MoodTrack {
  moodId: string;
  label: string;
  bpm: number;
  jamendoTags: string[];
  fallbackTags: string[];
}

export const MOOD_MUSIC_CONFIG: Record<string, MoodTrack> = {
  happy:       { moodId: "happy",       label: "Happy Vibes",   bpm: 120, jamendoTags: ["happy", "upbeat", "pop"],              fallbackTags: ["positive", "joyful"]      },
  birthday:    { moodId: "birthday",    label: "Celebration",   bpm: 128, jamendoTags: ["happy", "party", "celebratory"],       fallbackTags: ["upbeat", "fun"]           },
  love:        { moodId: "love",        label: "Romantic Mood", bpm: 75,  jamendoTags: ["romantic", "love", "soft"],            fallbackTags: ["piano", "tender"]         },
  friendship:  { moodId: "friendship",  label: "Together",      bpm: 100, jamendoTags: ["acoustic", "warm", "folk"],            fallbackTags: ["nostalgic", "gentle"]     },
  motivation:  { moodId: "motivation",  label: "Rise Up",       bpm: 140, jamendoTags: ["epic", "energetic", "motivational"],   fallbackTags: ["powerful", "intense"]     },
  sigma:       { moodId: "sigma",       label: "Cinematic",     bpm: 85,  jamendoTags: ["cinematic", "dark", "epic"],           fallbackTags: ["dramatic", "orchestral"]  },
  sad:         { moodId: "sad",         label: "Calm Rain",     bpm: 60,  jamendoTags: ["sad", "melancholic", "emotional"],     fallbackTags: ["piano", "slow"]           },
  lonely:      { moodId: "lonely",      label: "Solitude",      bpm: 58,  jamendoTags: ["ambient", "minimal", "slow"],          fallbackTags: ["atmospheric", "gentle"]   },
  heartbroken: { moodId: "heartbroken", label: "Healing",       bpm: 65,  jamendoTags: ["melancholic", "emotional", "piano"],   fallbackTags: ["sad", "soft"]             },
  stressed:    { moodId: "stressed",    label: "Breathe",       bpm: 70,  jamendoTags: ["ambient", "relaxing", "meditation"],   fallbackTags: ["calm", "peaceful"]        },
  angry:       { moodId: "angry",       label: "Release",       bpm: 150, jamendoTags: ["rock", "aggressive", "intense"],       fallbackTags: ["energetic", "powerful"]   },
  confused:    { moodId: "confused",    label: "Clarity",       bpm: 90,  jamendoTags: ["experimental", "ambient", "abstract"], fallbackTags: ["mysterious", "minimal"]   },
  achievement: { moodId: "achievement", label: "Victory",       bpm: 130, jamendoTags: ["epic", "triumphant", "victory"],       fallbackTags: ["powerful", "orchestral"]  },
};

export interface JamendoTrack {
  id: string;
  name: string;
  artist_name: string;
  audio: string;
  duration: number;
  image: string;
}

// In-memory cache per mood so we don't hammer the API on every render
const trackCache: Record<string, JamendoTrack[]> = {};

export async function fetchTracksForMood(
  moodId: string
): Promise<JamendoTrack[]> {
  if (trackCache[moodId] && trackCache[moodId].length > 0) {
    return trackCache[moodId];
  }

  const config = MOOD_MUSIC_CONFIG[moodId];
  if (!config) return [];

  const clientId = process.env.NEXT_PUBLIC_JAMENDO_CLIENT_ID;
  if (!clientId) {
    console.warn("Jamendo Client ID not found — set NEXT_PUBLIC_JAMENDO_CLIENT_ID in .env.local");
    return [];
  }

  const tryFetch = async (tags: string[]): Promise<JamendoTrack[]> => {
    // Small delay so the page renders before music fetch starts
    await new Promise((resolve) => setTimeout(resolve, 800));
    const tag = tags[Math.floor(Math.random() * tags.length)];
    const url =
      `https://api.jamendo.com/v3.0/tracks/` +
      `?client_id=${clientId}` +
      `&format=json` +
      `&limit=10` +
      `&tags=${encodeURIComponent(tag)}` +
      `&include=musicinfo` +
      `&audioformat=mp32`;

    try {
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      return (data.results ?? []).filter(
        (t: JamendoTrack) => t.audio && t.audio.length > 0
      );
    } catch {
      return [];
    }
  };

  let tracks = await tryFetch(config.jamendoTags);
  if (tracks.length === 0) {
    tracks = await tryFetch(config.fallbackTags);
  }

  if (tracks.length > 0) {
    trackCache[moodId] = tracks;
  }

  return tracks;
}

export function getRandomTrack(tracks: JamendoTrack[]): JamendoTrack | null {
  if (tracks.length === 0) return null;
  return tracks[Math.floor(Math.random() * tracks.length)];
}

export function getMusicForMood(moodId: string): MoodTrack {
  return MOOD_MUSIC_CONFIG[moodId] ?? MOOD_MUSIC_CONFIG["happy"];
}
