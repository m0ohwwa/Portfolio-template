-- 011_navbar_frame_style.sql
-- Adds customizable Navbar Frame Style & Shadow settings to profiles

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS navbar_frame_style TEXT NOT NULL DEFAULT 'circle'
    CHECK (navbar_frame_style IN ('none', 'solid', 'gradient', 'circle', 'rounded', 'square', 'polaroid')),
  ADD COLUMN IF NOT EXISTS navbar_shadow_style TEXT NOT NULL DEFAULT 'soft'
    CHECK (navbar_shadow_style IN ('none', 'soft', 'medium', 'large', 'glow')),
  ADD COLUMN IF NOT EXISTS navbar_shadow_color TEXT NOT NULL DEFAULT '#4F46E5';
