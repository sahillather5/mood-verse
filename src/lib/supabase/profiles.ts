import { createSupabaseClient } from "./client";

export interface UserProfile {
  id: string;
  username: string | null;
  bio: string | null;
  favorite_mood: string;
  music_enabled: boolean;
  show_achievements: boolean;
  created_at: string;
  updated_at: string;
}

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("[getProfile]", error.message);
    return null;
  }
  return data;
}

export async function upsertProfile(
  userId: string,
  updates: Partial<Omit<UserProfile, "id" | "created_at" | "updated_at">>
): Promise<UserProfile | null> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .upsert({
      id: userId,
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error("[upsertProfile]", error.message);
    return null;
  }
  return data;
}

export async function updateUsername(
  userId: string,
  username: string
): Promise<boolean> {
  const result = await upsertProfile(userId, { username });
  return result !== null;
}
