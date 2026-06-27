import { createSupabaseClient } from "./client";

export interface FutureLetter {
  id: string;
  token: string;
  author_id: string | null;
  author_name: string;
  recipient_type: "self" | "friend" | "partner";
  recipient_name: string;
  letter_content: string;
  mood_id: string;
  unlock_at: string;
  is_opened: boolean;
  created_at: string;
}

export async function saveFutureLetter(
  letterData: Omit<FutureLetter, "id" | "token" | "is_opened" | "created_at">
): Promise<FutureLetter> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("future_letters")
    .insert([
      {
        author_id: letterData.author_id,
        author_name: letterData.author_name,
        recipient_type: letterData.recipient_type,
        recipient_name: letterData.recipient_name,
        letter_content: letterData.letter_content,
        mood_id: letterData.mood_id,
        unlock_at: letterData.unlock_at,
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save letter: ${error.message}`);
  }

  return data;
}

export async function getLetterByToken(
  token: string
): Promise<FutureLetter | null> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("future_letters")
    .select("*")
    .eq("token", token)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch letter: ${error.message}`);
  }

  return data;
}

export async function markLetterOpened(id: string): Promise<void> {
  const supabase = createSupabaseClient();
  await supabase
    .from("future_letters")
    .update({ is_opened: true })
    .eq("id", id);
}

export async function getUserLetters(
  authorId: string
): Promise<FutureLetter[]> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("future_letters")
    .select("*")
    .eq("author_id", authorId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data ?? [];
}
