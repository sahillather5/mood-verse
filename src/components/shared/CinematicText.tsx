"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface CinematicTextProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
  showCursor?: boolean;
}

export function CinematicText({
  text,
  speed = 50,
  onComplete,
  className = "",
  showCursor = true,
}: CinematicTextProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (displayedText.length < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText(text.slice(0, displayedText.length + 1));
      }, speed);

      return () => clearTimeout(timer);
    } else if (displayedText.length === text.length && !isComplete) {
      setIsComplete(true);
      onComplete?.();
    }
  }, [displayedText, text, speed, onComplete, isComplete]);

  return (
    <span className={className}>
      {displayedText}
      {showCursor && !isComplete && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          className="inline-block ml-1 w-0.5 h-12 bg-cyan-400"
        />
      )}
      {showCursor && isComplete && (
        <motion.span
          animate={{ opacity: [0.5, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          className="inline-block ml-1 w-0.5 h-12 bg-cyan-400"
        />
      )}
    </span>
  );
}
