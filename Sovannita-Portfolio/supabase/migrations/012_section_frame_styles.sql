-- 012_section_frame_styles.sql
-- Stores per-section Frame Style settings for all portfolio sections

CREATE TABLE IF NOT EXISTS public.section_frame_styles (
  section_key TEXT PRIMARY KEY,
  frame_style TEXT NOT NULL DEFAULT 'rounded'
    CHECK (frame_style IN ('none', 'solid', 'gradient', 'circle', 'rounded', 'square', 'polaroid')),
  shadow_style TEXT NOT NULL DEFAULT 'soft'
    CHECK (shadow_style IN ('none', 'soft', 'medium', 'large', 'glow')),
  shadow_color TEXT NOT NULL DEFAULT '#4F46E5',
  border_color_1 TEXT NOT NULL DEFAULT '#22D3EE',
  border_color_2 TEXT NOT NULL DEFAULT '#A855F7',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_section_frame_styles_updated_at
  BEFORE UPDATE ON public.section_frame_styles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.section_frame_styles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view section_frame_styles"
  ON public.section_frame_styles FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin has full access to section_frame_styles"
  ON public.section_frame_styles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
