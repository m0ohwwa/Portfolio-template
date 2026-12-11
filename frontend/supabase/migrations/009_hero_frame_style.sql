-- 009_hero_frame_style.sql
-- Adds customizable Hero Frame Style, Shadow, and Border Colors to profiles

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS hero_frame_style TEXT NOT NULL DEFAULT 'rounded'
    CHECK (hero_frame_style IN ('none', 'solid', 'gradient', 'circle', 'rounded', 'square', 'polaroid')),
  ADD COLUMN IF NOT EXISTS hero_shadow_style TEXT NOT NULL DEFAULT 'soft'
    CHECK (hero_shadow_style IN ('none', 'soft', 'medium', 'large', 'glow')),
  ADD COLUMN IF NOT EXISTS hero_shadow_color TEXT NOT NULL DEFAULT '#4F46E5',
  ADD COLUMN IF NOT EXISTS hero_border_color_1 TEXT NOT NULL DEFAULT '#22D3EE',
  ADD COLUMN IF NOT EXISTS hero_border_color_2 TEXT NOT NULL DEFAULT '#A855F7';
