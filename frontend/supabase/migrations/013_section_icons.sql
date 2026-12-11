-- 013_section_icons.sql
-- Stores a custom icon image URL for each section icon. Empty = use the default icon.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS public.section_icons (
  section_key TEXT PRIMARY KEY,
  icon_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS trg_section_icons_updated_at ON public.section_icons;
CREATE TRIGGER trg_section_icons_updated_at
  BEFORE UPDATE ON public.section_icons
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.section_icons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view section_icons" ON public.section_icons;
CREATE POLICY "Public can view section_icons"
  ON public.section_icons FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin has full access to section_icons" ON public.section_icons;
CREATE POLICY "Admin has full access to section_icons"
  ON public.section_icons FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT ON public.section_icons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.section_icons TO authenticated, service_role;

NOTIFY pgrst, 'reload schema';