"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import {
  fetchTracksForMood,
  getRandomTrack,
  getMusicForMood,
  type MoodTrack,
  type JamendoTrack,
} from "@/lib/music/musicEngine";

const STORAGE_KEY = "moodverse_music_enabled";

export interface UseMoodMusicReturn {
  isPlaying: boolean;
  isMuted: boolean;
  toggle: () => void;
  volume: number;
  setVolume: (v: number) => void;
  track: MoodTrack;
  currentJamendoTrack: JamendoTrack | null;
  isLoading: boolean;
}

export function useMoodMusic(moodId: string): UseMoodMusicReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying]   = useState(false);
  const [isMuted, setIsMuted]       = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const saved = localStorage.getItem(STORAGE_KEY);
    // null → first visit → start muted; "true" means user enabled it
    return saved === null ? true : saved === "false";
  });
  const [volume, setVolumeState]    = useState(0.4);
  const [currentJamendoTrack, setCurrentJamendoTrack] =
    useState<JamendoTrack | null>(null);
  const [isLoading, setIsLoading]   = useState(false);
  const [tracks, setTracks]         = useState<JamendoTrack[]>([]);

  const track = getMusicForMood(moodId);

  // Stable refs — avoid stale closures in callbacks without re-creating them
  const isMutedRef  = useRef(isMuted);
  const volumeRef   = useRef(volume);
  const moodIdRef   = useRef(moodId);
  const tracksRef   = useRef(tracks);

  useEffect(() => { isMutedRef.current = isMuted;   }, [isMuted]);
  useEffect(() => { volumeRef.current  = volume;    }, [volume]);
  useEffect(() => { moodIdRef.current  = moodId;    }, [moodId]);
  useEffect(() => { tracksRef.current  = tracks;    }, [tracks]);

  // ── Stop and clean up the current audio element ──────────────────────────
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  // ── Start playing a specific Jamendo track ────────────────────────────────
  const playTrack = useCallback(
    (jamendoTrack: JamendoTrack, vol: number) => {
      stopAudio();

      const audio = new Audio(jamendoTrack.audio);
      audio.volume = vol;
      audio.crossOrigin = "anonymous";
      audioRef.current = audio;

      // Auto-advance to a random next track when this one ends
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
        })
        .catch((err) => {
          console.warn("Audio play failed:", err);
          setIsPlaying(false);
        });
    },
    [stopAudio]
  );

  // ── Fetch tracks from Jamendo, then play a random one ────────────────────
  const loadAndPlay = useCallback(
    async (mood: string, vol: number) => {
      setIsLoading(true);
      try {
        // Re-use already-fetched pool if available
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
        console.warn("Failed to load tracks:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [playTrack]
  );

  // ── Reset track pool when mood changes ───────────────────────────────────
  useEffect(() => {
    setTracks([]);
    setCurrentJamendoTrack(null);
    // Only auto-play if the user had already enabled music
    if (!isMutedRef.current) {
      loadAndPlay(moodId, volumeRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moodId]);

  // ── Sync volume to live audio element ────────────────────────────────────
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // ── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // ── Toggle play / stop ────────────────────────────────────────────────────
  // First click creates the Audio inside a user gesture → satisfies autoplay policy
  const toggle = useCallback(() => {
    if (isMutedRef.current) {
      loadAndPlay(moodIdRef.current, volumeRef.current);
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
  }, [loadAndPlay, stopAudio]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  return {
    isPlaying,
    isMuted,
    toggle,
    volume,
    setVolume,
    track,
    currentJamendoTrack,
    isLoading,
  };
}
