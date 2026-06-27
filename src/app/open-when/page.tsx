"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { EnvelopeCard } from "@/components/open-when/EnvelopeCard";
import { getAllOpenWhenCards } from "@/constants/openWhenContent";
import { ParticleBackground } from "@/components/shared/ParticleBackground";

export default function OpenWhenPage() {
  const cards = getAllOpenWhenCards();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 overflow-hidden">
      <ParticleBackground />

      {/* Header */}
      <header className="relative z-10 px-6 py-16 lg:px-8 border-b border-white/10 backdrop-blur-md bg-black/20">
        <motion.div
          className="mx-auto max-w-6xl"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-4 inline-block">
            <motion.div
              className="text-5xl md:text-6xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              💌
            </motion.div>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">
            Open When...
          </h1>

          <p className="text-lg text-white/70 max-w-2xl leading-relaxed">
            Letters for every emotion. Messages that meet you where you are. When you feel lonely, angry, sad, or lost—there's a letter waiting for you. Open when you need it most.
          </p>
        </motion.div>
      </header>

      {/* Envelope Grid */}
      <section className="relative z-10 px-6 py-20 lg:px-8">
        <motion.div
          className="mx-auto max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {cards.map((card) => (
            <motion.div key={card.category} variants={itemVariants}>
              <EnvelopeCard category={card.category} />
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-6 py-20 lg:px-8 border-t border-white/10">
        <motion.div
          className="mx-auto max-w-6xl"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">How It Works</h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "💭",
                title: "Find Your Emotion",
                description: "Browse through 8 different emotional states. Find the one that matches how you're feeling right now.",
              },
              {
                icon: "📬",
                title: "Open the Envelope",
                description: "Click to open. Watch as your personalized letter unfolds with a message just for this moment.",
              },
              {
                icon: "💪",
                title: "Find Your Strength",
                description: "Read wisdom, quotes, and actionable suggestions designed to help you through this emotion.",
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="text-center"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Footer Note */}
      <section className="relative z-10 px-6 py-16 lg:px-8 border-t border-white/10">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-white/50 text-sm leading-relaxed">
            These letters are here for you. No judgment. No timeline. Open them whenever you need to feel seen, understood, and reminded that you're not alone in what you're feeling.
          </p>
          <div className="mt-8 pt-8 border-t border-white/10">
            <p className="text-white/40 text-xs">Made with care by MoodVerse</p>
          </div>
        </motion.div>
      </section>

      {/* Background Gradient */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/50 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
    </main>
  );
}
