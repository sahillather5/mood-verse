import { createSupabaseClient } from "./client";

export interface DigitalGift {
  id: string;
  token: string;
  sender_id: string | null;
  sender_name: string;
  recipient_name: string;
  award_type: string;
  personal_message: string;
  ai_citation: string | null;
  created_at: string;
}

export async function saveDigitalGift(
  giftData: Omit<DigitalGift, "id" | "token" | "created_at">
): Promise<DigitalGift> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("digital_gifts")
    .insert([
      {
        sender_id:       giftData.sender_id,
        sender_name:     giftData.sender_name,
        recipient_name:  giftData.recipient_name,
        award_type:      giftData.award_type,
        personal_message: giftData.personal_message,
        ai_citation:     giftData.ai_citation,
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save gift: ${error.message}`);
  }

  return data;
}

export async function getGiftByToken(
  token: string
): Promise<DigitalGift | null> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("digital_gifts")
    .select("*")
    .eq("token", token)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch gift: ${error.message}`);
  }

  return data;
}
