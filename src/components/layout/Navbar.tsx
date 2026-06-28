"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useEasterEggs } from "@/hooks/useEasterEggs";
import { EasterEggToast } from "@/components/easterEggs/EasterEggToast";

export function Navbar() {
  const { user, isAuthenticated, isLoading, signOut } = useAuth();
  const { activeEgg, dismiss, handleLogoClick, logoClickCount } = useEasterEggs();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="fixed top-0 left-0 right-0 z-50 px-8 py-6"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link href="/">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 cursor-pointer"
            onClick={handleLogoClick}
          >
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-cyan-400 rounded-lg flex items-center justify-center">
              <span
                className="text-white font-bold text-lg select-none"
                title={logoClickCount > 0 ? `${5 - logoClickCount} more...` : ""}
              >
                ✨
              </span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              MoodVerse
            </span>
          </motion.div>
        </Link>

        {/* Auth Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex items-center gap-4"
        >
          {!mounted ? (
            <div className="w-20 h-8 bg-white/10 rounded-lg animate-pulse" />
          ) : isLoading ? (
            <div className="w-20 h-8 bg-white/10 rounded-lg animate-pulse" />
          ) : !isAuthenticated ? (
            <>
              <Link href="/auth/login">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-all font-medium"
                >
                  Login
                </motion.button>
              </Link>
              <Link href="/auth/signup">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                >
                  Sign Up
                </motion.button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-all font-medium"
                >
                  Dashboard
                </motion.button>
              </Link>
              <Link href="/profile">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-purple-500/30 hover:bg-white/10 transition-all cursor-pointer"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {user?.username?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span className="text-white/90 font-medium hidden sm:block">
                    {user?.username || user?.email?.split("@")[0] || "User"}
                  </span>
                </motion.div>
              </Link>              <motion.button
                onClick={handleSignOut}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 rounded-lg text-white/80 hover:text-red-400 hover:bg-white/10 transition-all font-medium"
              >
                Sign Out
              </motion.button>
            </>
          )}
        </motion.div>
      </div>

      <EasterEggToast egg={activeEgg} onDismiss={dismiss} />
    </motion.nav>
  );
}
