"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  markEggDiscovered,
  getEggById,
  type EasterEgg,
} from "@/lib/easterEggs/easterEggEngine";

const KONAMI: string[] = [
  "ArrowUp", "ArrowUp",
  "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight",
  "ArrowLeft", "ArrowRight",
  "b", "a",
];

export function useEasterEggs() {
  const [activeEgg, setActiveEgg]         = useState<EasterEgg | null>(null);
  const [logoClickCount, setLogoClickCount] = useState(0);

  const logoClickTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typedKeys        = useRef<string>("");
  const konamiSequence   = useRef<string[]>([]);

  // ── Core trigger ──────────────────────────────────────────────────────────
  const triggerEgg = useCallback((eggId: string) => {
    const egg = getEggById(eggId);
    if (!egg) return;
    // Mark as discovered (returns false if already seen, but we still show it)
    markEggDiscovered(eggId);
    setActiveEgg(egg);
  }, []);

  const dismiss = useCallback(() => setActiveEgg(null), []);

  // ── Easter Egg 1: Logo clicked 5 times ───────────────────────────────────
  const handleLogoClick = useCallback(() => {
    setLogoClickCount((prev) => {
      const next = prev + 1;

      if (logoClickTimer.current) clearTimeout(logoClickTimer.current);
      logoClickTimer.current = setTimeout(() => setLogoClickCount(0), 2000);

      if (next >= 5) {
        triggerEgg("logo_tapper");
        return 0;
      }
      return next;
    });
  }, [triggerEgg]);

  // ── Easter Egg 2: Type "sigma" anywhere + Egg 5: Konami code ─────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      // Sigma word detection (last 5 keys, case-insensitive)
      typedKeys.current = (typedKeys.current + e.key).slice(-5).toLowerCase();
      if (typedKeys.current === "sigma") {
        triggerEgg("sigma_lord");
        typedKeys.current = "";
      }

      // Konami code (last 10 keys)
      konamiSequence.current = [...konamiSequence.current, e.key].slice(-10);
      if (konamiSequence.current.join(",") === KONAMI.join(",")) {
        triggerEgg("konami_master");
        konamiSequence.current = [];
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerEgg]);

  // ── Easter Egg 4: Idle for 60 seconds ────────────────────────────────────
  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        triggerEgg("patient_soul");
      }, 60000);
    };

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, resetTimer));
    resetTimer(); // start immediately

    return () => {
      clearTimeout(idleTimer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [triggerEgg]);

  return {
    activeEgg,
    dismiss,
    handleLogoClick,
    logoClickCount,
  };
}
