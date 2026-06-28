"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  markEggDiscovered,
  getEggById,
  type EasterEgg,
} from "@/lib/easterEggs/easterEggEngine";

export function useEasterEggs() {
  const [activeEgg, setActiveEgg]           = useState<EasterEgg | null>(null);
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [mounted, setMounted]               = useState(false);

  const logoClickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typedKeys      = useRef<string>("");
  const konamiSequence = useRef<string[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const triggerEgg = useCallback((eggId: string) => {
    markEggDiscovered(eggId);
    const egg = getEggById(eggId);
    if (egg) setActiveEgg(egg);
  }, []);

  const dismiss = useCallback(() => setActiveEgg(null), []);

  const handleLogoClick = useCallback(() => {
    if (!mounted) return;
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
  }, [triggerEgg, mounted]);

  // ── Keydown: sigma word + Konami code ────────────────────────────────────
  useEffect(() => {
    if (!mounted) return;

    const KONAMI = [
      "ArrowUp", "ArrowUp",
      "ArrowDown", "ArrowDown",
      "ArrowLeft", "ArrowRight",
      "ArrowLeft", "ArrowRight",
      "b", "a",
    ];

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      typedKeys.current = (typedKeys.current + e.key).slice(-5).toLowerCase();
      if (typedKeys.current === "sigma") {
        triggerEgg("sigma_lord");
        typedKeys.current = "";
      }

      konamiSequence.current = [...konamiSequence.current, e.key].slice(-10);
      if (konamiSequence.current.join(",") === KONAMI.join(",")) {
        triggerEgg("konami_master");
        konamiSequence.current = [];
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerEgg, mounted]);

  // ── Idle timer: 60 seconds of no activity ────────────────────────────────
  useEffect(() => {
    if (!mounted) return;

    let idleTimer: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => triggerEgg("patient_soul"), 60000);
    };

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(idleTimer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [triggerEgg, mounted]);

  return { activeEgg, dismiss, handleLogoClick, logoClickCount };
}
