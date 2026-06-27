CREATE TABLE IF NOT EXISTS future_letters (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  token           text        UNIQUE NOT NULL DEFAULT substr(md5(random()::text), 1, 10),
  author_id       uuid        REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name     text        NOT NULL,
  recipient_type  text        NOT NULL,
  recipient_name  text        NOT NULL,
  letter_content  text        NOT NULL,
  mood_id         text        NOT NULL,
  unlock_at       timestamptz NOT NULL,
  is_opened       boolean     DEFAULT false,
  created_at      timestamptz DEFAULT now()
);

ALTER TABLE future_letters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert letters"
  ON future_letters FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can read letters by token"
  ON future_letters FOR SELECT
  USING (true);

CREATE POLICY "Authors can update own letters"
  ON future_letters FOR UPDATE
  USING (auth.uid() = author_id);
