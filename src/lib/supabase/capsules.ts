import { createSupabaseClient } from "./client";
import type { EmotionCapsule } from "@/types/capsule";

export async function saveCapsule(capsuleData: Omit<EmotionCapsule, "id" | "createdAt">): Promise<EmotionCapsule> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("emotion_capsules")
    .insert([
      {
        token: capsuleData.token,
        creator_id: capsuleData.creatorId,
        creator_name: capsuleData.creatorName,
        recipient_name: capsuleData.recipientName,
        recipient_nickname: capsuleData.recipientNickname,
        mood_id: capsuleData.moodId,
        occasion: capsuleData.occasion,
        message: capsuleData.message,
        inside_joke: capsuleData.insideJoke,
        favorite_color: capsuleData.favoriteColor,
        opening_message: capsuleData.openingMessage,
        appreciation_text: capsuleData.appreciationText,
        quote: capsuleData.quote,
        quote_author: capsuleData.quoteAuthor,
        story_cards: capsuleData.storyCards,
        signature: capsuleData.signature,
        music_track_id: capsuleData.musicTrackId ?? null,
        music_track_name: capsuleData.musicTrackName ?? null,
        music_artist: capsuleData.musicArtist ?? null,
        music_audio: capsuleData.musicAudio ?? null,
        view_count: 0,
        created_at: new Date().toISOString(),
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save capsule: ${error.message}`);
  }

  return convertFromDb(data);
}

export async function getCapsuleByToken(token: string): Promise<EmotionCapsule | null> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("emotion_capsules")
    .select("*")
    .eq("token", token)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      // Not found
      return null;
    }
    throw new Error(`Failed to fetch capsule: ${error.message}`);
  }

  return data ? convertFromDb(data) : null;
}

export async function incrementViewCount(capsuleId: string): Promise<void> {
  const supabase = createSupabaseClient();

  const { error } = await supabase.rpc("increment_capsule_views", {
    capsule_id: capsuleId,
  });

  if (error && error.code !== "42883") {
    // 42883 = function not found, which is okay if the RPC doesn't exist
    // We can also just update directly
    await supabase
      .from("emotion_capsules")
      .update({ view_count: supabase.rpc("view_count") })
      .eq("id", capsuleId);
  }
}

export async function markCapsuleAsOpened(capsuleId: string): Promise<void> {
  const supabase = createSupabaseClient();

  const { error } = await supabase
    .from("emotion_capsules")
    .update({ opened_at: new Date().toISOString() })
    .eq("id", capsuleId);

  if (error) {
    console.error("Failed to mark capsule as opened:", error);
  }
}

function convertFromDb(data: any): EmotionCapsule {
  return {
    id: data.id,
    token: data.token,
    creatorId: data.creator_id,
    creatorName: data.creator_name,
    recipientName: data.recipient_name,
    recipientNickname: data.recipient_nickname,
    moodId: data.mood_id,
    occasion: data.occasion,
    message: data.message,
    insideJoke: data.inside_joke,
    favoriteColor: data.favorite_color,
    openingMessage: data.opening_message,
    appreciationText: data.appreciation_text,
    quote: data.quote,
    quoteAuthor: data.quote_author,
    storyCards: data.story_cards || [],
    signature: data.signature,
    musicTrackId: data.music_track_id ?? undefined,
    musicTrackName: data.music_track_name ?? undefined,
    musicArtist: data.music_artist ?? undefined,
    musicAudio: data.music_audio ?? undefined,
    viewCount: data.view_count || 0,
    openedAt: data.opened_at,
    createdAt: data.created_at,
    expiresAt: data.expires_at,
  };
}
