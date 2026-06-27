import { createSupabaseClient } from "./client";

export interface CommunityPost {
  id: string;
  author_id: string | null;
  content: string;
  mood_tag: string;
  is_anonymous: boolean;
  created_at: string;
  reaction_count?: number;
  user_reacted?: boolean;
}

export interface CommunityReaction {
  id: string;
  post_id: string;
  reactor_id: string | null;
  emoji: string;
  created_at: string;
}

export const MOOD_TAGS = [
  { id: "general",     label: "General",     emoji: "✨" },
  { id: "survived",    label: "Survived",    emoji: "💪" },
  { id: "grateful",    label: "Grateful",    emoji: "🙏" },
  { id: "healing",     label: "Healing",     emoji: "💙" },
  { id: "growing",     label: "Growing",     emoji: "🌱" },
  { id: "struggling",  label: "Struggling",  emoji: "🌧️" },
  { id: "celebrating", label: "Celebrating", emoji: "🎉" },
  { id: "reflecting",  label: "Reflecting",  emoji: "🤔" },
];

export const REACTION_EMOJIS = ["💙", "🔥", "💪", "🌟", "🤝", "❤️"];

export async function getCommunityPosts(
  userId?: string,
  moodTag?: string,
  limit = 20,
  offset = 0
): Promise<CommunityPost[]> {
  const supabase = createSupabaseClient();

  let query = supabase
    .from("community_posts")
    .select("*")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (moodTag && moodTag !== "all") {
    query = query.eq("mood_tag", moodTag);
  }

  const { data: posts, error } = await query;
  if (error || !posts) return [];
  if (posts.length === 0) return [];

  const postIds = posts.map((p) => p.id);

  const { data: reactions } = await supabase
    .from("community_reactions")
    .select("post_id, reactor_id, emoji")
    .in("post_id", postIds);

  return posts.map((post) => {
    const postReactions = (reactions ?? []).filter(
      (r) => r.post_id === post.id
    );
    return {
      ...post,
      reaction_count: postReactions.length,
      user_reacted: userId
        ? postReactions.some((r) => r.reactor_id === userId)
        : false,
    };
  });
}

export async function createCommunityPost(
  content: string,
  moodTag: string,
  authorId: string
): Promise<CommunityPost | null> {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("community_posts")
    .insert({
      content:      content.trim().slice(0, 150),
      mood_tag:     moodTag,
      author_id:    authorId,
      is_anonymous: true,
    })
    .select()
    .single();

  if (error) {
    console.error("[createCommunityPost]", error.message);
    return null;
  }

  return { ...data, reaction_count: 0, user_reacted: false };
}

export async function toggleReaction(
  postId: string,
  userId: string,
  emoji: string
): Promise<boolean> {
  const supabase = createSupabaseClient();

  const { data: existing } = await supabase
    .from("community_reactions")
    .select("id")
    .eq("post_id", postId)
    .eq("reactor_id", userId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("community_reactions")
      .delete()
      .eq("post_id", postId)
      .eq("reactor_id", userId);
    return false; // removed
  } else {
    await supabase
      .from("community_reactions")
      .insert({ post_id: postId, reactor_id: userId, emoji });
    return true; // added
  }
}
