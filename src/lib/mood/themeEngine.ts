import type { MoodId } from "@/types";

export interface MoodThemeConfig {
  background: string;
  gradient: string;
  primary: string;
  text: string;
  particleStyle: string;
  animationStyle: string;
}

const MOOD_THEME_CONFIG: Record<MoodId, MoodThemeConfig> = {
  happy: {
    background: "#201400",
    gradient: "linear-gradient(135deg, #f7d34b 0%, #f7b400 100%)",
    primary: "#ffd700",
    text: "#1d1111",
    particleStyle: "confetti",
    animationStyle: "bounce",
  },
  birthday: {
    background: "#1f0919",
    gradient: "linear-gradient(135deg, #ff6b9d 0%, #7b5cff 100%)",
    primary: "#ff6b9d",
    text: "#ffffff",
    particleStyle: "balloon",
    animationStyle: "float",
  },
  love: {
    background: "#19070c",
    gradient: "linear-gradient(135deg, #ff4757 0%, #ff8a96 100%)",
    primary: "#ff4757",
    text: "#fff1f3",
    particleStyle: "heart",
    animationStyle: "pulse",
  },
  friendship: {
    background: "#07140a",
    gradient: "linear-gradient(135deg, #2ed573 0%, #70ffa3 100%)",
    primary: "#2ed573",
    text: "#efffee",
    particleStyle: "sparkle",
    animationStyle: "glide",
  },
  motivation: {
    background: "#1d0d05",
    gradient: "linear-gradient(135deg, #ff6348 0%, #ff9a50 100%)",
    primary: "#ff6348",
    text: "#fff6ed",
    particleStyle: "energy",
    animationStyle: "burst",
  },
  sigma: {
    background: "#050505",
    gradient: "linear-gradient(135deg, #000000 0%, #2e2200 100%)",
    primary: "#ffd700",
    text: "#f7e6a8",
    particleStyle: "gold",
    animationStyle: "cinematic",
  },
  sad: {
    background: "#070b18",
    gradient: "linear-gradient(135deg, #1c2a52 0%, #283b79 100%)",
    primary: "#5352ed",
    text: "#dde5ff",
    particleStyle: "rain",
    animationStyle: "drift",
  },
  lonely: {
    background: "#0b0d14",
    gradient: "linear-gradient(135deg, #747d8c 0%, #4f5864 100%)",
    primary: "#98a2b8",
    text: "#d9dee8",
    particleStyle: "floating",
    animationStyle: "slow",
  },
  heartbroken: {
    background: "#120606",
    gradient: "linear-gradient(135deg, #ff4757 0%, #7c121b 100%)",
    primary: "#ff4757",
    text: "#ffe6e8",
    particleStyle: "broken",
    animationStyle: "shatter",
  },
  stressed: {
    background: "#1f1605",
    gradient: "linear-gradient(135deg, #eccc68 0%, #b28514 100%)",
    primary: "#eccc68",
    text: "#1b1205",
    particleStyle: "chaos",
    animationStyle: "shake",
  },
  angry: {
    background: "#140606",
    gradient: "linear-gradient(135deg, #ff4757 0%, #0c0908 100%)",
    primary: "#ff4757",
    text: "#ffe6e5",
    particleStyle: "fire",
    animationStyle: "flare",
  },
  confused: {
    background: "#14101f",
    gradient: "linear-gradient(135deg, #a29bfe 0%, #7c68ff 100%)",
    primary: "#a29bfe",
    text: "#eef0ff",
    particleStyle: "spin",
    animationStyle: "twirl",
  },
  achievement: {
    background: "#1c1406",
    gradient: "linear-gradient(135deg, #ffd700 0%, #ffe68d 100%)",
    primary: "#ffd700",
    text: "#1f1102",
    particleStyle: "star",
    animationStyle: "radiant",
  },
};

export function getMoodTheme(moodId: MoodId): MoodThemeConfig {
  return MOOD_THEME_CONFIG[moodId] ?? MOOD_THEME_CONFIG.happy;
}
