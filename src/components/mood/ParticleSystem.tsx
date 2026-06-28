"use client";

import { useEffect, useRef } from "react";
import type { MoodId } from "@/types";

interface ParticleSystemProps {
  moodId: MoodId;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  char: string;
  rotation: number;
  rotationSpeed: number;
  life: number;
  maxLife: number;
}

const MOOD_PARTICLE_CONFIG: Record<
  MoodId,
  {
    colors: string[];
    chars: string[];
    count: number;
    speed: number;
    size: [number, number];
    direction: "up" | "down" | "all" | "drift";
  }
> = {
  happy: {
    colors: ["#ffd700", "#ff9f43", "#f9ca24", "#fff200", "#ff6b6b"],
    chars: ["■", "●", "▲", "★", "✦"],
    count: 35,
    speed: 1.2,
    size: [6, 12],
    direction: "down",
  },
  birthday: {
    colors: ["#ff6b9d", "#7b5cff", "#ffd700", "#00d2ff", "#ff9f43"],
    chars: ["●", "■", "★", "✦", "▲"],
    count: 40,
    speed: 1.0,
    size: [6, 14],
    direction: "down",
  },
  love: {
    colors: ["#ff4757", "#ff6b81", "#ff8fa3", "#ffb3c1", "#ff4757"],
    chars: ["♥", "♥", "♥", "●", "✦"],
    count: 30,
    speed: 0.8,
    size: [8, 16],
    direction: "down",
  },
  friendship: {
    colors: ["#2ed573", "#7bed9f", "#70ffa3", "#26de81", "#2ed573"],
    chars: ["✦", "★", "●", "✦", "■"],
    count: 30,
    speed: 0.9,
    size: [5, 11],
    direction: "all",
  },
  motivation: {
    colors: ["#ff6348", "#ff9a50", "#ffd700", "#ff4757", "#ff6348"],
    chars: ["▲", "★", "●", "■", "✦"],
    count: 35,
    speed: 1.8,
    size: [6, 12],
    direction: "down",
  },
  sigma: {
    colors: ["#ffd700", "#f0c040", "#fff7a0", "#ffd700", "#c9a800"],
    chars: ["●", "■", "✦", "●", "▲"],
    count: 25,
    speed: 0.6,
    size: [4, 10],
    direction: "drift",
  },
  sad: {
    colors: ["#5352ed", "#7f97f8", "#a8b8ff", "#5352ed", "#3742fa"],
    chars: ["|", "|", "|", "●", "|"],
    count: 40,
    speed: 1.5,
    size: [2, 6],
    direction: "down",
  },
  lonely: {
    colors: ["#747d8c", "#a4b0be", "#95a5a6", "#747d8c", "#57606f"],
    chars: ["●", "✦", "●", "■", "●"],
    count: 20,
    speed: 0.4,
    size: [3, 8],
    direction: "drift",
  },
  heartbroken: {
    colors: ["#ff4757", "#ff6b81", "#ff4757", "#c0392b", "#ff4757"],
    chars: ["♦", "●", "♦", "▲", "♦"],
    count: 28,
    speed: 0.9,
    size: [5, 12],
    direction: "down",
  },
  stressed: {
    colors: ["#eccc68", "#f9ca24", "#ffd700", "#eccc68", "#f0a500"],
    chars: ["■", "▲", "●", "■", "✦"],
    count: 35,
    speed: 2.0,
    size: [4, 10],
    direction: "all",
  },
  angry: {
    colors: ["#ff4757", "#ff6348", "#ff4757", "#c0392b", "#ff0000"],
    chars: ["▲", "●", "▲", "■", "▲"],
    count: 40,
    speed: 2.5,
    size: [5, 13],
    direction: "down",
  },
  confused: {
    colors: ["#a29bfe", "#7c68ff", "#c8c0ff", "#a29bfe", "#6c5ce7"],
    chars: ["◉", "●", "■", "◉", "✦"],
    count: 30,
    speed: 1.0,
    size: [5, 12],
    direction: "all",
  },
  achievement: {
    colors: ["#ffd700", "#ffe68d", "#ffd700", "#f9ca24", "#fff200"],
    chars: ["★", "☆", "★", "✦", "★"],
    count: 45,
    speed: 1.3,
    size: [7, 15],
    direction: "down",
  },
};

export function ParticleSystem({ moodId, className }: ParticleSystemProps) {
  const canvasRef     = useRef<HTMLCanvasElement>(null);
  const particlesRef  = useRef<Particle[]>([]);
  const animFrameRef  = useRef<number>(0);
  const configRef     = useRef(
    MOOD_PARTICLE_CONFIG[moodId] ?? MOOD_PARTICLE_CONFIG.happy
  );

  useEffect(() => {
    configRef.current =
      MOOD_PARTICLE_CONFIG[moodId] ?? MOOD_PARTICLE_CONFIG.happy;
  }, [moodId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      if (!canvas) return;
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function createParticle(): Particle {
      const config  = configRef.current;
      const size    = config.size[0] + Math.random() * (config.size[1] - config.size[0]);
      const color   = config.colors[Math.floor(Math.random() * config.colors.length)];
      const char    = config.chars[Math.floor(Math.random() * config.chars.length)];
      const w       = canvas?.width  ?? window.innerWidth;
      const h       = canvas?.height ?? window.innerHeight;

      let vx = 0;
      let vy = 0;
      let startX = Math.random() * w;
      let startY = Math.random() * h;

      if (config.direction === "down") {
        startY = -size;
        startX = Math.random() * (canvas?.width ?? window.innerWidth);
        vx = (Math.random() - 0.5) * config.speed * 0.3;
        vy = config.speed * 0.5 + Math.random() * config.speed;
      } else if (config.direction === "all") {
        const angle = Math.random() * Math.PI * 2;
        vx = Math.cos(angle) * config.speed * (0.5 + Math.random() * 0.5);
        vy = Math.sin(angle) * config.speed * (0.5 + Math.random() * 0.5);
      } else {
        // drift
        vx = (Math.random() - 0.5) * config.speed;
        vy = (Math.random() - 0.5) * config.speed * 0.3 + 0.2;
      }

      const maxLife = 120 + Math.random() * 180;

      return {
        x: startX,
        y: startY,
        vx,
        vy,
        size,
        opacity: 0,
        color,
        char,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 3,
        life: 0,
        maxLife,
      };
    }

    // Seed particles spread across the entire screen
    const config = configRef.current;
    for (let i = 0; i < config.count; i++) {
      const p  = createParticle();
      p.x      = Math.random() * canvas.width;
      p.y      = Math.random() * canvas.height;
      p.life   = Math.random() * p.maxLife;
      p.opacity = 0.3 + Math.random() * 0.5;
      particlesRef.current.push(p);
    }

    function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.font = `${p.size}px Arial`;
      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";

      if (["♥", "★", "☆", "✦", "◉"].includes(p.char)) {
        ctx.fillText(p.char, 0, 0);
      } else if (p.char === "|") {
        ctx.fillRect(-p.size * 0.15, -p.size * 0.5, p.size * 0.3, p.size);
      } else if (p.char === "■") {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
      } else if (p.char === "▲") {
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.5);
        ctx.lineTo(p.size * 0.5, p.size * 0.5);
        ctx.lineTo(-p.size * 0.5, p.size * 0.5);
        ctx.closePath();
        ctx.fill();
      } else if (p.char === "♦") {
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.5);
        ctx.lineTo(p.size * 0.4, 0);
        ctx.lineTo(0, p.size * 0.5);
        ctx.lineTo(-p.size * 0.4, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        // circle fallback (●, ◉)
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function animate() {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cfg = configRef.current;
      const w   = canvas.width;
      const h   = canvas.height;

      particlesRef.current = particlesRef.current.map((p) => {
        p.life++;
        p.x        += p.vx;
        p.y        += p.vy;
        p.rotation += p.rotationSpeed;

        // Fade in / fade out
        const progress = p.life / p.maxLife;
        if (progress < 0.1) {
          p.opacity = (progress / 0.1) * 0.7;
        } else if (progress > 0.8) {
          p.opacity = ((1 - progress) / 0.2) * 0.7;
        } else {
          p.opacity = 0.5 + Math.random() * 0.2;
        }

        // Recycle when dead or off-screen
        if (
          p.life >= p.maxLife ||
          p.x < -50 || p.x > w + 50 ||
          p.y < -50 || p.y > h + 50
        ) {
          return createParticle();
        }

        return p;
      });

      // Maintain target count
      while (particlesRef.current.length < cfg.count) {
        particlesRef.current.push(createParticle());
      }

      particlesRef.current.forEach((p) => drawParticle(ctx, p));
      animFrameRef.current = requestAnimationFrame(animate);
    }

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
      particlesRef.current = [];
    };
  }, [moodId]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 ${className ?? ""}`}
      style={{ zIndex: 0 }}
    />
  );
}
