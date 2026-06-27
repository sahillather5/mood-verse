"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { OpenWhenCategory } from "@/constants/openWhenContent";
import { getOpenWhenCard } from "@/constants/openWhenContent";

interface CardContentProps {
  category: OpenWhenCategory;
  message: string;
  quote: string;
  action: string;
}

export function CardContent({ category, message, quote, action }: CardContentProps) {
  const card = getOpenWhenCard(category);
  const [displayedText, setDisplayedText] = useState("");
  const [showQuote, setShowQuote] = useState(false);
  const [showAction, setShowAction] = useState(false);

  // Typewriter effect for main message
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < message.length) {
        setDisplayedText(message.substring(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
        setTimeout(() => setShowQuote(true), 400);
      }
    }, 25);

    return () => clearInterval(interval);
  }, [message]);

  // Show action after quote
  useEffect(() => {
    if (showQuote) {
      const timer = setTimeout(() => setShowAction(true), 800);
      return () => clearTimeout(timer);
    }
  }, [showQuote]);

  return (
    <div className="space-y-8">
      {/* Main Message with Typewriter */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
        <p className="text-2xl md:text-3xl leading-relaxed text-white font-light">
          {displayedText}
          <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity }}>
            |
          </motion.span>
        </p>
      </motion.div>

      {/* Quote Section */}
      {showQuote && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="rounded-2xl border border-white/20 bg-white/5 backdrop-blur-md p-6 md:p-8">
            <blockquote className="text-xl md:text-2xl italic text-white/90 leading-relaxed">
              "{quote}"
            </blockquote>
          </div>
        </motion.div>
      )}

      {/* Action Suggestion */}
      {showAction && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="rounded-2xl border border-white/20 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-md p-6 md:p-8">
            <p className="text-sm uppercase tracking-widest text-white/60 mb-3">Suggested Action</p>
            <p className="text-lg text-white leading-relaxed">{action}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
