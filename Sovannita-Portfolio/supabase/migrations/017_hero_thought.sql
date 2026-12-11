ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS hero_thought_type TEXT NOT NULL DEFAULT 'text'
    CHECK (hero_thought_type IN ('none', 'text', 'image')),
  ADD COLUMN IF NOT EXISTS hero_thought_text TEXT NOT NULL DEFAULT 'Thinking...',
  ADD COLUMN IF NOT EXISTS hero_thought_image_url TEXT,
  ADD COLUMN IF NOT EXISTS hero_thought_duration INTEGER NOT NULL DEFAULT 5
    CHECK (hero_thought_duration BETWEEN 1 AND 60);
