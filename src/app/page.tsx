"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { ParticleBackground } from "@/components/shared/ParticleBackground";
import { CinematicIntro } from "@/components/shared/CinematicIntro";
import Link from "next/link";

const MOODS = [
  { id: "happy",       emoji: "😊", label: "Happy",       color: "#ffd700" },
  { id: "sigma",       emoji: "😎", label: "Sigma",       color: "#ffd700" },
  { id: "love",        emoji: "❤️", label: "Love",        color: "#ff4757" },
  { id: "sad",         emoji: "😔", label: "Sad",         color: "#5352ed" },
  { id: "motivation",  emoji: "💪", label: "Motivation",  color: "#ff6348" },
  { id: "heartbroken", emoji: "💔", label: "Heartbroken", color: "#ff4757" },
  { id: "birthday",    emoji: "🥳", label: "Birthday",    color: "#ff6b9d" },
  { id: "angry",       emoji: "😤", label: "Angry",       color: "#ff4757" },
  { id: "lonely",      emoji: "🌧️", label: "Lonely",      color: "#747d8c" },
  { id: "friendship",  emoji: "🤝", label: "Friendship",  color: "#2ed573" },
  { id: "stressed",    emoji: "😰", label: "Stressed",    color: "#eccc68" },
  { id: "achievement", emoji: "🏆", label: "Achievement", color: "#ffd700" },
  { id: "confused",    emoji: "🤔", label: "Confused",    color: "#a29bfe" },
];

const FEATURES = [
  {
    emoji: "🎭",
    title: "13 Mood Experiences",
    description: "Every mood transforms the entire app — theme, music, particles, AI personality, and story.",
    color: "from-purple-500/20 to-purple-500/5",
    border: "border-purple-500/20",
  },
  {
    emoji: "🤖",
    title: "12 AI Personalities",
    description: "Sigma AI, Friend AI, Love AI, Gym AI, Career AI and more. Each speaks differently.",
    color: "from-cyan-500/20 to-cyan-500/5",
    border: "border-cyan-500/20",
  },
  {
    emoji: "💌",
    title: "Emotion Capsules",
    description: "Create personalized shareable experiences for people you care about.",
    color: "from-pink-500/20 to-pink-500/5",
    border: "border-pink-500/20",
  },
  {
    emoji: "✉️",
    title: "Future Letters",
    description: "Write a letter to your future self. Sealed. Delivered when the time is right.",
    color: "from-violet-500/20 to-violet-500/5",
    border: "border-violet-500/20",
  },
  {
    emoji: "🏆",
    title: "Achievements",
    description: "Unlock 8 achievements as you explore MoodVerse. Some are hidden.",
    color: "from-amber-500/20 to-amber-500/5",
    border: "border-amber-500/20",
  },
  {
    emoji: "🌍",
    title: "Community Wall",
    description: "Anonymous space to share what you feel. Only kindness here.",
    color: "from-teal-500/20 to-teal-500/5",
    border: "border-teal-500/20",
  },
  {
    emoji: "🎵",
    title: "Mood Music",
    description: "Real music changes with every mood. Powered by Jamendo's royalty-free library.",
    color: "from-green-500/20 to-green-500/5",
    border: "border-green-500/20",
  },
  {
    emoji: "🥚",
    title: "Easter Eggs",
    description: "5 hidden secrets across MoodVerse. Can you find them all?",
    color: "from-orange-500/20 to-orange-500/5",
    border: "border-orange-500/20",
  },
];

const STATS = [
  { value: "13", label: "Mood Experiences" },
  { value: "12", label: "AI Personalities" },
  { value: "8",  label: "Achievements"     },
  { value: "5",  label: "Easter Eggs"      },
];

export default function HomePage() {
  const router = useRouter();
  const [cinematicDone, setCinematicDone] = useState(false);
  const [hoveredMood, setHoveredMood] = useState<string | null>(null);

  return (
    <>
      {!cinematicDone && (
        <CinematicIntro onComplete={() => setCinematicDone(true)} />
      )}

      {cinematicDone && (
        <div className="min-h-screen bg-[#0A0A0A] text-white overflow-x-hidden">
          <ParticleBackground />
          <Navbar />

          {/* ── HERO ───────────────────────────────────────────────────── */}
          <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(108,99,255,0.15)_0%,transparent_70%)] pointer-events-none" />

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-center z-10 max-w-5xl mx-auto"
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-300 mb-8"
              >
                <span className="animate-pulse w-2 h-2 rounded-full bg-purple-400 inline-block" />
                Emotional Experience Platform
              </motion.div>

              {/* Heading */}
              <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-6 leading-none">
                <span className="bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-transparent">
                  Every Emotion
                </span>
                <br />
                <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  Finds Its Words
                </span>
              </h1>

              {/* Sub */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-xl md:text-2xl text-white/60 max-w-2xl mx-auto mb-12 leading-relaxed font-light"
              >
                MoodVerse transforms how you feel into experiences — with AI,
                music, stories, and human connection.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              >
                <button
                  onClick={() => router.push("/mood")}
                  className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-semibold text-lg overflow-hidden transition-all hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    Enter MoodVerse
                    <motion.span
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </span>
                </button>

                <Link
                  href="/auth/signup"
                  className="px-8 py-4 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:border-white/30 font-medium text-lg transition-all"
                >
                  Create Account
                </Link>
              </motion.div>
            </motion.div>

            {/* Scroll hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
            >
              <p className="text-white/30 text-xs uppercase tracking-widest">
                Scroll to explore
              </p>
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center pt-1.5"
              >
                <div className="w-1 h-2 rounded-full bg-white/40" />
              </motion.div>
            </motion.div>
          </section>

          {/* ── STATS ──────────────────────────────────────────────────── */}
          <section className="relative py-16 px-6 border-y border-white/5">
            <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
              {STATS.map((stat, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.6 }}
                  className="text-center"
                >
                  <p className="text-5xl font-black text-white mb-2">{stat.value}</p>
                  <p className="text-white/50 text-sm uppercase tracking-widest">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ── MOOD SHOWCASE ──────────────────────────────────────────── */}
          <section className="relative py-24 px-6 overflow-hidden">
            <div className="max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="text-center mb-16"
              >
                <p className="text-sm uppercase tracking-[0.3em] text-purple-400 mb-4">
                  Mood Engine
                </p>
                <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                  13 Complete Experiences
                </h2>
                <p className="text-white/50 text-lg max-w-2xl mx-auto">
                  Each mood changes everything — theme, music, particles, AI, and
                  story. Click any mood to enter its world.
                </p>
              </motion.div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
                {MOODS.map((mood, idx) => (
                  <motion.button
                    key={mood.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.04, duration: 0.4 }}
                    whileHover={{ scale: 1.1, y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => router.push(`/experience/${mood.id}`)}
                    onMouseEnter={() => setHoveredMood(mood.id)}
                    onMouseLeave={() => setHoveredMood(null)}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-200 cursor-pointer"
                    style={{
                      borderColor:
                        hoveredMood === mood.id ? mood.color + "60" : undefined,
                      backgroundColor:
                        hoveredMood === mood.id ? mood.color + "10" : undefined,
                    }}
                  >
                    <span className="text-3xl">{mood.emoji}</span>
                    <span className="text-xs text-white/60 font-medium">
                      {mood.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          </section>

          {/* ── FEATURES GRID ──────────────────────────────────────────── */}
          <section className="relative py-24 px-6">
            <div className="max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="text-center mb-16"
              >
                <p className="text-sm uppercase tracking-[0.3em] text-purple-400 mb-4">
                  Everything Inside
                </p>
                <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                  Built for Every Emotion
                </h2>
                <p className="text-white/50 text-lg max-w-2xl mx-auto">
                  Not a chatbot. Not a greeting card. An emotional experience platform.
                </p>
              </motion.div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {FEATURES.map((feature, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.07, duration: 0.6 }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    className={`rounded-2xl border ${feature.border} bg-gradient-to-br ${feature.color} p-6 transition-all duration-200`}
                  >
                    <div className="text-3xl mb-4">{feature.emoji}</div>
                    <h3 className="text-white font-bold mb-2">{feature.title}</h3>
                    <p className="text-white/50 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ── HOW IT WORKS ───────────────────────────────────────────── */}
          <section className="relative py-24 px-6 border-t border-white/5">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="text-center mb-16"
              >
                <p className="text-sm uppercase tracking-[0.3em] text-purple-400 mb-4">
                  Simple Flow
                </p>
                <h2 className="text-4xl md:text-5xl font-black text-white">
                  How It Works
                </h2>
              </motion.div>

              <div className="space-y-6">
                {[
                  {
                    step: "01",
                    title: "Choose Your Mood",
                    description:
                      "Select from 13 moods or let AI detect your emotion from what you type.",
                    color: "text-purple-400",
                  },
                  {
                    step: "02",
                    title: "Enter Your World",
                    description:
                      "The entire experience transforms — music, theme, particles, story, and AI personality.",
                    color: "text-cyan-400",
                  },
                  {
                    step: "03",
                    title: "Connect and Share",
                    description:
                      "Create capsules, write future letters, send awards, or share with the community.",
                    color: "text-pink-400",
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.15, duration: 0.6 }}
                    className="flex gap-6 items-start p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-white/20 transition-all"
                  >
                    <span
                      className={`text-4xl font-black ${item.color} flex-shrink-0 leading-none`}
                    >
                      {item.step}
                    </span>
                    <div>
                      <h3 className="text-white font-bold text-xl mb-2">
                        {item.title}
                      </h3>
                      <p className="text-white/50 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ── FINAL CTA ──────────────────────────────────────────────── */}
          <section className="relative py-32 px-6">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/10 to-transparent pointer-events-none" />
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="max-w-3xl mx-auto text-center"
            >
              <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
                Ready to Feel?
              </h2>
              <p className="text-white/50 text-xl mb-12 leading-relaxed">
                No matter what emotion brought you here —
                <br />
                MoodVerse will meet you exactly where you are.
              </p>
              <button
                onClick={() => router.push("/mood")}
                className="px-10 py-5 rounded-2xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold text-xl hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300"
              >
                Enter MoodVerse →
              </button>
            </motion.div>
          </section>

          {/* ── CREATOR SIGNATURE ──────────────────────────────────────── */}
          <section className="relative py-16 px-6 border-t border-white/5">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="max-w-2xl mx-auto text-center space-y-4"
            >
              <div className="h-px bg-white/10 mb-8" />
              <p className="text-white/40 text-sm italic leading-relaxed">
                &ldquo;Built with caffeine, late-night ideas,
                <br />
                questionable decisions, and a lot of hope.&rdquo;
              </p>
              <p className="text-purple-400 font-semibold">— Sahil Lather</p>
              <p className="text-white/20 text-xs mt-6">
                MoodVerse · A Place Where Every Emotion Finds The Right Words
              </p>
            </motion.div>
          </section>
        </div>
      )}
    </>
  );
}
