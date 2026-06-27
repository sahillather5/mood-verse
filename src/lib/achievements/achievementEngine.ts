import { createSupabaseClient } from "@/lib/supabase/client";
import { ACHIEVEMENTS } from "@/constants/achievements";
import type { Achievement } from "@/constants/achievements";

export interface AchievementEvent {
  type:
    | "mood_visit"
    | "sigma_message"
    | "capsule_created"
    | "checkin"
    | "openwhen_opened"
    | "letter_sent";
  payload?: Record<string, unknown>;
}

export interface UnlockedAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
}

export async function getUserAchievements(
  userId: string
): Promise<UnlockedAchievement[]> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("user_achievements")
    .select("*")
    .eq("user_id", userId)
    .order("unlocked_at", { ascending: false });
  if (error) return [];
  return data ?? [];
}

async function unlockAchievement(
  userId: string,
  achievementId: string
): Promise<boolean> {
  const supabase = createSupabaseClient();
  const { error } = await supabase
    .from("user_achievements")
    .insert({ user_id: userId, achievement_id: achievementId });
  if (error && error.code !== "23505") {
    console.error("[unlockAchievement]", error.message);
    return false;
  }
  return !error;
}

// ── Tracking helpers ──────────────────────────────────────────────────────

export async function trackMoodVisit(
  userId: string,
  moodId: string
): Promise<void> {
  const supabase = createSupabaseClient();
  await supabase.from("mood_visits").insert({ user_id: userId, mood_id: moodId });
}

export async function trackSigmaMessage(
  userId: string,
  message: string
): Promise<void> {
  const supabase = createSupabaseClient();
  await supabase.from("sigma_messages").insert({ user_id: userId, message });
}

export async function trackOpenWhen(
  userId: string,
  category: string
): Promise<void> {
  const supabase = createSupabaseClient();
  await supabase.from("openwhen_opens").insert({ user_id: userId, category });
}

// ── Count helpers ─────────────────────────────────────────────────────────

async function countUniqueMoodVisits(userId: string): Promise<number> {
  const supabase = createSupabaseClient();
  const { data } = await supabase
    .from("mood_visits")
    .select("mood_id")
    .eq("user_id", userId);
  const unique = new Set((data ?? []).map((r: { mood_id: string }) => r.mood_id));
  return unique.size;
}

async function countSigmaMessages(userId: string): Promise<number> {
  const supabase = createSupabaseClient();
  const { count } = await supabase
    .from("sigma_messages")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  return count ?? 0;
}

async function countCapsules(userId: string): Promise<number> {
  const supabase = createSupabaseClient();
  const { count } = await supabase
    .from("emotion_capsules")
    .select("*", { count: "exact", head: true })
    .eq("creator_id", userId);
  return count ?? 0;
}

async function countCheckinStreak(userId: string): Promise<number> {
  const supabase = createSupabaseClient();
  const { data } = await supabase
    .from("daily_checkins")
    .select("checked_in_at")
    .eq("user_id", userId)
    .order("checked_in_at", { ascending: false })
    .limit(30);

  if (!data || data.length === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  const checkedDates = new Set(
    data.map((c: { checked_in_at: string }) => {
      const d = new Date(c.checked_in_at);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );

  while (true) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (checkedDates.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

async function countLetters(userId: string): Promise<number> {
  const supabase = createSupabaseClient();
  const { count } = await supabase
    .from("future_letters")
    .select("*", { count: "exact", head: true })
    .eq("author_id", userId);
  return count ?? 0;
}

async function countOpenWhen(userId: string): Promise<number> {
  const supabase = createSupabaseClient();
  const { count } = await supabase
    .from("openwhen_opens")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  return count ?? 0;
}

async function hasBirthdayCapsule(userId: string): Promise<boolean> {
  const supabase = createSupabaseClient();
  const { data } = await supabase
    .from("emotion_capsules")
    .select("occasion")
    .eq("creator_id", userId)
    .eq("occasion", "birthday")
    .limit(1);
  return (data?.length ?? 0) > 0;
}

// ── Main unlock orchestrator ──────────────────────────────────────────────

export async function checkAndUnlockAchievements(
  userId: string,
  event: AchievementEvent
): Promise<Achievement[]> {
  const newlyUnlocked: Achievement[] = [];

  const existing = await getUserAchievements(userId);
  const unlockedIds = new Set(existing.map((a) => a.achievement_id));

  async function tryUnlock(achievementId: string): Promise<void> {
    if (unlockedIds.has(achievementId)) return;
    const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (!achievement) return;
    const didUnlock = await unlockAchievement(userId, achievementId);
    if (didUnlock) {
      newlyUnlocked.push(achievement);
      unlockedIds.add(achievementId);
    }
  }

  if (event.type === "mood_visit") {
    const unique = await countUniqueMoodVisits(userId);
    if (unique >= 5) await tryUnlock("emotion_explorer");
  }

  if (event.type === "sigma_message") {
    const count = await countSigmaMessages(userId);
    if (count >= 10) await tryUnlock("sigma_master");
  }

  if (event.type === "capsule_created") {
    const isBirthday = await hasBirthdayCapsule(userId);
    if (isBirthday) await tryUnlock("birthday_hero");
    const total = await countCapsules(userId);
    if (total >= 3) await tryUnlock("capsule_creator");
  }

  if (event.type === "checkin") {
    const streak = await countCheckinStreak(userId);
    if (streak >= 7) await tryUnlock("mood_warrior");
  }

  if (event.type === "letter_sent") {
    const count = await countLetters(userId);
    if (count >= 1) await tryUnlock("letter_sender");
  }

  if (event.type === "openwhen_opened") {
    const count = await countOpenWhen(userId);
    if (count >= 5) await tryUnlock("open_heart");
  }

  // Hidden legend — 30 days since account creation
  const supabase = createSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.created_at) {
    const days =
      (Date.now() - new Date(user.created_at).getTime()) / 86400000;
    if (days >= 30) await tryUnlock("hidden_legend");
  }

  return newlyUnlocked;
}
