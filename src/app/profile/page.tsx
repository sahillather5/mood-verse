"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { getProfile, upsertProfile } from "@/lib/supabase/profiles";
import { getUserAchievements } from "@/lib/achievements/achievementEngine";
import { getCheckinStats } from "@/lib/supabase/dailyCheckins";
import { getUserLetters } from "@/lib/supabase/futureLetters";
import { createSupabaseClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/lib/supabase/profiles";
import { ACHIEVEMENTS } from "@/constants/achievements";
import { Navbar } from "@/components/layout/Navbar";

const MOOD_OPTIONS = [
  { id: "happy",       emoji: "😊", label: "Happy"       },
  { id: "sigma",       emoji: "😎", label: "Sigma"       },
  { id: "love",        emoji: "❤️", label: "Love"        },
  { id: "sad",         emoji: "😔", label: "Sad"         },
  { id: "motivation",  emoji: "💪", label: "Motivated"   },
  { id: "birthday",    emoji: "🥳", label: "Birthday"    },
  { id: "friendship",  emoji: "🤝", label: "Friendship"  },
  { id: "achievement", emoji: "🏆", label: "Achievement" },
];

type TabId = "profile" | "settings" | "account";

const TABS: { id: TabId; label: string; emoji: string }[] = [
  { id: "profile",  label: "Profile",  emoji: "👤" },
  { id: "settings", label: "Settings", emoji: "⚙️" },
  { id: "account",  label: "Account",  emoji: "🔐" },
];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50 transition-colors text-sm";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, signOut } = useAuth();

  const [activeTab, setActiveTab]           = useState<TabId>("profile");
  const [profile, setProfile]               = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving]                 = useState(false);
  const [saveSuccess, setSaveSuccess]       = useState(false);
  const [saveError, setSaveError]           = useState("");

  // Profile fields
  const [username, setUsername]       = useState("");
  const [bio, setBio]                 = useState("");
  const [favoriteMood, setFavoriteMood] = useState("happy");

  // Settings
  const [musicEnabled, setMusicEnabled]           = useState(true);
  const [showAchievements, setShowAchievements]   = useState(true);

  // Stats
  const [streak, setStreak]                       = useState(0);
  const [totalCheckins, setTotalCheckins]         = useState(0);
  const [letterCount, setLetterCount]             = useState(0);
  const [achievementCount, setAchievementCount]   = useState(0);

  // Account
  const [newPassword, setNewPassword]             = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving]       = useState(false);
  const [passwordError, setPasswordError]         = useState("");
  const [passwordSuccess, setPasswordSuccess]     = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteText, setDeleteText]               = useState("");

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!user?.id) return;

    async function loadData() {
      if (!user?.id) return;
      setProfileLoading(true);

      const [profileData, achievements, checkinStats, letters] =
        await Promise.all([
          getProfile(user.id),
          getUserAchievements(user.id),
          getCheckinStats(user.id),
          getUserLetters(user.id),
        ]);

      if (profileData) {
        setProfile(profileData);
        setUsername(profileData.username ?? user.username ?? "");
        setBio(profileData.bio ?? "");
        setFavoriteMood(profileData.favorite_mood ?? "happy");
        setMusicEnabled(profileData.music_enabled ?? true);
        setShowAchievements(profileData.show_achievements ?? true);
      } else {
        setUsername(user.username ?? "");
      }

      setAchievementCount(achievements.length);
      setStreak(checkinStats.currentStreak);
      setTotalCheckins(checkinStats.totalCheckins);
      setLetterCount(letters.length);
      setProfileLoading(false);
    }

    loadData();
  }, [user?.id, user?.username]);

  async function handleSaveProfile() {
    if (!user?.id) return;
    setSaving(true);
    setSaveError("");
    setSaveSuccess(false);

    if (username.trim().length < 3) {
      setSaveError("Username must be at least 3 characters");
      setSaving(false);
      return;
    }

    const result = await upsertProfile(user.id, {
      username:          username.trim(),
      bio:               bio.trim(),
      favorite_mood:     favoriteMood,
      music_enabled:     musicEnabled,
      show_achievements: showAchievements,
    });

    if (result) {
      setProfile(result);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      setSaveError("Failed to save. Please try again.");
    }
    setSaving(false);
  }

  async function handleChangePassword() {
    if (!newPassword || !confirmNewPassword) {
      setPasswordError("Please fill in both fields");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setPasswordSaving(true);
    setPasswordError("");
    setPasswordSuccess(false);

    try {
      const supabase = createSupabaseClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordError(error.message);
      } else {
        setPasswordSuccess(true);
        setNewPassword("");
        setConfirmNewPassword("");
        setTimeout(() => setPasswordSuccess(false), 3000);
      }
    } catch {
      setPasswordError("Failed to update password");
    }
    setPasswordSaving(false);
  }

  async function handleDeleteAccount() {
    if (deleteText !== "DELETE") return;
    await signOut();
    router.push("/");
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  if (isLoading || profileLoading) {
    return (
      <main className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </main>
    );
  }

  if (!isAuthenticated || !user) return null;

  const displayUsername =
    username || user.username || user.email?.split("@")[0] || "User";
  const favMood = MOOD_OPTIONS.find((m) => m.id === favoriteMood) ?? MOOD_OPTIONS[0];

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar />

      <div className="max-w-3xl mx-auto px-6 pt-32 pb-20 space-y-8">

        {/* ── PROFILE HEADER ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-6"
        >
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl font-black text-white flex-shrink-0">
            {displayUsername[0]?.toUpperCase() || "U"}
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-black text-white truncate">
              {displayUsername}
            </h1>
            <p className="text-white/50 text-sm mt-1">{user.email}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-lg">{favMood.emoji}</span>
              <span className="text-white/40 text-xs">
                Favorite mood: {favMood.label}
              </span>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            className="flex-shrink-0 px-4 py-2 rounded-xl border border-white/10 text-white/50 hover:text-red-400 hover:border-red-500/30 transition-all text-sm"
          >
            Sign Out
          </button>
        </motion.div>

        {/* ── STATS ROW ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-4 gap-3"
        >
          {[
            { label: "Streak",       value: `${streak}d`,          icon: "🔥" },
            { label: "Check-ins",    value: String(totalCheckins),  icon: "📅" },
            { label: "Letters",      value: String(letterCount),    icon: "💌" },
            { label: "Achievements", value: `${achievementCount}/8`, icon: "🏆" },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/10 bg-white/5 p-4 text-center"
            >
              <div className="text-xl mb-1">{stat.icon}</div>
              <div className="text-xl font-black text-white">{stat.value}</div>
              <div className="text-white/40 text-xs mt-0.5">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* ── TABS ──────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-purple-500 text-white shadow-lg"
                  : "text-white/50 hover:text-white"
              }`}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </motion.div>

        {/* ── TAB CONTENT ───────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {/* ── PROFILE ── */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5">
                  <h2 className="text-lg font-bold text-white">Edit Profile</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-white/60 mb-2">
                        Username
                      </label>
                      <input
                        className={inputClass}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Your username"
                        maxLength={30}
                      />
                    </div>

                    <div>
                      <label className="block text-sm text-white/60 mb-2">Bio</label>
                      <textarea
                        className={`${inputClass} resize-none`}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell MoodVerse about yourself..."
                        rows={3}
                        maxLength={150}
                      />
                      <p className="text-white/30 text-xs text-right mt-1">
                        {bio.length}/150
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm text-white/60 mb-3">
                        Favorite Mood
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {MOOD_OPTIONS.map((mood) => (
                          <button
                            key={mood.id}
                            onClick={() => setFavoriteMood(mood.id)}
                            className={`rounded-xl border p-3 flex flex-col items-center gap-1 transition-all ${
                              favoriteMood === mood.id
                                ? "border-purple-500 bg-purple-500/20"
                                : "border-white/10 bg-white/5 hover:border-white/20"
                            }`}
                          >
                            <span className="text-xl">{mood.emoji}</span>
                            <span className="text-xs text-white/50">{mood.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {saveError   && <p className="text-red-400 text-sm">{saveError}</p>}
                  {saveSuccess && <p className="text-green-400 text-sm">✓ Profile saved successfully</p>}

                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className={`w-full py-3 rounded-xl font-medium text-sm transition-all ${
                      saving
                        ? "bg-white/5 text-white/30 cursor-not-allowed"
                        : "bg-purple-500 hover:bg-purple-400 text-white"
                    }`}
                  >
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                </div>

                {/* Achievements preview */}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-white">Achievements</h2>
                    <Link
                      href="/achievements"
                      className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                    >
                      View all →
                    </Link>
                  </div>
                  <p className="text-white/50 text-sm">
                    {achievementCount} of {ACHIEVEMENTS.length} unlocked
                  </p>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(achievementCount / ACHIEVEMENTS.length) * 100}%`,
                      }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── SETTINGS ── */}
            {activeTab === "settings" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-6">
                  <h2 className="text-lg font-bold text-white">App Preferences</h2>

                  {[
                    {
                      label:       "Music",
                      description: "Play mood-based music automatically",
                      emoji:       "🎵",
                      value:       musicEnabled,
                      onChange:    setMusicEnabled,
                    },
                    {
                      label:       "Show Achievements",
                      description: "Display achievement toasts when unlocked",
                      emoji:       "🏆",
                      value:       showAchievements,
                      onChange:    setShowAchievements,
                    },
                  ].map((setting, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{setting.emoji}</span>
                        <div>
                          <p className="text-white font-medium text-sm">
                            {setting.label}
                          </p>
                          <p className="text-white/40 text-xs">
                            {setting.description}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setting.onChange(!setting.value)}
                        className={`relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${
                          setting.value ? "bg-purple-500" : "bg-white/10"
                        }`}
                      >
                        <motion.div
                          animate={{ x: setting.value ? 24 : 2 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
                        />
                      </button>
                    </div>
                  ))}
                </div>

                {saveError   && <p className="text-red-400 text-sm px-1">{saveError}</p>}
                {saveSuccess && <p className="text-green-400 text-sm px-1">✓ Settings saved</p>}

                <button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className={`w-full py-3 rounded-xl font-medium text-sm transition-all ${
                    saving
                      ? "bg-white/5 text-white/30 cursor-not-allowed"
                      : "bg-purple-500 hover:bg-purple-400 text-white"
                  }`}
                >
                  {saving ? "Saving..." : "Save Settings"}
                </button>

                {/* Quick links */}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
                  <h2 className="text-lg font-bold text-white mb-4">Quick Links</h2>
                  {[
                    { label: "View Achievements", href: "/achievements", emoji: "🏆" },
                    { label: "Easter Eggs",        href: "/easter-eggs",  emoji: "🥚" },
                    { label: "Community Wall",     href: "/community",    emoji: "🌍" },
                    { label: "Dashboard",          href: "/dashboard",    emoji: "📊" },
                  ].map((link, idx) => (
                    <Link
                      key={idx}
                      href={link.href}
                      className="flex items-center gap-3 p-3 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all"
                    >
                      <span>{link.emoji}</span>
                      <span className="text-white/70 text-sm">{link.label}</span>
                      <span className="ml-auto text-white/30">→</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* ── ACCOUNT ── */}
            {activeTab === "account" && (
              <div className="space-y-4">
                {/* Account info */}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-white">Account Info</h2>
                  <div className="space-y-3">
                    {[
                      { label: "Email",        value: user.email ?? "—"   },
                      { label: "Username",     value: displayUsername      },
                      { label: "Account type", value: "Free"               },
                    ].map((row, idx) => (
                      <div
                        key={idx}
                        className={`flex justify-between items-center py-2 ${
                          idx < 2 ? "border-b border-white/5" : ""
                        }`}
                      >
                        <span className="text-white/50 text-sm">{row.label}</span>
                        <span className="text-white text-sm">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Change password */}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-white">Change Password</h2>
                  <div className="space-y-3">
                    <input
                      type="password"
                      className={inputClass}
                      placeholder="New password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <input
                      type="password"
                      className={inputClass}
                      placeholder="Confirm new password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                    />
                  </div>

                  {passwordError   && <p className="text-red-400 text-sm">{passwordError}</p>}
                  {passwordSuccess && <p className="text-green-400 text-sm">✓ Password updated successfully</p>}

                  <button
                    onClick={handleChangePassword}
                    disabled={passwordSaving}
                    className={`w-full py-3 rounded-xl font-medium text-sm transition-all ${
                      passwordSaving
                        ? "bg-white/5 text-white/30 cursor-not-allowed"
                        : "bg-purple-500 hover:bg-purple-400 text-white"
                    }`}
                  >
                    {passwordSaving ? "Updating..." : "Update Password"}
                  </button>
                  <p className="text-white/20 text-xs">
                    Note: Password change is not available for Google sign-in accounts.
                  </p>
                </div>

                {/* Danger zone */}
                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-red-400">Danger Zone</h2>

                  {!showDeleteConfirm ? (
                    <div className="space-y-3">
                      <p className="text-white/50 text-sm">
                        Once you delete your account, there is no going back.
                        All your data will be permanently removed.
                      </p>
                      <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="w-full py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium"
                      >
                        Delete Account
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-white/70 text-sm">
                        Type{" "}
                        <span className="text-red-400 font-mono font-bold">DELETE</span>{" "}
                        to confirm account deletion.
                      </p>
                      <input
                        className={`${inputClass} border-red-500/30`}
                        placeholder="Type DELETE to confirm"
                        value={deleteText}
                        onChange={(e) => setDeleteText(e.target.value)}
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setShowDeleteConfirm(false);
                            setDeleteText("");
                          }}
                          className="flex-1 py-3 rounded-xl border border-white/10 text-white/50 hover:text-white transition-all text-sm"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleDeleteAccount}
                          disabled={deleteText !== "DELETE"}
                          className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-400 text-white text-sm font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          Confirm Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
