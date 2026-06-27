"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function CapsulePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center px-4 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <div className="mb-8 inline-block">
                <span className="text-6xl">💝</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400">
                Emotion Capsules
              </h1>
              <p className="text-xl md:text-2xl text-white/70 mb-8 leading-relaxed">
                Create personalized, shareable experiences that tell someone exactly how you feel about them. No words too small, no emotion too big.
              </p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
              >
                <Link href="/capsule/create">
                  <button className="px-10 py-4 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 hover:scale-105">
                    Create a Capsule
                  </button>
                </Link>
              </motion.div>
            </motion.div>

            {/* Feature Grid */}
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="grid md:grid-cols-3 gap-6 mt-20">
              <div className="p-6 rounded-2xl border border-purple-500/30 bg-purple-500/10 backdrop-blur-sm hover:border-purple-500/60 transition-colors">
                <div className="text-4xl mb-4">✍️</div>
                <h3 className="text-xl font-bold mb-2">Pour Your Heart Out</h3>
                <p className="text-white/60">Write personal messages, inside jokes, memories—everything that makes this moment special.</p>
              </div>

              <div className="p-6 rounded-2xl border border-purple-500/30 bg-purple-500/10 backdrop-blur-sm hover:border-purple-500/60 transition-colors">
                <div className="text-4xl mb-4">✨</div>
                <h3 className="text-xl font-bold mb-2">AI Transforms It</h3>
                <p className="text-white/60">Our AI elevates your emotion into personalized quotes, stories, and messages that feel cinematic.</p>
              </div>

              <div className="p-6 rounded-2xl border border-purple-500/30 bg-purple-500/10 backdrop-blur-sm hover:border-purple-500/60 transition-colors">
                <div className="text-4xl mb-4">🌐</div>
                <h3 className="text-xl font-bold mb-2">Share Instantly</h3>
                <p className="text-white/60">Send a unique link. They open it. Pure magic. Animated, beautiful, unforgettable.</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Preview Section */}
        <section className="px-4 py-20">
          <div className="max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} className="rounded-3xl border border-purple-500/30 bg-purple-500/5 backdrop-blur-md p-8 md:p-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">What They'll Experience</h2>

              <div className="space-y-6">
                <div className="flex gap-4 items-start">
                  <div className="text-3xl flex-shrink-0">📮</div>
                  <div>
                    <h4 className="text-lg font-bold mb-2">The Envelope Opens</h4>
                    <p className="text-white/70">A beautiful animation reveals your name as the sender. This is their moment.</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="text-3xl flex-shrink-0">💌</div>
                  <div>
                    <h4 className="text-lg font-bold mb-2">Your Message Unfolds</h4>
                    <p className="text-white/70">Personalized with mood-driven visuals, typography, and color palettes that match the emotion.</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="text-3xl flex-shrink-0">📖</div>
                  <div>
                    <h4 className="text-lg font-bold mb-2">Stories Within Stories</h4>
                    <p className="text-white/70">Cards that tell your story, custom-generated to match the occasion and their personality.</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="text-3xl flex-shrink-0">⭐</div>
                  <div>
                    <h4 className="text-lg font-bold mb-2">A Moment They'll Never Forget</h4>
                    <p className="text-white/70">Shareable, meaningful, deeply personal. This is how modern love looks.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-4 py-20">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.8 }}>
              <h2 className="text-4xl md:text-5xl font-black mb-6">Ready to Make Someone's Day?</h2>
              <p className="text-lg text-white/70 mb-8">Create your first Emotion Capsule. Show them how much they matter.</p>

              <Link href="/capsule/create">
                <button className="px-12 py-5 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 hover:scale-105">
                  Start Creating Now
                </button>
              </Link>
            </motion.div>
          </div>
        </section>
      </div>
    </main>
  );
}
