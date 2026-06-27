"use client";

import { motion } from "framer-motion";
import type { MoodId } from "@/types";

interface ParticleSystemProps {
  moodId: MoodId;
  className?: string;
}

const particleShapes = {
  rain: "|",
  fire: "•",
  heart: "♥",
  confetti: "■",
  gold: "•",
  sparkle: "✦",
  balloon: "●",
  floating: "•",
  broken: "♦",
  chaos: "▸",
  spin: "◉",
  star: "☆",
};

const particleConfig: Record<MoodId, { count: number; color: string; size: number; style: string }> = {
  happy: { count: 14, color: "#f9d142", size: 10, style: "confetti" },
  birthday: { count: 14, color: "#ff86bf", size: 10, style: "balloon" },
  love: { count: 12, color: "#ff8fa3", size: 12, style: "heart" },
  friendship: { count: 12, color: "#78ffbd", size: 8, style: "sparkle" },
  motivation: { count: 12, color: "#ff9b6a", size: 10, style: "confetti" },
  sigma: { count: 10, color: "#ffd700", size: 8, style: "gold" },
  sad: { count: 12, color: "#7f97f8", size: 4, style: "rain" },
  lonely: { count: 10, color: "#a3a9b5", size: 6, style: "floating" },
  heartbroken: { count: 12, color: "#ff6a75", size: 8, style: "broken" },
  stressed: { count: 12, color: "#f4d86a", size: 8, style: "chaos" },
  angry: { count: 12, color: "#ff5a5a", size: 7, style: "fire" },
  confused: { count: 11, color: "#c8c0ff", size: 9, style: "spin" },
  achievement: { count: 12, color: "#ffda76", size: 9, style: "star" },
};

function createParticles(moodId: MoodId) {
  const config = particleConfig[moodId] ?? particleConfig.happy;
  return Array.from({ length: config.count }, (_, index) => {
    const left = 5 + (index * 13) % 85;
    const top = 8 + (index * 11) % 75;
    const delay = (index % 6) * 0.1;
    const size = Math.max(4, config.size + (index % 3) * 2 - 1);
    const char = particleShapes[config.style as keyof typeof particleShapes] ?? particleShapes.confetti;
    return {
      key: `${moodId}-${index}`,
      left,
      top,
      delay,
      size,
      color: config.color,
      char,
      style: config.style,
      rotate: index * 30,
    };
  });
}

export function ParticleSystem({ moodId, className }: ParticleSystemProps) {
  const validMoodId: MoodId = moodId in particleConfig ? moodId : "happy";
  const particles = createParticles(validMoodId);

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}>
      {particles.map((particle) => {
        const motionProps = {
          initial: { opacity: 0, y: 0, rotate: 0 },
          animate:
            particle.style === "rain"
              ? { opacity: [0, 1, 0], y: [0, 18, 32] }
              : particle.style === "gold"
              ? { opacity: [0, 1, 0.8], y: [0, -8, 0], rotate: [0, 90, 0] }
              : particle.style === "heart"
              ? { opacity: [0, 1, 0.9], y: [0, -18, -10], rotate: [0, 0, 8] }
              : particle.style === "fire"
              ? { opacity: [0, 1, 0.5], y: [0, -12, -24], rotate: [0, 0, 14] }
              : particle.style === "spin"
              ? { opacity: [0, 1, 0.85], rotate: [0, 180, 360], y: [0, -6, 0] }
              : particle.style === "chaos"
              ? { opacity: [0, 1, 0.7], x: [0, 6, -6], y: [0, 6, -6], rotate: [0, -20, 20] }
              : { opacity: [0, 1, 0.8], y: [0, -12, 0], rotate: [0, 10, 0] },
          transition: {
            duration: 2.8,
            delay: particle.delay,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          },
        } as const;

        const borderRadius = particle.style === "rain" ? "1px" : particle.style === "heart" ? "999px" : "8px";
        const shape = particle.char;
        const isTextShape = ["♥", "☆"].includes(shape);

        return (
          <motion.span
            key={particle.key}
            {...motionProps}
            className="absolute whitespace-pre text-center leading-none"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              fontSize: isTextShape ? `${particle.size}px` : `${particle.size}px`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              color: particle.color,
              borderRadius,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: ["rain", "floating", "chaos", "fire"].includes(particle.style)
                ? particle.color
                : "transparent",
              opacity: 0.8,
            }}
          >
            {isTextShape ? shape : ""}
          </motion.span>
        );
      })}
    </div>
  );
}
