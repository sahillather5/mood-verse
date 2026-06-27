"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { ParticleBackground } from "@/components/shared/ParticleBackground";
import { CinematicText } from "@/components/shared/CinematicText";
import { Sparkles, Brain, Zap } from "lucide-react";
import { CinematicIntro } from "@/components/shared/CinematicIntro";

export default function HomePage() {
  const router = useRouter();
  const [introComplete, setIntroComplete] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [startContent, setStartContent] = useState(false);
  const [cinematicDone, setCinematicDone] = useState(false);

  useEffect(() => {
    // Intro animation timeline
    const introTimer = setTimeout(() => {
      setIntroComplete(true);
    }, 4000); // Typewriter + 1s extra

    const buttonTimer = setTimeout(() => {
      setShowButton(true);
    }, 4500); // Show button after intro

    const contentTimer = setTimeout(() => {
      setStartContent(true);
    }, 5000); // Start content fade in

    return () => {
      clearTimeout(introTimer);
      clearTimeout(buttonTimer);
      clearTimeout(contentTimer);
    };
  }, []);

  return (
    <>
      {!cinematicDone && (
        <CinematicIntro onComplete={() => setCinematicDone(true)} />
      )}
      {cinematicDone && (
        <div className="min-h-screen bg-[#0A0A0A] text-white overflow-hidden">
      {/* Particle Background */}
      <ParticleBackground />

      {/* Navbar */}
      <Navbar />

      {/* Hero Section with Intro Animation */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Gradient backdrop */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/20 to-transparent pointer-events-none" />

        {/* Intro Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="text-center z-10 px-8"
        >
          {/* Main Title - Typewriter Effect */}
          <div className="mb-8 h-20">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-7xl md:text-8xl font-bold font-poppins bg-gradient-to-r from-purple-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent tracking-tight">
                <CinematicText
                  text="MoodVerse"
                  speed={80}
                  showCursor={true}
                  onComplete={() => {
                    // Typewriter finished
                  }}
                />
              </h1>
            </motion.div>
          </div>

          {/* Tagline - Fade In */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={introComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 1 }}
            className="mb-12"
          >
            <p className="text-xl md:text-2xl text-gray-300 font-light max-w-2xl mx-auto">
              A Place Where Every Emotion Finds The Right Words
            </p>
          </motion.div>

          {/* Enter Button with Glow */}
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={showButton ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.6 }}
            onClick={() => router.push("/mood")}
            className="relative px-8 py-4 bg-gradient-to-r from-purple-500 to-cyan-400 rounded-lg font-semibold text-lg overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative z-10 flex items-center justify-center gap-2">
              Enter MoodVerse
              <motion.span
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.span>
            </span>

            {/* Glow Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-lg opacity-0 group-hover:opacity-50 blur transition-opacity duration-300 -z-10" />
          </motion.button>
        </motion.div>
      </section>

      {/* Content Sections - Reveal after intro */}
      {startContent && (
        <>
          {/* Hero Feature Section */}
          <section className="relative py-20 px-8 overflow-hidden">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-center mb-20"
              >
                <h2 className="text-5xl md:text-6xl font-bold font-poppins mb-6">
                  Express Yourself
                </h2>
                <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                  Transform your feelings into meaningful expressions with the power of AI
                </p>
              </motion.div>

              {/* Feature Cards */}
              <div className="grid md:grid-cols-3 gap-8">
                {/* Card 1 */}
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="group relative p-8 rounded-xl bg-gradient-to-br from-purple-900/30 to-purple-900/10 border border-purple-500/20 hover:border-purple-500/50 transition-colors duration-300"
                >
                  {/* Glow on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-600/0 to-purple-600/0 group-hover:from-purple-600/10 group-hover:to-purple-600/5 rounded-xl transition-all duration-300" />

                  <div className="relative z-10">
                    <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                      <Sparkles className="w-7 h-7 text-white" />
                    </div>

                    <h3 className="text-2xl font-bold font-poppins mb-3">
                      Express Your Emotion
                    </h3>
                    <p className="text-gray-400 leading-relaxed">
                      Tell MoodVerse how you&apos;re feeling, and let our AI understand the depth of your emotions with nuance and care.
                    </p>
                  </div>
                </motion.div>

                {/* Card 2 */}
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="group relative p-8 rounded-xl bg-gradient-to-br from-cyan-900/30 to-cyan-900/10 border border-cyan-500/20 hover:border-cyan-500/50 transition-colors duration-300"
                >
                  {/* Glow on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/0 to-cyan-600/0 group-hover:from-cyan-600/10 group-hover:to-cyan-600/5 rounded-xl transition-all duration-300" />

                  <div className="relative z-10">
                    <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                      <Zap className="w-7 h-7 text-white" />
                    </div>

                    <h3 className="text-2xl font-bold font-poppins mb-3">
                      Create Emotion Capsules
                    </h3>
                    <p className="text-gray-400 leading-relaxed">
                      Preserve your emotional journey in beautiful capsules. Look back and see how you&apos;ve grown through every moment.
                    </p>
                  </div>
                </motion.div>

                {/* Card 3 */}
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="group relative p-8 rounded-xl bg-gradient-to-br from-pink-900/30 to-pink-900/10 border border-pink-500/20 hover:border-pink-500/50 transition-colors duration-300"
                >
                  {/* Glow on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-pink-600/0 to-pink-600/0 group-hover:from-pink-600/10 group-hover:to-pink-600/5 rounded-xl transition-all duration-300" />

                  <div className="relative z-10">
                    <div className="w-14 h-14 bg-gradient-to-br from-pink-400 to-pink-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                      <Brain className="w-7 h-7 text-white" />
                    </div>

                    <h3 className="text-2xl font-bold font-poppins mb-3">
                      Connect With AI
                    </h3>
                    <p className="text-gray-400 leading-relaxed">
                      Receive personalized insights and wisdom powered by cutting-edge AI. Your emotional companion awaits.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Creator Signature Section */}
          <section className="relative py-20 px-8 overflow-hidden">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.5 }}
                className="text-center"
              >
                <div className="inline-block p-8 rounded-2xl bg-gradient-to-br from-purple-900/20 to-cyan-900/20 border border-purple-500/20">
                    <p className="text-lg text-gray-300 font-light italic max-w-2xl">
                    <span className="block mb-4">
                      &quot;Built with caffeine, late-night ideas,
                    </span>
                    <span className="block mb-6">
                      questionable decisions, and a lot of hope.&quot;
                    </span>
                    <span className="block text-purple-400 font-semibold">
                      — Sahil Lather
                    </span>
                  </p>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Bottom Fade Gradient */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
        </>
      )}
    </div>
      )}
    </>
  );
}
