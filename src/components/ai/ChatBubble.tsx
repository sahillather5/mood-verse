"use client";

import { motion } from "framer-motion";
import type { AiPersonality } from "@/lib/ai/personalities";
import { PERSONALITY_LABELS, PERSONALITY_STYLES } from "@/lib/ai/personalities";

interface ChatBubbleProps {
  message: string;
  isUser: boolean;
  personality: AiPersonality;
}

export function ChatBubble({ message, isUser, personality }: ChatBubbleProps) {
  const personalityStyle = PERSONALITY_STYLES[personality];
  const bubbleClass = isUser
    ? "rounded-[2rem] rounded-br-[0.75rem] bg-white/10 text-white border border-white/10"
    : `rounded-[2rem] rounded-bl-[0.75rem] ${personalityStyle.surface} ${personalityStyle.text} border ${personalityStyle.accent}/20`;

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} px-2 py-1`}>      
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={`max-w-[85%] ${bubbleClass} p-4 shadow-xl shadow-black/20`}
      >
        <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-white/60">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-sm">
            {isUser ? "You" : PERSONALITY_LABELS[personality].split(" ")[0]}
          </span>
          <span>{isUser ? "You" : PERSONALITY_LABELS[personality]}</span>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-6">{message}</p>
      </motion.div>
    </div>
  );
}
