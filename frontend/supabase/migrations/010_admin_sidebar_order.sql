-- 010_admin_sidebar_order.sql
-- Stores per-admin sidebar section order

CREATE TABLE IF NOT EXISTS public.admin_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  sidebar_order TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_admin_preferences_updated_at
  BEFORE UPDATE ON public.admin_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.admin_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can manage own preferences"
  ON public.admin_preferences FOR ALL
  TO authenticated
  USING (auth.uid() = user_id AND public.is_admin())
  WITH CHECK (auth.uid() = user_id AND public.is_admin());
