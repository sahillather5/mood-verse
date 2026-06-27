CREATE TABLE IF NOT EXISTS digital_gifts (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  token            text        UNIQUE NOT NULL DEFAULT substr(md5(random()::text), 1, 10),
  sender_id        uuid        REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_name      text        NOT NULL,
  recipient_name   text        NOT NULL,
  award_type       text        NOT NULL,
  personal_message text        NOT NULL,
  ai_citation      text,
  created_at       timestamptz DEFAULT now()
);

ALTER TABLE digital_gifts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert gifts"
  ON digital_gifts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can read gifts"
  ON digital_gifts FOR SELECT
  USING (true);
