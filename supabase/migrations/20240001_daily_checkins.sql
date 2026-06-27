CREATE TABLE IF NOT EXISTS daily_checkins (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid        REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mood_id        text        NOT NULL,
  note           text,
  checked_in_at  timestamptz DEFAULT now() NOT NULL,
  created_at     timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS daily_checkins_user_id_idx
  ON daily_checkins(user_id);

CREATE INDEX IF NOT EXISTS daily_checkins_checked_in_at_idx
  ON daily_checkins(checked_in_at);

ALTER TABLE daily_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own checkins"
  ON daily_checkins FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own checkins"
  ON daily_checkins FOR INSERT
  WITH CHECK (auth.uid() = user_id);
