-- 007_welcome_settings.sql
-- Stores full-screen Welcome Intro Page settings as JSONB

CREATE TABLE IF NOT EXISTS public.welcome_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_welcome_settings_updated_at
  BEFORE UPDATE ON public.welcome_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.welcome_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view welcome_settings"
  ON public.welcome_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin has full access to welcome_settings"
  ON public.welcome_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
