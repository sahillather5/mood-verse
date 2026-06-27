"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  getCommunityPosts,
  createCommunityPost,
  toggleReaction,
  MOOD_TAGS,
  REACTION_EMOJIS,
  type CommunityPost,
} from "@/lib/supabase/communityWall";
import Link from "next/link";

const LIMIT = 20;

const STARTER_PROMPTS = [
  "Today I survived.",
  "Today I improved.",
  "Today I kept going.",
  "I'm grateful for...",
  "One small win today:",
  "Right now I feel...",
  "I'm proud that I...",
  "Something that helped me:",
];

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getMoodTagInfo(id: string) {
  return MOOD_TAGS.find((t) => t.id === id) ?? MOOD_TAGS[0];
}

export default function CommunityWallPage() {
  const { user, isAuthenticated } = useAuth();

  const [posts, setPosts]               = useState<CommunityPost[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [isPosting, setIsPosting]       = useState(false);
  const [content, setContent]           = useState("");
  const [selectedMoodTag, setSelectedMoodTag] = useState("general");
  const [filterTag, setFilterTag]       = useState("all");
  const [showCompose, setShowCompose]   = useState(false);
  const [postSuccess, setPostSuccess]   = useState(false);
  const [loadingMore, setLoadingMore]   = useState(false);
  const [hasMore, setHasMore]           = useState(true);
  const [currentOffset, setCurrentOffset] = useState(0);

  // ── Load / reload posts ──────────────────────────────────────────────────
  const loadPosts = useCallback(
    async (tag: string, reset: boolean) => {
      const off = reset ? 0 : currentOffset;
      if (reset) setIsLoading(true);
      else       setLoadingMore(true);

      const newPosts = await getCommunityPosts(user?.id, tag, LIMIT, off);

      if (reset) {
        setPosts(newPosts);
        setCurrentOffset(LIMIT);
      } else {
        setPosts((prev) => [...prev, ...newPosts]);
        setCurrentOffset((prev) => prev + LIMIT);
      }

      setHasMore(newPosts.length === LIMIT);
      setIsLoading(false);
      setLoadingMore(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.id, currentOffset]
  );

  // Reload from scratch whenever filter or auth state changes
  useEffect(() => {
    setCurrentOffset(0);
    loadPosts(filterTag, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterTag, user?.id]);

  // ── Submit a post ────────────────────────────────────────────────────────
  async function handlePost() {
    if (!content.trim() || !user?.id || isPosting) return;
    setIsPosting(true);

    const newPost = await createCommunityPost(
      content,
      selectedMoodTag,
      user.id
    );

    if (newPost) {
      setPosts((prev) => [newPost, ...prev]);
      setContent("");
      setShowCompose(false);
      setPostSuccess(true);
      setTimeout(() => setPostSuccess(false), 3000);
    }

    setIsPosting(false);
  }

  // ── Toggle reaction ──────────────────────────────────────────────────────
  async function handleReact(postId: string, emoji: string) {
    if (!user?.id) return;

    const didAdd = await toggleReaction(postId, user.id, emoji);

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              reaction_count: (p.reaction_count ?? 0) + (didAdd ? 1 : -1),
              user_reacted:   didAdd,
            }
          : p
      )
    );
  }

  // ── Use a starter prompt ─────────────────────────────────────────────────
  function usePrompt(p: string) {
    setContent(p);
    setShowCompose(true);
  }

  // ────────────────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-2xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <p className="text-sm uppercase tracking-[0.28em] text-purple-400 mb-3">
            Community Wall
          </p>
          <h1 className="text-4xl font-bold text-white">You Are Not Alone</h1>
          <p className="text-white/50 mt-2 text-sm leading-relaxed">
            An anonymous space to share what you&apos;re feeling.
            <br />
            Only kindness here.
          </p>
        </div>

        {/* Post success banner */}
        <AnimatePresence>
          {postSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 rounded-2xl border border-green-500/20 bg-green-500/10 p-4 text-center text-green-300 text-sm"
            >
              ✓ Your message has been shared anonymously
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compose area */}
        {isAuthenticated ? (
          <div className="mb-8">
            <AnimatePresence mode="wait">
              {!showCompose ? (
                <motion.button
                  key="compose-btn"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowCompose(true)}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-left text-white/40 hover:border-purple-500/30 hover:text-white/60 transition-all"
                >
                  Share something anonymously...
                </motion.button>
              ) : (
                <motion.div
                  key="compose-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="rounded-2xl border border-purple-500/20 bg-white/5 p-5 space-y-4"
                >
                  <textarea
                    className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 transition-colors text-sm leading-relaxed"
                    rows={3}
                    maxLength={150}
                    placeholder="What's on your mind? (150 chars max)"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    autoFocus
                  />

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/30">
                      {content.length}/150
                    </span>
                    <span className="text-xs text-white/30">
                      Posted anonymously
                    </span>
                  </div>

                  {/* Mood tag selector */}
                  <div>
                    <p className="text-xs text-white/40 mb-2">Tag your post</p>
                    <div className="flex flex-wrap gap-2">
                      {MOOD_TAGS.map((tag) => (
                        <button
                          key={tag.id}
                          onClick={() => setSelectedMoodTag(tag.id)}
                          className={`rounded-full border px-3 py-1 text-xs transition-all ${
                            selectedMoodTag === tag.id
                              ? "border-purple-500 bg-purple-500/20 text-purple-300"
                              : "border-white/10 bg-white/5 text-white/50 hover:border-white/30"
                          }`}
                        >
                          {tag.emoji} {tag.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setShowCompose(false);
                        setContent("");
                      }}
                      className="px-4 py-2 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={!content.trim() || isPosting}
                      onClick={handlePost}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                        content.trim() && !isPosting
                          ? "bg-purple-500 hover:bg-purple-400 text-white"
                          : "bg-white/5 text-white/20 cursor-not-allowed"
                      }`}
                    >
                      {isPosting ? "Sharing..." : "Share Anonymously"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-5 text-center space-y-3">
            <p className="text-white/60 text-sm">
              Sign in to share your thoughts anonymously
            </p>
            <Link
              href="/auth/login"
              className="inline-block px-6 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-medium transition-all"
            >
              Sign In
            </Link>
          </div>
        )}

        {/* Starter prompts */}
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-white/30 mb-3">
            Need inspiration?
          </p>
          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => usePrompt(p)}
                disabled={!isAuthenticated}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50 hover:border-purple-500/30 hover:text-white/80 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Filter tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setFilterTag("all")}
            className={`flex-shrink-0 rounded-full border px-4 py-1.5 text-xs transition-all ${
              filterTag === "all"
                ? "border-purple-500 bg-purple-500/20 text-purple-300"
                : "border-white/10 bg-white/5 text-white/50 hover:border-white/30"
            }`}
          >
            ✨ All
          </button>
          {MOOD_TAGS.map((tag) => (
            <button
              key={tag.id}
              onClick={() => setFilterTag(tag.id)}
              className={`flex-shrink-0 rounded-full border px-4 py-1.5 text-xs transition-all ${
                filterTag === tag.id
                  ? "border-purple-500 bg-purple-500/20 text-purple-300"
                  : "border-white/10 bg-white/5 text-white/50 hover:border-white/30"
              }`}
            >
              {tag.emoji} {tag.label}
            </button>
          ))}
        </div>

        {/* Posts list */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="text-5xl">🌱</div>
            <p className="text-white/50">No posts yet in this category.</p>
            <p className="text-white/30 text-sm">
              Be the first to share something.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {posts.map((post, idx) => {
                const tagInfo = getMoodTagInfo(post.mood_tag);

                return (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: idx < 5 ? idx * 0.05 : 0,
                    }}
                    className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3 hover:border-white/20 transition-all"
                  >
                    {/* Post header */}
                    <div className="flex items-center justify-between">
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-white/50">
                        {tagInfo.emoji} {tagInfo.label}
                      </span>
                      <span className="text-xs text-white/30">
                        {timeAgo(post.created_at)}
                      </span>
                    </div>

                    {/* Post content */}
                    <p className="text-white/90 text-sm leading-relaxed">
                      {post.content}
                    </p>

                    {/* Reactions */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {REACTION_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => handleReact(post.id, emoji)}
                          disabled={!isAuthenticated}
                          className={`rounded-full border px-2.5 py-1 text-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                            post.user_reacted
                              ? "border-purple-500/50 bg-purple-500/10 text-purple-300"
                              : "border-white/10 bg-white/5 text-white/60 hover:border-white/30"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                      {(post.reaction_count ?? 0) > 0 && (
                        <span className="text-xs text-white/30 ml-1">
                          {post.reaction_count}{" "}
                          {post.reaction_count === 1 ? "reaction" : "reactions"}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Load more */}
            {hasMore && (
              <div className="text-center pt-4">
                <button
                  onClick={() => loadPosts(filterTag, false)}
                  disabled={loadingMore}
                  className="px-6 py-3 rounded-2xl border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-all text-sm disabled:opacity-50"
                >
                  {loadingMore ? "Loading..." : "Load More"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Footer note */}
        <div className="mt-16 text-center space-y-1">
          <p className="text-white/20 text-xs">All posts are anonymous.</p>
          <p className="text-white/20 text-xs">
            Be kind. You never know what someone is going through.
          </p>
        </div>
      </div>
    </main>
  );
}
