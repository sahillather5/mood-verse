"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { OpenWhenCategory } from "@/constants/openWhenContent";
import { getOpenWhenCard } from "@/constants/openWhenContent";

interface EnvelopeCardProps {
  category: OpenWhenCategory;
}

export function EnvelopeCard({ category }: EnvelopeCardProps) {
  const card = getOpenWhenCard(category);

  return (
    <Link href={`/open-when/${category}`}>
      <motion.div
        whileHover={{ scale: 1.05, y: -10 }}
        whileTap={{ scale: 0.95 }}
        className="cursor-pointer h-full"
      >
        {/* Envelope Container */}
        <div className="relative w-full h-80 perspective">
          {/* Main Envelope Body */}
          <motion.div
            className={`relative w-full h-full rounded-lg bg-gradient-to-br ${card.color} shadow-xl overflow-hidden group`}
            style={{
              transformStyle: "preserve-3d",
            }}
          >
            {/* Envelope Front */}
            <div className="absolute inset-0 p-6 flex flex-col items-center justify-center bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm">
              {/* Decorative Border */}
              <div className="absolute inset-0 border-2 border-white/20 rounded-lg pointer-events-none" />

              {/* Emoji/Icon */}
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {card.emoji}
              </div>

              {/* Label */}
              <h3 className="text-center font-bold text-white text-lg leading-tight">
                {card.label}
              </h3>

              {/* Sealed Line */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </div>

            {/* Envelope Flap - Animated on Hover */}
            <motion.div
              className={`absolute -top-1/2 left-0 right-0 w-full h-1/2 origin-top rounded-full bg-gradient-to-b ${card.color} shadow-2xl`}
              style={{
                clipPath: "polygon(0 50%, 0 100%, 50% 70%, 100% 100%, 100% 50%)",
              }}
              initial={{ rotateX: 0 }}
              whileHover={{ rotateX: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Flap Shine */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-50" />
            </motion.div>

            {/* Glowing Border on Hover */}
            <motion.div
              className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none"
              style={{
                boxShadow: `inset 0 0 30px rgba(255, 255, 255, 0.3), 0 0 30px rgba(255, 255, 255, 0.2)`,
              }}
              transition={{ duration: 0.3 }}
            />

            {/* Interactive Hint */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
            >
              <div className="text-white/80 text-sm font-semibold tracking-wider">
                CLICK TO OPEN
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </Link>
  );
}
