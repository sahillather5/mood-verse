CREATE TABLE IF NOT EXISTS community_posts (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id   uuid        REFERENCES auth.users(id) ON DELETE SET NULL,
  content     text        NOT NULL CHECK (char_length(content) <= 150),
  mood_tag    text        NOT NULL DEFAULT 'general',
  is_anonymous boolean    DEFAULT true,
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS community_reactions (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     uuid        REFERENCES community_posts(id) ON DELETE CASCADE NOT NULL,
  reactor_id  uuid        REFERENCES auth.users(id) ON DELETE SET NULL,
  emoji       text        NOT NULL DEFAULT '💙',
  created_at  timestamptz DEFAULT now(),
  UNIQUE(post_id, reactor_id)
);

ALTER TABLE community_posts     ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read posts"
  ON community_posts FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert posts"
  ON community_posts FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Anyone can read reactions"
  ON community_reactions FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can react"
  ON community_reactions FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can remove own reaction"
  ON community_reactions FOR DELETE
  USING (auth.uid() = reactor_id);
