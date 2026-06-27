"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";

const WISDOM_POOL = [
  { text: "The only way out is through.",                                          author: "Robert Frost"      },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar"      },
  { text: "Difficult roads often lead to beautiful destinations.",                  author: "Unknown"           },
  { text: "Your feelings are valid. Your healing is real.",                        author: "MoodVerse"         },
  { text: "Small steps every day add up to big changes.",                          author: "MoodVerse"         },
  { text: "The mind is everything. What you think, you become.",                   author: "Buddha"            },
  { text: "Every day is a second chance.",                                         author: "Unknown"           },
  { text: "You are allowed to be both a masterpiece and a work in progress.",      author: "Sophia Bush"       },
  { text: "Strength grows in the moments you think you can't go on.",             author: "Unknown"           },
  { text: "The comeback is always stronger than the setback.",                     author: "Unknown"           },
  { text: "Do it scared. Do it tired. Do it anyway.",                             author: "Unknown"           },
  { text: "Not all storms come to disrupt your life. Some come to clear your path.", author: "Unknown"         },
  { text: "You survived every bad day so far.",                                   author: "MoodVerse"         },
  { text: "Breathe. You are exactly where you need to be.",                       author: "MoodVerse"         },
  { text: "Progress, not perfection.",                                             author: "Unknown"           },
  { text: "The present moment is the only moment available to us.",               author: "Thich Nhat Hanh"   },
  { text: "Act as if what you do makes a difference. It does.",                   author: "William James"     },
  { text: "You are braver than you believe.",                                     author: "A.A. Milne"        },
  { text: "Silence is not empty. It is full of answers.",                         author: "Unknown"           },
  { text: "One day at a time. One moment at a time.",                             author: "MoodVerse"         },
];

export function DailyWisdom() {
  const [copied, setCopied] = useState(false);

  const todayQuote = useMemo(() => {
    const now = new Date();
    const seed =
      now.getFullYear() * 10000 +
      (now.getMonth() + 1) * 100 +
      now.getDate();
    const index = seed % WISDOM_POOL.length;
    return WISDOM_POOL[index];
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(todayQuote.text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6"
    >
      {/* Label */}
      <p className="text-xs uppercase tracking-widest text-purple-400">
        ✦ Daily Wisdom
      </p>

      {/* Quote */}
      <p className="text-lg text-white/90 font-light leading-relaxed italic mt-3">
        &ldquo;{todayQuote.text}&rdquo;
      </p>

      {/* Author */}
      <p className="text-sm text-white/40 mt-3">— {todayQuote.author}</p>

      {/* Copy button */}
      <button
        type="button"
        onClick={handleCopy}
        className="text-xs text-white/40 hover:text-white/70 transition-colors mt-4 flex items-center gap-1"
      >
        <span>{copied ? "✓" : "⎘"}</span>
        <span>{copied ? "Copied!" : "Copy"}</span>
      </button>
    </motion.div>
  );
}
