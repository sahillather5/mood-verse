"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { MOODS, DEFAULT_MOOD_ID } from "@/constants";
import { getMoodTheme } from "@/lib/mood/themeEngine";
import type { CapsuleOccasion, MoodId } from "@/types";
import { saveCapsule } from "@/lib/supabase/capsules";
import { CapsuleMusicPicker } from "@/components/capsule/CapsuleMusicPicker";
import { useAuth } from "@/hooks/useAuth";

const occasions: { value: CapsuleOccasion; label: string; emoji: string }[] = [
  { value: "birthday", label: "Birthday", emoji: "🎂" },
  { value: "friendship", label: "Friendship", emoji: "🤝" },
  { value: "love", label: "Love", emoji: "💕" },
  { value: "support", label: "Support", emoji: "🤗" },
  { value: "motivation", label: "Motivation", emoji: "🚀" },
  { value: "congratulations", label: "Congratulations", emoji: "🏆" },
  { value: "just-because", label: "Just Because", emoji: "✨" },
];

function generateShareToken(): string {
  return Math.random().toString(36).substring(2, 11) + Math.random().toString(36).substring(2, 11);
}

export default function CreateCapsulePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [senderName, setSenderName] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [occasion, setOccasion] = useState<CapsuleOccasion>("birthday");
  const [moodId, setMoodId] = useState<MoodId>(DEFAULT_MOOD_ID);
  const [message, setMessage] = useState("");
  const [recipientNickname, setRecipientNickname] = useState("");
  const [insideJoke, setInsideJoke] = useState("");
  const [favoriteColor, setFavoriteColor] = useState("");
  const [selectedMusic, setSelectedMusic] = useState<{
    id: string;
    name: string;
    artist: string;
    audio: string;
  } | null>(null);

  // Generated content
  const [generatedContent, setGeneratedContent] = useState<any>(null);

  const theme = useMemo(() => getMoodTheme(moodId), [moodId]);
  const moodData = MOODS[moodId] || MOODS[DEFAULT_MOOD_ID];

  const isStep1Valid = senderName.trim() && recipientName.trim();
  const isStep2Valid = true; // All fields optional except those in step 1

  const handleStep1Continue = () => {
    if (!isStep1Valid) {
      setError("Please fill in your name and recipient name");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleStep2Continue = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/capsule/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          recipientName,
          recipientNickname: recipientNickname || undefined,
          occasion,
          message,
          insideJoke: insideJoke || undefined,
          mood: moodData.name,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Generation failed");
      }

      setGeneratedContent(data.content);
      setStep(3);
    } catch (err) {
      console.error("Error generating content:", err);
      setError("Failed to generate capsule content. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCapsule = async () => {
    if (!user?.id) {
      router.push("/auth/login");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const token = generateShareToken();
      const capsule = await saveCapsule({
        token,
        creatorId: user?.id ?? "",
        creatorName: user?.username ?? user?.email?.split("@")[0] ?? "Anonymous",
        recipientName,
        recipientNickname: recipientNickname || undefined,
        moodId,
        occasion,
        message,
        insideJoke: insideJoke || undefined,
        favoriteColor: favoriteColor || undefined,
        openingMessage: generatedContent.openingMessage,
        appreciationText: generatedContent.appreciationText,
        quote: generatedContent.quote,
        quoteAuthor: generatedContent.quoteAuthor,
        storyCards: generatedContent.storyCards,
        signature: senderName,
        musicTrackId:   selectedMusic?.id,
        musicTrackName: selectedMusic?.name,
        musicArtist:    selectedMusic?.artist,
        musicAudio:     selectedMusic?.audio,
        viewCount: 0,
      });

      // Redirect to share page
      router.push(`/capsule/${token}?created=true`);
    } catch (err) {
      console.error("Error saving capsule:", err);
      setError("Failed to save capsule. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen text-white overflow-hidden" style={{ background: theme.background }}>
      {/* Progress bar */}
      <div className="sticky top-0 z-40 px-4 py-6 border-b border-white/10 backdrop-blur-xl bg-black/20">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between mb-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex-1 flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                    s === step
                      ? "bg-gradient-to-r from-pink-500 to-purple-500 scale-110"
                      : s < step
                        ? "bg-green-500"
                        : "bg-white/10"
                  }`}
                >
                  {s < step ? "✓" : s}
                </div>
                {s < 3 && (
                  <div
                    className={`flex-1 h-1 mx-2 rounded-full transition-all ${
                      s < step ? "bg-green-500" : "bg-white/10"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="text-sm text-white/60">
            {step === 1 && "Step 1 of 3: Basic Information"}
            {step === 2 && "Step 2 of 3: Personal Touch"}
            {step === 3 && "Step 3 of 3: Preview & Generate"}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
                <div>
                  <h1 className="text-4xl font-black mb-2">Let's Begin</h1>
                  <p className="text-white/60">Who are we creating this for?</p>
                </div>

                <div className="space-y-6">
                  {/* Sender Name */}
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-3">Your Name (Sender)</label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="What should we call you?"
                      className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none transition-all"
                    />
                  </div>

                  {/* Recipient Name */}
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-3">Recipient Name</label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Who is this capsule for?"
                      className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none transition-all"
                    />
                  </div>

                  {/* Occasion */}
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-3">Occasion</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {occasions.map((occ) => (
                        <button
                          key={occ.value}
                          onClick={() => setOccasion(occ.value)}
                          className={`p-3 rounded-xl transition-all text-sm font-medium ${
                            occasion === occ.value
                              ? "bg-gradient-to-r from-pink-500 to-purple-500 border-white/20"
                              : "bg-white/5 border border-white/10 hover:bg-white/10"
                          }`}
                        >
                          <div className="text-xl mb-1">{occ.emoji}</div>
                          <div className="text-xs line-clamp-1">{occ.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mood Selector */}
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-3">Choose a Mood (Optional)</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {Object.entries(MOODS).map(([id, mood]) => (
                        <button
                          key={id}
                          onClick={() => setMoodId(id as MoodId)}
                          className={`p-4 rounded-2xl transition-all border ${
                            moodId === id
                              ? "border-white/50 bg-white/10"
                              : "border-white/10 bg-white/5 hover:border-white/30"
                          }`}
                        >
                          <div className="text-3xl mb-2">{mood.emoji}</div>
                          <div className="text-xs font-medium line-clamp-2">{mood.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {error && <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm">{error}</div>}

                <div className="flex gap-4 pt-8">
                  <button
                    onClick={() => router.back()}
                    className="px-8 py-3 rounded-full border border-white/20 text-white hover:bg-white/5 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleStep1Continue}
                    className="flex-1 px-8 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all"
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Personal Touch */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
                <div>
                  <h1 className="text-4xl font-black mb-2">Personal Touch</h1>
                  <p className="text-white/60">Make it truly theirs</p>
                </div>

                <div className="space-y-6">
                  {/* Message */}
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-3">Your Message</label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="What do you want to say? Share your heart..."
                      rows={5}
                      className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none transition-all resize-none"
                    />
                    <p className="text-xs text-white/40 mt-2">{message.length} characters</p>
                  </div>

                  {/* Nickname */}
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-3">Nickname (Optional)</label>
                    <input
                      type="text"
                      value={recipientNickname}
                      onChange={(e) => setRecipientNickname(e.target.value)}
                      placeholder="Any special nickname for them?"
                      className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none transition-all"
                    />
                  </div>

                  {/* Inside Joke */}
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-3">Inside Joke or Memory (Optional)</label>
                    <textarea
                      value={insideJoke}
                      onChange={(e) => setInsideJoke(e.target.value)}
                      placeholder="A moment only you two share..."
                      rows={3}
                      className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none transition-all resize-none"
                    />
                  </div>

                  {/* Favorite Color */}
                  <div>
                    <label className="block text-sm font-semibold text-white/80 mb-3">Favorite Color (Optional)</label>
                    <div className="flex gap-3">
                      <input
                        type="color"
                        value={favoriteColor || "#ec4899"}
                        onChange={(e) => setFavoriteColor(e.target.value)}
                        className="w-16 h-12 rounded-xl cursor-pointer border border-white/10"
                      />
                      <input
                        type="text"
                        value={favoriteColor}
                        onChange={(e) => setFavoriteColor(e.target.value)}
                        placeholder="#ec4899"
                        className="flex-1 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none transition-all text-sm"
                      />
                    </div>
                  </div>

                  {/* Music Picker */}
                  <CapsuleMusicPicker
                    moodId={moodId}
                    selected={selectedMusic}
                    onSelect={setSelectedMusic}
                  />
                </div>

                {error && <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm">{error}</div>}

                <div className="flex gap-4 pt-8">
                  <button
                    onClick={() => setStep(1)}
                    className="px-8 py-3 rounded-full border border-white/20 text-white hover:bg-white/5 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleStep2Continue}
                    disabled={isLoading}
                    className="flex-1 px-8 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "Generating..." : "Generate Capsule"}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Preview */}
            {step === 3 && generatedContent && (
              <motion.div key="step3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8">
                <div>
                  <h1 className="text-4xl font-black mb-2">Your Capsule</h1>
                  <p className="text-white/60">Here's what {recipientName} will see</p>
                </div>

                {/* Preview */}
                <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md p-8 space-y-6">
                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-widest mb-3">Opening</p>
                    <p className="text-2xl font-bold text-white">{generatedContent.openingMessage}</p>
                  </div>

                  <div className="h-px bg-gradient-to-r from-white/0 via-white/20 to-white/0" />

                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-widest mb-3">About You</p>
                    <p className="text-white/80 leading-relaxed">{generatedContent.appreciationText}</p>
                  </div>

                  <div className="h-px bg-gradient-to-r from-white/0 via-white/20 to-white/0" />

                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-widest mb-3">For You</p>
                    <blockquote className="text-xl italic text-white/90">"{generatedContent.quote}"</blockquote>
                    <p className="text-sm text-white/60 mt-2">— {generatedContent.quoteAuthor}</p>
                  </div>

                  <div className="h-px bg-gradient-to-r from-white/0 via-white/20 to-white/0" />

                  <div>
                    <p className="text-xs text-white/50 uppercase tracking-widest mb-3">Story Cards</p>
                    <div className="grid grid-cols-3 gap-3">
                      {generatedContent.storyCards.map((card: any) => (
                        <div key={card.id} className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                          <div className="text-2xl mb-2">{card.icon}</div>
                          <h4 className="text-sm font-bold text-white mb-1">{card.title}</h4>
                          <p className="text-xs text-white/60 line-clamp-2">{card.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="h-px bg-gradient-to-r from-white/0 via-white/20 to-white/0" />

                  <div className="text-right">
                    <p className="text-sm text-white/60">With love,</p>
                    <p className="text-lg font-bold text-white">{senderName}</p>
                  </div>
                </div>

                {error && <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-200 text-sm">{error}</div>}

                <div className="flex gap-4 pt-8">
                  <button
                    onClick={() => setStep(2)}
                    className="px-8 py-3 rounded-full border border-white/20 text-white hover:bg-white/5 transition-all"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSaveCapsule}
                    disabled={isLoading}
                    className="flex-1 px-8 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "Creating..." : "Create & Share"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
