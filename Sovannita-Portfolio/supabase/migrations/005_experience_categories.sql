-- Normalize experience tab labels so the admin can manage them as categories.
CREATE TABLE IF NOT EXISTS public.experience_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_experience_categories_updated_at
  BEFORE UPDATE ON public.experience_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_experience_categories_order
  ON public.experience_categories(display_order);

WITH labels AS (
  SELECT btrim(tab_label) AS label, MIN(display_order) AS display_order
  FROM public.experiences
  GROUP BY btrim(tab_label)
),
normalized AS (
  SELECT
    label,
    display_order,
    COALESCE(
      NULLIF(trim(both '-' from regexp_replace(lower(label), '[^a-z0-9]+', '-', 'g')), ''),
      'experience'
    ) AS base_slug
  FROM labels
),
slugs AS (
  SELECT
    label,
    display_order,
    base_slug,
    COUNT(*) OVER (PARTITION BY base_slug) AS slug_count,
    ROW_NUMBER() OVER (PARTITION BY base_slug ORDER BY label) AS slug_rank
  FROM normalized
)
INSERT INTO public.experience_categories (slug, label, display_order)
SELECT
  CASE
    WHEN slug_count > 1 OR base_slug = 'experience'
      THEN base_slug || '-' || slug_rank
    ELSE base_slug
  END,
  label,
  display_order
FROM slugs
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE public.experiences
  ADD COLUMN experience_category_id UUID;

UPDATE public.experiences AS experience
SET experience_category_id = category.id
FROM public.experience_categories AS category
WHERE btrim(experience.tab_label) = category.label;

ALTER TABLE public.experiences
  ALTER COLUMN experience_category_id SET NOT NULL,
  ADD CONSTRAINT experiences_experience_category_id_fkey
    FOREIGN KEY (experience_category_id)
    REFERENCES public.experience_categories(id)
    ON DELETE RESTRICT;

ALTER TABLE public.experiences
  DROP COLUMN tab_label;

ALTER TABLE public.experience_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view experience_categories"
  ON public.experience_categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin has full access to experience_categories"
  ON public.experience_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
