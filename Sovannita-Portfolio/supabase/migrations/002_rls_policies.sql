-- 002_rls_policies.sql
-- Strict Row Level Security (RLS) policies for Sovannita Touch Portfolio

-- Helper function: checks if the current authenticated user is an authorized admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- admin_users: only the admin themselves can view their record
CREATE POLICY "Admin can view admin_users"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- profiles: public reads published only; admin has full CRUD
CREATE POLICY "Public can view published profiles"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- education
CREATE POLICY "Public can view published education"
  ON public.education FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to education"
  ON public.education FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- certificates
CREATE POLICY "Public can view published certificates"
  ON public.certificates FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to certificates"
  ON public.certificates FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_categories
CREATE POLICY "Public can view published project_categories"
  ON public.project_categories FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to project_categories"
  ON public.project_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- projects
CREATE POLICY "Public can view published projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to projects"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- technologies
CREATE POLICY "Public can view technologies"
  ON public.technologies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin has full access to technologies"
  ON public.technologies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_technologies: public can read links only for published projects
CREATE POLICY "Public can view project_technologies for published projects"
  ON public.project_technologies FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.status = 'published'
    )
  );

CREATE POLICY "Admin has full access to project_technologies"
  ON public.project_technologies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- experiences
CREATE POLICY "Public can view published experiences"
  ON public.experiences FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to experiences"
  ON public.experiences FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- skill_categories
CREATE POLICY "Public can view skill_categories"
  ON public.skill_categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin has full access to skill_categories"
  ON public.skill_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- skills
CREATE POLICY "Public can view published skills"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to skills"
  ON public.skills FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- languages
CREATE POLICY "Public can view published languages"
  ON public.languages FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to languages"
  ON public.languages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- social_links
CREATE POLICY "Public can view published social_links"
  ON public.social_links FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

CREATE POLICY "Admin has full access to social_links"
  ON public.social_links FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- contact_messages: public can INSERT only; public CANNOT read, update, or delete
CREATE POLICY "Public can insert contact_messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(sender_name)) >= 1
    AND char_length(trim(sender_email)) >= 3
    AND char_length(trim(message)) >= 1
  );

CREATE POLICY "Admin can read, update, and delete contact_messages"
  ON public.contact_messages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Supabase Storage bucket for portfolio assets (avatars, resumes, project images)
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-assets', 'portfolio-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view portfolio-assets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-assets');

CREATE POLICY "Admin can upload portfolio-assets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_admin());

CREATE POLICY "Admin can update portfolio-assets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-assets' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_admin());

CREATE POLICY "Admin can delete portfolio-assets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-assets' AND public.is_admin());
