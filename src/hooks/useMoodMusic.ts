"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import {
  fetchTracksForMood,
  getRandomTrack,
  getMusicForMood,
  type MoodTrack,
  type JamendoTrack,
} from "@/lib/music/musicEngine";
import {
  fetchHindiTracksForMood,
  getRandomSaavnTrack,
  type SaavnTrack,
} from "@/lib/music/saavnEngine";

const STORAGE_KEY  = "moodverse_music_enabled";
const LANGUAGE_KEY = "moodverse_music_language";

export interface UseMoodMusicReturn {
  isPlaying: boolean;
  isMuted: boolean;
  toggle: () => void;
  volume: number;
  setVolume: (v: number) => void;
  track: MoodTrack;
  currentJamendoTrack: JamendoTrack | null;
  currentSaavnTrack: SaavnTrack | null;
  isLoading: boolean;
  language: "en" | "hi";
  setLanguage: (lang: "en" | "hi") => void;
}

export function useMoodMusic(moodId: string): UseMoodMusicReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying]   = useState(false);
  const [isMuted, setIsMuted]       = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? true : saved === "false";
  });
  const [volume, setVolumeState]    = useState(0.4);
  const [currentJamendoTrack, setCurrentJamendoTrack] =
    useState<JamendoTrack | null>(null);
  const [currentSaavnTrack, setCurrentSaavnTrack] =
    useState<SaavnTrack | null>(null);
  const [isLoading, setIsLoading]   = useState(false);
  const [tracks, setTracks]         = useState<JamendoTrack[]>([]);
  const [hindiTracks, setHindiTracks] = useState<SaavnTrack[]>([]);
  const [language, setLanguageState] = useState<"en" | "hi">(() => {
    if (typeof window === "undefined") return "en";
    return (localStorage.getItem(LANGUAGE_KEY) as "en" | "hi") ?? "en";
  });

  const track = getMusicForMood(moodId);

  // Stable refs
  const isMutedRef     = useRef(isMuted);
  const volumeRef      = useRef(volume);
  const moodIdRef      = useRef(moodId);
  const tracksRef      = useRef(tracks);
  const languageRef    = useRef(language);
  const hindiTracksRef = useRef(hindiTracks);

  useEffect(() => { isMutedRef.current     = isMuted;     }, [isMuted]);
  useEffect(() => { volumeRef.current      = volume;      }, [volume]);
  useEffect(() => { moodIdRef.current      = moodId;      }, [moodId]);
  useEffect(() => { tracksRef.current      = tracks;      }, [tracks]);
  useEffect(() => { languageRef.current    = language;    }, [language]);
  useEffect(() => { hindiTracksRef.current = hindiTracks; }, [hindiTracks]);

  // ── Stop current audio ────────────────────────────────────────────────────
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  // ── Play a Jamendo track ──────────────────────────────────────────────────
  const playTrack = useCallback(
    (jamendoTrack: JamendoTrack, vol: number) => {
      stopAudio();

      const audio = new Audio(jamendoTrack.audio);
      audio.volume = vol;
      audio.crossOrigin = "anonymous";
      audioRef.current = audio;

      audio.addEventListener("ended", () => {
        const available = tracksRef.current;
        if (available.length > 0) {
          const next = getRandomTrack(available);
          if (next) {
            setCurrentJamendoTrack(next);
            playTrack(next, volumeRef.current);
          }
        }
      });

      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setCurrentJamendoTrack(jamendoTrack);
          setCurrentSaavnTrack(null);
        })
        .catch((err) => {
          console.warn("Jamendo play failed:", err);
          setIsPlaying(false);
        });
    },
    [stopAudio]
  );

  // ── Load + play Jamendo ───────────────────────────────────────────────────
  const loadAndPlay = useCallback(
    async (mood: string, vol: number) => {
      setIsLoading(true);
      try {
        let available = tracksRef.current;
        if (available.length === 0) {
          available = await fetchTracksForMood(mood);
          setTracks(available);
        }
        const selected = getRandomTrack(available);
        if (selected) {
          playTrack(selected, vol);
        }
      } catch (err) {
        console.warn("Failed to load Jamendo tracks:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [playTrack]
  );

  // ── Load + play Hindi (Saavn) ─────────────────────────────────────────────
  const loadAndPlayHindi = useCallback(
    async (mood: string, vol: number) => {
      setIsLoading(true);
      try {
        let available = hindiTracksRef.current;
        if (available.length === 0) {
          available = await fetchHindiTracksForMood(mood);
          setHindiTracks(available);
        }
        const selected = getRandomSaavnTrack(available);
        if (selected) {
          stopAudio();

          const audio = new Audio(selected.audio);
          audio.volume = vol;
          audio.crossOrigin = "anonymous";
          audioRef.current = audio;

          audio.addEventListener("ended", () => {
            const pool = hindiTracksRef.current;
            if (pool.length > 0) {
              const next = getRandomSaavnTrack(pool);
              if (next) {
                setCurrentSaavnTrack(next);
                const a = new Audio(next.audio);
                a.volume = volumeRef.current;
                a.crossOrigin = "anonymous";
                audioRef.current = a;
                a.play().catch(() => {});
              }
            }
          });

          audio
            .play()
            .then(() => {
              setIsPlaying(true);
              setCurrentSaavnTrack(selected);
              setCurrentJamendoTrack(null);
            })
            .catch((err) => {
              console.warn("Hindi audio play failed:", err);
              setIsPlaying(false);
            });
        }
      } catch (err) {
        console.warn("Failed to load Hindi tracks:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [stopAudio]
  );

  // ── Reset on mood change ──────────────────────────────────────────────────
  useEffect(() => {
    setTracks([]);
    setHindiTracks([]);
    setCurrentJamendoTrack(null);
    setCurrentSaavnTrack(null);
    if (!isMutedRef.current) {
      if (languageRef.current === "hi") {
        loadAndPlayHindi(moodId, volumeRef.current);
      } else {
        loadAndPlay(moodId, volumeRef.current);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moodId]);

  // ── Sync volume to live element ───────────────────────────────────────────
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // ── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => {
    return () => { stopAudio(); };
  }, [stopAudio]);

  // ── Toggle play / stop ────────────────────────────────────────────────────
  const toggle = useCallback(() => {
    if (isMutedRef.current) {
      if (languageRef.current === "hi") {
        loadAndPlayHindi(moodIdRef.current, volumeRef.current);
      } else {
        loadAndPlay(moodIdRef.current, volumeRef.current);
      }
      setIsMuted(false);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, "true");
      }
    } else {
      stopAudio();
      setIsMuted(true);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, "false");
      }
    }
  }, [loadAndPlay, loadAndPlayHindi, stopAudio]);

  // ── Volume ────────────────────────────────────────────────────────────────
  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  // ── Language switch ───────────────────────────────────────────────────────
  const setLanguage = useCallback(
    (lang: "en" | "hi") => {
      if (lang === languageRef.current) return;
      setLanguageState(lang);
      if (typeof window !== "undefined") {
        localStorage.setItem(LANGUAGE_KEY, lang);
      }
      setTracks([]);
      setHindiTracks([]);
      setCurrentJamendoTrack(null);
      setCurrentSaavnTrack(null);
      if (!isMutedRef.current) {
        if (lang === "hi") {
          loadAndPlayHindi(moodIdRef.current, volumeRef.current);
        } else {
          loadAndPlay(moodIdRef.current, volumeRef.current);
        }
      }
    },
    [loadAndPlay, loadAndPlayHindi]
  );

  return {
    isPlaying,
    isMuted,
    toggle,
    volume,
    setVolume,
    track,
    currentJamendoTrack,
    currentSaavnTrack,
    isLoading,
    language,
    setLanguage,
  };
}
