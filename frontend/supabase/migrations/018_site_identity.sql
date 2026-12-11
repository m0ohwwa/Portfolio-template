ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS site_title TEXT NOT NULL DEFAULT 'Portfolio',
  ADD COLUMN IF NOT EXISTS favicon_url TEXT;
