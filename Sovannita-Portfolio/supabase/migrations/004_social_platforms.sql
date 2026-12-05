ALTER TABLE public.social_links
  DROP CONSTRAINT IF EXISTS social_links_platform_check;

ALTER TABLE public.social_links
  ADD CONSTRAINT social_links_platform_check CHECK (
    platform IN (
      'github', 'spotify', 'instagram', 'facebook', 'telegram',
      'linkedin', 'youtube', 'x', 'tiktok', 'discord', 'threads',
      'snapchat', 'whatsapp', 'pinterest', 'phone'
    )
  );
