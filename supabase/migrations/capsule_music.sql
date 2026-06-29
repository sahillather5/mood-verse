ALTER TABLE emotion_capsules
ADD COLUMN IF NOT EXISTS music_track_id   text,
ADD COLUMN IF NOT EXISTS music_track_name text,
ADD COLUMN IF NOT EXISTS music_artist     text,
ADD COLUMN IF NOT EXISTS music_audio      text;
