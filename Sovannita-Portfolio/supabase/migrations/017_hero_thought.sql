ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS hero_thought_type TEXT NOT NULL DEFAULT 'text'
    CHECK (hero_thought_type IN ('none', 'text', 'image')),
  ADD COLUMN IF NOT EXISTS hero_thought_text TEXT NOT NULL DEFAULT 'Thinking...',
  ADD COLUMN IF NOT EXISTS hero_thought_image_url TEXT;
