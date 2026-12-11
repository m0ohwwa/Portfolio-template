-- 008_hero_media.sql
-- Separates Hero Media from Navbar Profile Photo (avatar_url)

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS hero_media_type TEXT NOT NULL DEFAULT 'image'
    CHECK (hero_media_type IN ('image', 'video')),
  ADD COLUMN IF NOT EXISTS hero_media_url TEXT;

-- Existing storage policies on bucket 'portfolio-assets' in 002_rls_policies.sql
-- already allow public SELECT and admin INSERT/UPDATE/DELETE for all folders
-- (including 'hero/'). No additional storage policy changes are required.
