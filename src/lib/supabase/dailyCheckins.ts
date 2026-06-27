import { createSupabaseClient } from "./client";

export interface DailyCheckin {
  id: string;
  user_id: string;
  mood_id: string;
  note: string | null;
  checked_in_at: string;
  created_at: string;
}

export interface CheckinStats {
  currentStreak: number;
  totalCheckins: number;
  todayCheckin: DailyCheckin | null;
  recentCheckins: DailyCheckin[];
}

/** Returns today's date as YYYY-MM-DD in LOCAL timezone (not UTC). */
function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns the start-of-day and end-of-day as ISO strings in local time,
 * formatted with the local UTC offset so Postgres sees the right window.
 */
function getTodayLocalRange(): { start: string; end: string } {
  const now = new Date();
  // Offset in minutes, e.g. IST = -330 (getTimezoneOffset returns negative of offset)
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;

  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  // Produce ISO strings that include the local offset
  const toLocalISO = (d: Date) => {
    const utcMs = d.getTime() - offsetMs;
    const local = new Date(utcMs);
    return local.toISOString().replace("Z", getOffsetString(now));
  };

  return { start: toLocalISO(startOfDay), end: toLocalISO(endOfDay) };
}

/** Formats the local UTC offset as ±HH:MM, e.g. "+05:30" or "-07:00". */
function getOffsetString(d: Date): string {
  const rawOffset = -d.getTimezoneOffset(); // flip sign: getTimezoneOffset is negative for east
  const sign = rawOffset >= 0 ? "+" : "-";
  const abs = Math.abs(rawOffset);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `${sign}${hh}:${mm}`;
}

/** Formats a Date object as YYYY-MM-DD in LOCAL time. */
function dateToLocalString(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Returns an authenticated Supabase client, throws if no session. */
async function getAuthenticatedClient() {
  const supabase = createSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    throw new Error("No active session. User must be logged in.");
  }

  return supabase;
}

// ─────────────────────────────────────────────────────────────────────────────

export async function saveDailyCheckin(
  userId: string,
  moodId: string,
  note?: string
): Promise<DailyCheckin | null> {
  try {
    const supabase = await getAuthenticatedClient();

    // Idempotent — return existing if already checked in today
    const existing = await getTodayCheckin(userId);
    if (existing) return existing;

    // Double-check with a simple query in case date range missed it
    const { data: anyToday } = await supabase
      .from("daily_checkins")
      .select("id, mood_id, checked_in_at, user_id, note, created_at")
      .eq("user_id", userId)
      .order("checked_in_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (anyToday) {
      const checkinDate = new Date(anyToday.checked_in_at);
      const today = new Date();
      if (
        checkinDate.getFullYear() === today.getFullYear() &&
        checkinDate.getMonth()    === today.getMonth()    &&
        checkinDate.getDate()     === today.getDate()
      ) {
        return anyToday;
      }
    }

    const { data, error } = await supabase
      .from("daily_checkins")
      .insert({
        user_id: userId,
        mood_id: moodId,
        note: note ?? null,
      })
      .select()
      .single();

    if (error) {
      console.error("[saveDailyCheckin] message:", error.message);
      console.error("[saveDailyCheckin] code:", error.code);
      console.error("[saveDailyCheckin] details:", error.details);
      console.error("[saveDailyCheckin] hint:", error.hint);
      console.error("[saveDailyCheckin] full:", JSON.stringify(error));
      return null;
    }

    return data;
  } catch (err) {
    console.error("[saveDailyCheckin] Exception:", err);
    return null;
  }
}

export async function getTodayCheckin(
  userId: string
): Promise<DailyCheckin | null> {
  try {
    const supabase = await getAuthenticatedClient();

    // Get start and end of today in UTC by using local midnight converted to UTC
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfDay   = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const { data, error } = await supabase
      .from("daily_checkins")
      .select("*")
      .eq("user_id", userId)
      .gte("checked_in_at", startOfDay.toISOString())
      .lte("checked_in_at", endOfDay.toISOString())
      .order("checked_in_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("[getTodayCheckin] error:", error.message, error.code);
      return null;
    }

    return data;
  } catch (err) {
    console.error("[getTodayCheckin] Exception:", err);
    return null;
  }
}

export async function getCheckinStats(userId: string): Promise<CheckinStats> {
  try {
    // Stats read is best-effort — use unauthenticated client so it works
    // even if called before session is fully hydrated (e.g. on dashboard mount).
    // RLS still protects data because the anon key + user_id filter is used.
    const supabase = createSupabaseClient();

    const { data: checkins, error } = await supabase
      .from("daily_checkins")
      .select("*")
      .eq("user_id", userId)
      .order("checked_in_at", { ascending: false })
      .limit(60);

    if (error || !checkins) {
      return { currentStreak: 0, totalCheckins: 0, todayCheckin: null, recentCheckins: [] };
    }

    // Convert each record's checked_in_at to a local YYYY-MM-DD string
    const checkedDates = new Set(
      checkins.map((c) => dateToLocalString(new Date(c.checked_in_at)))
    );

    // Walk back from today counting consecutive checked days
    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);

    while (true) {
      const dateStr = dateToLocalString(cursor);
      if (checkedDates.has(dateStr)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    const todayStr = getTodayLocalDate();
    const todayCheckin =
      checkins.find(
        (c) => dateToLocalString(new Date(c.checked_in_at)) === todayStr
      ) ?? null;

    return {
      currentStreak: streak,
      totalCheckins: checkins.length,
      todayCheckin,
      recentCheckins: checkins.slice(0, 7),
    };
  } catch (err) {
    console.error("[getCheckinStats] Exception:", err);
    return { currentStreak: 0, totalCheckins: 0, todayCheckin: null, recentCheckins: [] };
  }
}
