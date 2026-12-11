UPDATE public.welcome_settings
SET settings = jsonb_set(
  settings,
  '{description}',
  '"Code is like humor. When you have to explain it, it''s bad."'::jsonb
);
