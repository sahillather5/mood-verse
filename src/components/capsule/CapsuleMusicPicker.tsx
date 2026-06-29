"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getRandomDisclaimerLine } from "@/lib/music/saavnEngine";

interface JamendoTrack {
  id: string;
  name: string;
  artist_name: string;
  audio: string;
  duration: number;
  image: string;
}

interface SelectedTrack {
  id: string;
  name: string;
  artist: string;
  audio: string;
}

interface CapsuleMusicPickerProps {
  moodId: string;
  onSelect: (track: SelectedTrack | null) => void;
  selected: SelectedTrack | null;
}

const MOOD_JAMENDO_TAGS: Record<string, string[]> = {
  happy:       ["happy", "upbeat", "pop"],
  birthday:    ["happy", "party", "celebratory"],
  love:        ["romantic", "love", "soft"],
  friendship:  ["acoustic", "warm", "folk"],
  motivation:  ["epic", "energetic", "motivational"],
  sigma:       ["cinematic", "dark", "epic"],
  sad:         ["sad", "melancholic", "emotional"],
  lonely:      ["ambient", "minimal", "slow"],
  heartbroken: ["melancholic", "emotional", "piano"],
  stressed:    ["ambient", "relaxing", "meditation"],
  angry:       ["rock", "aggressive", "intense"],
  confused:    ["experimental", "ambient", "abstract"],
  achievement: ["epic", "triumphant", "victory"],
};

const HINDI_KEYWORDS = [
  "hindi", "bollywood", "punjabi", "haryanvi",
  "dard", "ishq", "mohabbat", "dosti", "yaar",
  "bhangra", "filmi", "gaana", "geet", "nagma",
];

function isHindiSearch(query: string): boolean {
  const lower = query.toLowerCase();
  return HINDI_KEYWORDS.some((k) => lower.includes(k));
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function CapsuleMusicPicker({
  moodId,
  onSelect,
  selected,
}: CapsuleMusicPickerProps) {
  const [tracks, setTracks]           = useState<JamendoTrack[]>([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasLoaded, setHasLoaded]     = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [disclaimerText, setDisclaimerText] = useState("");
  const [previewAudio, setPreviewAudio] =
    useState<HTMLAudioElement | null>(null);
  const [previewingId, setPreviewingId] = useState<string | null>(null);

  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clientId = process.env.NEXT_PUBLIC_JAMENDO_CLIENT_ID;

  const fetchTracks = useCallback(
    async (query?: string) => {
      if (!clientId) return;
      setIsLoading(true);
      try {
        let url = "";
        if (query && query.trim().length > 0) {
          if (isHindiSearch(query)) {
            setDisclaimerText(getRandomDisclaimerLine());
            setShowDisclaimer(true);
            setTimeout(() => setShowDisclaimer(false), 6000);
          }
          url =
            `https://api.jamendo.com/v3.0/tracks/` +
            `?client_id=${clientId}` +
            `&format=json&limit=8` +
            `&search=${encodeURIComponent(query)}` +
            `&audioformat=mp32`;
        } else {
          const tags = MOOD_JAMENDO_TAGS[moodId] ?? MOOD_JAMENDO_TAGS["happy"];
          const tag  = tags[Math.floor(Math.random() * tags.length)];
          url =
            `https://api.jamendo.com/v3.0/tracks/` +
            `?client_id=${clientId}` +
            `&format=json&limit=8` +
            `&tags=${encodeURIComponent(tag)}` +
            `&audioformat=mp32`;
        }

        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        const results = (data.results ?? []).filter(
          (t: JamendoTrack) => t.audio && t.audio.length > 0
        );
        setTracks(results);
        setHasLoaded(true);
      } catch (err) {
        console.warn("[CapsuleMusicPicker] fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [clientId, moodId]
  );

  function handleSearchChange(value: string) {
    setSearchQuery(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      fetchTracks(value.trim().length > 0 ? value : undefined);
    }, 600);
  }

  function handleShuffle() {
    setSearchQuery("");
    fetchTracks();
  }

  function handlePreview(track: JamendoTrack) {
    if (previewAudio) {
      previewAudio.pause();
      previewAudio.src = "";
    }
    if (previewingId === track.id) {
      setPreviewingId(null);
      setPreviewAudio(null);
      return;
    }
    const audio = new Audio(track.audio);
    audio.volume = 0.5;
    audio.play().catch(() => {});
    audio.addEventListener("ended", () => {
      setPreviewingId(null);
      setPreviewAudio(null);
    });
    setPreviewAudio(audio);
    setPreviewingId(track.id);
  }

  function handleSelect(track: JamendoTrack) {
    if (previewAudio) {
      previewAudio.pause();
      previewAudio.src = "";
      setPreviewAudio(null);
      setPreviewingId(null);
    }
    if (selected?.id === track.id) {
      onSelect(null);
      return;
    }
    onSelect({
      id:     track.id,
      name:   track.name,
      artist: track.artist_name,
      audio:  track.audio,
    });
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-white/80">
          🎵 Add Music (Optional)
        </label>
        {selected && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="text-xs text-white/40 hover:text-white/70 transition-colors"
          >
            Remove ✕
          </button>
        )}
      </div>

      {/* Selected track display */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 p-3 rounded-2xl border border-purple-500/30 bg-purple-500/10"
          >
            <span className="text-xl">🎵</span>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{selected.name}</p>
              <p className="text-white/50 text-xs truncate">{selected.artist}</p>
            </div>
            <span className="text-xs text-purple-400/80 flex-shrink-0">Selected ✓</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search + shuffle row */}
      <div className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search music... (e.g. piano, romantic, epic)"
          className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none transition-all text-sm"
        />
        <button
          type="button"
          onClick={() => {
            if (!hasLoaded) { fetchTracks(); }
            else            { handleShuffle(); }
          }}
          disabled={isLoading}
          className="px-4 py-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-white/70 hover:text-white disabled:opacity-50 flex-shrink-0"
          title={hasLoaded ? "Shuffle tracks" : "Load music"}
        >
          {isLoading ? (
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="inline-block"
            >
              ⟳
            </motion.span>
          ) : hasLoaded ? "🔀" : "🎵"}
        </button>
      </div>

      {/* Disclaimer toast */}
      <AnimatePresence>
        {showDisclaimer && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl border border-orange-500/20 bg-black/60 backdrop-blur-md px-4 py-3 text-xs text-white/70 leading-relaxed whitespace-pre-line"
          >
            <p className="text-orange-400/80 text-[10px] uppercase tracking-widest mb-1.5">
              🎵 About Hindi Music
            </p>
            {disclaimerText}
            <button
              type="button"
              onClick={() => setShowDisclaimer(false)}
              className="block mt-2 text-white/30 hover:text-white/60 text-[10px] transition-colors"
            >
              got it ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint text before loading */}
      {!hasLoaded && !isLoading && (
        <p className="text-white/30 text-xs text-center py-2">
          Click 🎵 to load mood-matched tracks, or search above
        </p>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex justify-center py-6">
          <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
        </div>
      )}

      {/* Track list */}
      {!isLoading && hasLoaded && (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {tracks.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-4">
              No tracks found. Try a different keyword.
            </p>
          ) : (
            tracks.map((track) => (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  selected?.id === track.id
                    ? "border-purple-500/50 bg-purple-500/15"
                    : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                }`}
                onClick={() => handleSelect(track)}
              >
                {/* Preview button */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handlePreview(track); }}
                  className="flex-shrink-0 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                  title="Preview"
                >
                  {previewingId === track.id ? (
                    <motion.span
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.6, repeat: Infinity }}
                      className="text-xs"
                    >
                      ■
                    </motion.span>
                  ) : (
                    <span className="text-xs">▶</span>
                  )}
                </button>

                {/* Track info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{track.name}</p>
                  <p className="text-white/50 text-xs truncate">{track.artist_name}</p>
                </div>

                {/* Duration + select indicator */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {track.duration > 0 && (
                    <span className="text-white/30 text-xs">
                      {formatDuration(track.duration)}
                    </span>
                  )}
                  {selected?.id === track.id && (
                    <span className="text-purple-400 text-sm">✓</span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
