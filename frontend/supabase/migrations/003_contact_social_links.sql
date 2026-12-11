BEGIN;

UPDATE public.profiles
SET location_subtitle = 'St. 150, Tuek L''ak 1, Tuol Kouk, Phnom Penh'
WHERE location_subtitle = 'ICT & Tech Hub of Cambodia';

UPDATE public.social_links
SET
  url = CASE platform
    WHEN 'github' THEN 'https://github.com/m0ohwwa'
    WHEN 'spotify' THEN 'https://open.spotify.com/user/31sj6qilthrxosnupbydd2auvnuq'
    WHEN 'instagram' THEN 'https://www.instagram.com/kkgum_/'
    WHEN 'facebook' THEN 'https://web.facebook.com/mcdonalddeu'
    ELSE url
  END,
  placement = CASE
    WHEN platform IN ('github', 'spotify') THEN 'both'
    ELSE placement
  END
WHERE (platform = 'github' AND url = 'https://github.com/')
   OR (platform = 'spotify' AND url = 'https://open.spotify.com/')
   OR (platform = 'instagram' AND url IN ('https://instagram.com/', 'https://instagram.com'))
   OR (platform = 'facebook' AND url IN ('https://facebook.com/', 'https://facebook.com'));

INSERT INTO public.social_links (platform, label, url, placement, display_order, status)
SELECT 'github', 'GitHub', 'https://github.com/m0ohwwa', 'both', 5, 'published'
WHERE NOT EXISTS (
  SELECT 1 FROM public.social_links WHERE platform = 'github'
);

INSERT INTO public.social_links (platform, label, url, placement, display_order, status)
SELECT 'spotify', 'Spotify', 'https://open.spotify.com/user/31sj6qilthrxosnupbydd2auvnuq', 'both', 6, 'published'
WHERE NOT EXISTS (
  SELECT 1 FROM public.social_links WHERE platform = 'spotify'
);

COMMIT;
