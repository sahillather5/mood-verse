export interface SaavnTrack {
  id: string;
  name: string;
  artist: string;
  audio: string;
  duration: number;
  image: string;
}

// Mood → Hindi/Punjabi/Haryanvi search keyword mapping
const MOOD_HINDI_KEYWORDS: Record<string, string[]> = {
  happy:       ["khushi", "punjabi happy", "dance"],
  birthday:    ["birthday hindi", "janamdin", "celebration punjabi"],
  love:        ["ishq", "mohabbat", "romantic hindi"],
  friendship:  ["dosti", "yaar", "friendship hindi"],
  motivation:  ["motivation hindi", "josh", "haryanvi motivation"],
  sigma:       ["attitude punjabi", "sigma hindi", "swag"],
  sad:         ["dard", "judai", "sad hindi"],
  lonely:      ["akela", "tanhai", "lonely hindi"],
  heartbroken: ["toota dil", "bewafa", "heartbreak hindi"],
  stressed:    ["tension", "stress hindi", "relax hindi"],
  angry:       ["gussa", "angry punjabi", "haryanvi attitude"],
  confused:    ["confusion hindi", "soch", "dilemma hindi"],
  achievement: ["jeet", "success hindi", "victory punjabi"],
};

const saavnCache: Record<string, SaavnTrack[]> = {};

export async function fetchHindiTracksForMood(
  moodId: string
): Promise<SaavnTrack[]> {
  const cacheKey = `hindi_${moodId}`;
  if (saavnCache[cacheKey] && saavnCache[cacheKey].length > 0) {
    return saavnCache[cacheKey];
  }

  const keywords = MOOD_HINDI_KEYWORDS[moodId] ?? MOOD_HINDI_KEYWORDS["happy"];
  const keyword  = keywords[Math.floor(Math.random() * keywords.length)];

  // Small delay so the page renders before the fetch starts
  await new Promise((resolve) => setTimeout(resolve, 800));

  try {
    const url = `https://saavn.dev/api/search/songs?query=${encodeURIComponent(keyword)}&limit=10`;
    const res  = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return [];

    const data = await res.json();

    // saavn.dev response: data.data.results[]
    const results = data?.data?.results ?? [];

    const tracks: SaavnTrack[] = results
      .filter((item: Record<string, unknown>) => {
        const urls = (item?.downloadUrl as unknown[]) ?? [];
        return urls.length > 0;
      })
      .map((item: Record<string, unknown>) => {
        const urls = (item?.downloadUrl as { quality: string; url: string }[]) ?? [];

        const audioUrl =
          urls.find((u) => u.quality === "160kbps")?.url ??
          urls[urls.length - 1]?.url ??
          "";

        const primaryArtists =
          ((item?.artists as Record<string, unknown>)
            ?.primary as { name: string }[]) ?? [];
        const artistName =
          primaryArtists.map((a) => a.name).join(", ") || "Unknown Artist";

        const images = (item?.image as { quality: string; url: string }[]) ?? [];
        const imageUrl =
          images.find((i) => i.quality === "500x500")?.url ??
          images[images.length - 1]?.url ??
          "";

        return {
          id:       String(item.id ?? Math.random()),
          name:     String(item.name ?? "Unknown Track"),
          artist:   artistName,
          audio:    audioUrl,
          duration: Number(item.duration ?? 0),
          image:    imageUrl,
        } satisfies SaavnTrack;
      })
      .filter((t: SaavnTrack) => t.audio.length > 0);

    if (tracks.length > 0) {
      saavnCache[cacheKey] = tracks;
    }

    return tracks;
  } catch (err) {
    console.warn("[saavnEngine] fetch failed:", err);
    return [];
  }
}

export function getRandomSaavnTrack(
  tracks: SaavnTrack[]
): SaavnTrack | null {
  if (tracks.length === 0) return null;
  return tracks[Math.floor(Math.random() * tracks.length)];
}

export function getRandomDisclaimerLine(): string {
  const lines = [
    "We asked the music industry to make Hindi songs free.\nThey sent lawyers. We sent them back. Jamendo stays. 😎",
    "Dear Government, please fix music licensing.\nUntil then, enjoy these Jamendo world vibes. Respectfully, MoodVerse. 🙏",
    "The Bollywood industry copyrighted feelings.\nWe're working on a petition. For now — world music hits different. 🔥",
    "Hindi songs in capsules? Bold move.\nThe copyright lawyers disagreed louder than your relatives at dinner. 😂",
    "We tried. The music industry said no.\nThe universe said Jamendo. The universe wins. ✨",
    "Fun fact: It costs more to license one Hindi song\nthan to build this entire platform. Make it make sense. 💀",
    "Still waiting for music to be free.\nIn the meantime, these world beats slap harder anyway. Trust. 😤",
    "The music industry has trust issues.\nWe have Jamendo. Both parties are unbothered. 😌",
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}
