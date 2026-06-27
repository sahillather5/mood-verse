import { createSupabaseClient } from "./client";
import type { OpenWhenCategory } from "@/constants/openWhenContent";
import { getOpenWhenCard, getRandomMessage, getRandomQuote, getRandomAction } from "@/constants/openWhenContent";

export interface OpenWhenCardData {
  id: string;
  category: OpenWhenCategory;
  label: string;
  message: string;
  quote: string;
  action: string;
}

export async function getCardByCategory(category: OpenWhenCategory): Promise<OpenWhenCardData> {
  try {
    const supabase = createSupabaseClient();

    // Try to fetch from database
    const { data, error } = await supabase
      .from("open_when_cards")
      .select("*")
      .eq("category", category)
      .single();

    if (!error && data) {
      return {
        id: data.id,
        category,
        label: data.label,
        message: data.message,
        quote: data.quote,
        action: data.action,
      };
    }

    // Fall back to hardcoded content
    return getCardByFallback(category);
  } catch (err) {
    console.error("Error fetching card:", err);
    return getCardByFallback(category);
  }
}

export function getCardByFallback(category: OpenWhenCategory): OpenWhenCardData {
  const cardTemplate = getOpenWhenCard(category);

  return {
    id: `fallback-${category}`,
    category,
    label: cardTemplate.label,
    message: getRandomMessage(category),
    quote: getRandomQuote(category),
    action: getRandomAction(category),
  };
}

export async function logCardView(category: OpenWhenCategory): Promise<void> {
  try {
    const supabase = createSupabaseClient();

    await supabase.from("open_when_views").insert({
      category,
      viewed_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Error logging view:", err);
  }
}
