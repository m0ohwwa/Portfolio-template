"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { Image as ImageIcon, Loader2, Save, Trash2, Upload, Video } from "lucide-react";
import { AlertBanner, StorageUploader } from "@/features/admin/components/AdminUi";
import { AvatarCropModal } from "@/features/admin/components/AvatarCropModal";
import { FrameStyleControls } from "@/features/customization/components/FrameStyleControls";
import { FrameStyle } from "@/shared/components/FrameStyle";
import {
  getVideoEmbedUrl,
  isValidHeroMediaUrl,
  type HeroFrameStyle,
  type HeroShadowStyle,
} from "@/shared/lib/hero-media";

interface ProfileFormValues {
  site_title: string;
  favicon_url: string;
  brand_name: string;
  brand_subtitle: string;
  hero_title_top: string;
  hero_title_bottom: string;
  hero_highlight: string;
  availability_text: string;
  is_available: boolean;
  location_text: string;
  location_subtitle: string;
  hero_bio: string;
  about_text: string;
  avatar_url: string;
  hero_media_type: "image" | "video";
  hero_media_url: string;
  hero_thought_type: "none" | "text" | "image";
  hero_thought_text: string;
  hero_thought_image_url: string;
  hero_thought_duration: number;
  hero_frame_style: HeroFrameStyle;
  hero_shadow_style: HeroShadowStyle;
  hero_shadow_color: string;
  hero_border_color_1: string;
  hero_border_color_2: string;
  navbar_frame_style: HeroFrameStyle;
  navbar_shadow_style: HeroShadowStyle;
  navbar_shadow_color: string;
  resume_url: string;
  direct_email: string;
  telegram_handle: string;
  telegram_url: string;
  status: "draft" | "published";
}

const DEFAULT_CONTACT_ADDRESS = "St. 150, Tuek L'ak 1, Tuol Kouk, Phnom Penh";

interface ProfileManagerProps {
  mode?: "profile" | "contact";
}

export function ProfileManager({ mode = "profile" }: ProfileManagerProps) {
  const isContactMode = mode === "contact";
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [avatarUrl, setAvatarUrl] = useState("");
  const [heroMediaType, setHeroMediaType] = useState<"image" | "video">("image");
  const [heroMediaUrl, setHeroMediaUrl] = useState("");
  const [heroThoughtType, setHeroThoughtType] = useState<
    "none" | "text" | "image"
  >("text");
  const [heroThoughtImageUrl, setHeroThoughtImageUrl] = useState("");
  const [heroFrameStyle, setHeroFrameStyle] = useState<HeroFrameStyle>("rounded");
  const [heroShadowStyle, setHeroShadowStyle] = useState<HeroShadowStyle>("soft");
  const [heroShadowColor, setHeroShadowColor] = useState("#4F46E5");
  const [heroBorderColor1, setHeroBorderColor1] = useState("#22D3EE");
  const [heroBorderColor2, setHeroBorderColor2] = useState("#A855F7");
  const [navbarFrameStyle, setNavbarFrameStyle] = useState<HeroFrameStyle>("circle");
  const [navbarShadowStyle, setNavbarShadowStyle] = useState<HeroShadowStyle>("soft");
  const [navbarShadowColor, setNavbarShadowColor] = useState("#4F46E5");
  const [uploadingHeroMedia, setUploadingHeroMedia] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [cropFile, setCropFile] = useState<File | null>(null);

  const { control, register, handleSubmit, reset, setValue } =
    useForm<ProfileFormValues>({
      defaultValues: {
        site_title: "Portfolio",
        favicon_url: "",
        brand_name: "Sovannita Touch",
        brand_subtitle: "FULL-STACK WEB DEV",
        hero_title_top: "Turning Ideas",
        hero_title_bottom: "Into Software",
        hero_highlight: "Web & Mobile Apps",
        availability_text: "Available for Hire",
        is_available: true,
        location_text: "Phnom Penh, Cambodia",
        location_subtitle: DEFAULT_CONTACT_ADDRESS,
        hero_bio: "",
        about_text: "",
        avatar_url: "",
        hero_media_type: "image",
        hero_media_url: "",
        hero_thought_type: "text",
        hero_thought_text: "Thinking...",
        hero_thought_image_url: "",
        hero_thought_duration: 5,
        hero_frame_style: "rounded",
        hero_shadow_style: "soft",
        hero_shadow_color: "#4F46E5",
        hero_border_color_1: "#22D3EE",
        hero_border_color_2: "#A855F7",
        navbar_frame_style: "circle",
        navbar_shadow_style: "soft",
        navbar_shadow_color: "#4F46E5",
        resume_url: "",
        direct_email: "",
        telegram_handle: "",
        telegram_url: "https://t.me/",
        status: "published",
      },
    });
  const faviconUrl = useWatch({ control, name: "favicon_url" });

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/profile", { cache: "no-store" });
        const json = (await res.json()) as {
          data?: Record<string, unknown> | null;
          error?: string;
        };
        if (!res.ok) {
          setError(json.error ?? "Failed to load profile.");
          return;
        }
        if (json.data) {
          const d = json.data;
          reset({
            site_title: String(d.site_title ?? "Portfolio"),
            favicon_url: String(d.favicon_url ?? ""),
            brand_name: String(d.brand_name ?? ""),
            brand_subtitle: String(d.brand_subtitle ?? ""),
            hero_title_top: String(d.hero_title_top ?? ""),
            hero_title_bottom: String(d.hero_title_bottom ?? ""),
            hero_highlight: String(d.hero_highlight ?? ""),
            availability_text: String(d.availability_text ?? ""),
            is_available: Boolean(d.is_available ?? true),
            location_text: String(d.location_text ?? ""),
            location_subtitle: String(d.location_subtitle ?? ""),
            hero_bio: String(d.hero_bio ?? ""),
            about_text: Array.isArray(d.about_paragraphs)
              ? d.about_paragraphs.join("\n\n")
              : "",
            avatar_url: String(d.avatar_url ?? ""),
            hero_media_type: d.hero_media_type === "video" ? "video" : "image",
            hero_media_url: String(d.hero_media_url ?? ""),
            hero_thought_type:
              d.hero_thought_type === "none" ||
              d.hero_thought_type === "image"
                ? d.hero_thought_type
                : "text",
            hero_thought_text: String(d.hero_thought_text ?? "Thinking..."),
            hero_thought_image_url: String(
              d.hero_thought_image_url ?? "",
            ),
            hero_thought_duration: Number(d.hero_thought_duration ?? 5),
            hero_frame_style: (d.hero_frame_style as HeroFrameStyle) ?? "rounded",
            hero_shadow_style: (d.hero_shadow_style as HeroShadowStyle) ?? "soft",
            hero_shadow_color: String(d.hero_shadow_color ?? "#4F46E5"),
            hero_border_color_1: String(d.hero_border_color_1 ?? "#22D3EE"),
            hero_border_color_2: String(d.hero_border_color_2 ?? "#A855F7"),
            navbar_frame_style: (d.navbar_frame_style as HeroFrameStyle) ?? "circle",
            navbar_shadow_style: (d.navbar_shadow_style as HeroShadowStyle) ?? "soft",
            navbar_shadow_color: String(d.navbar_shadow_color ?? "#4F46E5"),
            resume_url: String(d.resume_url ?? ""),
            direct_email: String(d.direct_email ?? ""),
            telegram_handle: String(d.telegram_handle ?? ""),
            telegram_url: String(d.telegram_url ?? ""),
            status: (d.status as "draft" | "published") ?? "published",
          });
          setAvatarUrl(String(d.avatar_url ?? ""));
          setHeroMediaType(d.hero_media_type === "video" ? "video" : "image");
          setHeroMediaUrl(String(d.hero_media_url ?? ""));
          setHeroThoughtType(
            d.hero_thought_type === "none" ||
              d.hero_thought_type === "image"
              ? d.hero_thought_type
              : "text",
          );
          setHeroThoughtImageUrl(String(d.hero_thought_image_url ?? ""));
          setHeroFrameStyle((d.hero_frame_style as HeroFrameStyle) ?? "rounded");
          setHeroShadowStyle((d.hero_shadow_style as HeroShadowStyle) ?? "soft");
          setHeroShadowColor(String(d.hero_shadow_color ?? "#4F46E5"));
          setHeroBorderColor1(String(d.hero_border_color_1 ?? "#22D3EE"));
          setHeroBorderColor2(String(d.hero_border_color_2 ?? "#A855F7"));
          setNavbarFrameStyle((d.navbar_frame_style as HeroFrameStyle) ?? "circle");
          setNavbarShadowStyle((d.navbar_shadow_style as HeroShadowStyle) ?? "soft");
          setNavbarShadowColor(String(d.navbar_shadow_color ?? "#4F46E5"));
          setResumeUrl(String(d.resume_url ?? ""));
        }
      } catch {
        setError("Network error loading profile.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [reset]);

  const onSubmit = async (values: ProfileFormValues) => {
    setError(null);
    setSuccess(null);

    if (!isValidHeroMediaUrl(values.hero_media_url)) {
      setError("Hero media URL must be a valid http:// or https:// URL.");
      return;
    }

    if (!isValidHeroMediaUrl(values.hero_thought_image_url)) {
      setError("Thought image URL must be a valid http:// or https:// URL.");
      return;
    }

    if (
      values.hero_thought_type === "text" &&
      !values.hero_thought_text.trim()
    ) {
      setError("Thought text is required when text mode is selected.");
      return;
    }

    if (
      values.hero_thought_type === "image" &&
      !values.hero_thought_image_url.trim()
    ) {
      setError("Thought image URL is required when image mode is selected.");
      return;
    }

    setSaving(true);
    try {
      const about_paragraphs = values.about_text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site_title: values.site_title.trim(),
          favicon_url: values.favicon_url.trim() || null,
          brand_name: values.brand_name,
          brand_subtitle: values.brand_subtitle,
          hero_title_top: values.hero_title_top,
          hero_title_bottom: values.hero_title_bottom,
          hero_highlight: values.hero_highlight,
          availability_text: values.availability_text,
          is_available: values.is_available,
          location_text: values.location_text,
          location_subtitle: values.location_subtitle,
          hero_bio: values.hero_bio,
          about_paragraphs,
          avatar_url: values.avatar_url || null,
          hero_media_type: values.hero_media_type,
          hero_media_url: values.hero_media_url.trim() || null,
          hero_thought_type: values.hero_thought_type,
          hero_thought_text: values.hero_thought_text.trim(),
          hero_thought_image_url:
            values.hero_thought_image_url.trim() || null,
          hero_thought_duration: values.hero_thought_duration,
          hero_frame_style: values.hero_frame_style,
          hero_shadow_style: values.hero_shadow_style,
          hero_shadow_color: values.hero_shadow_color,
          hero_border_color_1: values.hero_border_color_1,
          hero_border_color_2: values.hero_border_color_2,
          navbar_frame_style: values.navbar_frame_style,
          navbar_shadow_style: values.navbar_shadow_style,
          navbar_shadow_color: values.navbar_shadow_color,
          resume_url: values.resume_url || null,
          direct_email: values.direct_email,
          telegram_handle: values.telegram_handle,
          telegram_url: values.telegram_url,
          status: values.status,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to save profile.");
        return;
      }
      setSuccess(
        isContactMode
          ? "Contact information saved successfully."
          : "Profile saved successfully."
      );
      router.refresh();
    } catch {
      setError("Network error saving profile.");
    } finally {
      setSaving(false);
    }
  };

  const uploadHeroMedia = async (file: File, kind: "image" | "video") => {
    const allowed =
      kind === "video"
        ? ["video/mp4", "video/webm"]
        : ["image/jpeg", "image/png", "image/webp"];
    const maxBytes = kind === "video" ? 50 * 1024 * 1024 : 5 * 1024 * 1024;

    if (!allowed.includes(file.type)) {
      setError(
        kind === "video"
          ? "Unsupported video format. Allowed: MP4, WebM."
          : "Unsupported image format. Allowed: JPG, PNG, WebP.",
      );
      return;
    }

    if (file.size > maxBytes) {
      setError(
        kind === "video"
          ? "Video exceeds the 50MB maximum size limit."
          : "Image exceeds the 5MB maximum size limit.",
      );
      return;
    }

    setError(null);
    setSuccess(null);
    setUploadingHeroMedia(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "hero");

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setError(json.error ?? "Failed to upload hero media.");
        return;
      }

      setHeroMediaType(kind);
      setHeroMediaUrl(json.url);
      setValue("hero_media_type", kind);
      setValue("hero_media_url", json.url);
      setSuccess("Hero media uploaded. Click Save Profile to apply.");
    } catch {
      setError("Network error uploading hero media.");
    } finally {
      setUploadingHeroMedia(false);
    }
  };

  if (loading) {
    return <p className="text-[14px] text-slate-500">Loading profile...</p>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-semibold text-slate-900">
          {isContactMode ? "Contact Information" : "Profile & Hero Settings"}
        </h1>
      </div>
      <AlertBanner error={error} success={success} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <section
          hidden={isContactMode}
          aria-labelledby="website-identity-title"
          className="space-y-4 rounded-xl border border-slate-100 bg-slate-50 p-5"
        >
          <div>
            <h2
              id="website-identity-title"
              className="text-[14px] font-semibold text-slate-800"
            >
              Website Identity
            </h2>
            <p className="mt-1 text-[12px] text-slate-500">
              Customize the browser tab title and favicon shown beside it.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="site-title"
                className="block text-[12.5px] font-medium text-slate-700"
              >
                Browser Tab Title
              </label>
              <input
                id="site-title"
                maxLength={120}
                {...register("site_title", { required: true })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
              />
            </div>

            <div>
              <label
                htmlFor="favicon-url"
                className="block text-[12.5px] font-medium text-slate-700"
              >
                Favicon Image URL
              </label>
              <input
                id="favicon-url"
                type="url"
                placeholder="https://example.com/favicon.png"
                {...register("favicon_url")}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <StorageUploader
              folder="icons"
              accept="image/png"
              label="Upload PNG favicon"
              currentUrl={faviconUrl}
              onUploaded={(url) =>
                setValue("favicon_url", url, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
            {faviconUrl ? (
              <div className="flex items-center gap-2 text-[12px] text-slate-600">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={faviconUrl}
                  alt="Favicon preview"
                  className="h-8 w-8 rounded border border-slate-200 bg-white object-contain p-1"
                />
                <span>Preview</span>
              </div>
            ) : (
              <p className="text-[12px] text-slate-500">
                No custom favicon selected. Use a square PNG, ideally 32 × 32 px
                or larger.
              </p>
            )}
          </div>
        </section>

        <div
          hidden={isContactMode}
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-5 text-center"
        >
          <p className="text-[12.5px] font-medium text-slate-700">
            Navbar Profile Photo (Small Circle • Supabase Storage)
          </p>
          {avatarUrl && (
            <FrameStyle
              shape={navbarFrameStyle}
              shadow={navbarShadowStyle}
              shadowColor={navbarShadowColor}
              className="mx-auto h-20 w-20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatarUrl}
                alt="Profile preview"
                className="h-full w-full object-cover"
              />
            </FrameStyle>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer">
              <Upload className="h-4 w-4 text-indigo-600" />
              <span>Upload Profile Photo</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setCropFile(file);
                  e.target.value = "";
                }}
              />
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#4338CA] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save Profile"}</span>
            </button>
          </div>
          {avatarUrl && (
            <p className="max-w-full truncate text-[12px] text-slate-500">
              Current: <span className="text-indigo-600">{avatarUrl}</span>
            </p>
          )}

          <div className="w-full text-left">
            <FrameStyleControls
              title="Navbar Photo Frame Style"
              shape={navbarFrameStyle}
              shadow={navbarShadowStyle}
              shadowColor={navbarShadowColor}
              onChangeShape={(v) => {
                setNavbarFrameStyle(v);
                setValue("navbar_frame_style", v);
              }}
              onChangeShadow={(v) => {
                setNavbarShadowStyle(v);
                setValue("navbar_shadow_style", v);
              }}
              onChangeShadowColor={(v) => {
                setNavbarShadowColor(v);
                setValue("navbar_shadow_color", v);
              }}
            />
          </div>
        </div>

        {/* Hero Media (Independent from Navbar Photo) */}
        <div
          hidden={isContactMode}
          className="space-y-4 rounded-xl border border-slate-100 bg-slate-50 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[13px] font-semibold text-slate-800">
                Hero Media (Big Frame on Home Page)
              </p>
              <p className="text-[12px] text-slate-500">
                Independent from the Navbar photo. Falls back to the Navbar
                photo if empty.
              </p>
            </div>
            {heroMediaUrl && (
              <button
                type="button"
                onClick={() => {
                  setHeroMediaUrl("");
                  setValue("hero_media_url", "");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-medium text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove Hero Media</span>
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12.5px] font-medium text-slate-700">
                Media Type
              </label>
              <select
                value={heroMediaType}
                onChange={(e) => {
                  const next = e.target.value as "image" | "video";
                  setHeroMediaType(next);
                  setValue("hero_media_type", next);
                }}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
              >
                <option value="image">Image</option>
                <option value="video">Video (MP4, WebM, YouTube, Vimeo)</option>
              </select>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-slate-700">
                {heroMediaType === "video" ? "Video URL" : "Image URL"}
              </label>
              <input
                type="url"
                value={heroMediaUrl}
                onChange={(e) => {
                  setHeroMediaUrl(e.target.value);
                  setValue("hero_media_url", e.target.value);
                }}
                placeholder={
                  heroMediaType === "video"
                    ? "https://... (.mp4, .webm, YouTube, or Vimeo)"
                    : "https://example.com/hero-image.jpg"
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100">
              {uploadingHeroMedia && heroMediaType === "image" ? (
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              ) : (
                <ImageIcon className="h-4 w-4 text-indigo-600" />
              )}
              <span>Upload Image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploadingHeroMedia}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadHeroMedia(file, "image");
                  e.target.value = "";
                }}
              />
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100">
              {uploadingHeroMedia && heroMediaType === "video" ? (
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              ) : (
                <Video className="h-4 w-4 text-indigo-600" />
              )}
              <span>Upload Video</span>
              <input
                type="file"
                accept="video/mp4,video/webm"
                className="hidden"
                disabled={uploadingHeroMedia}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadHeroMedia(file, "video");
                  e.target.value = "";
                }}
              />
            </label>

            <span className="text-[12px] text-slate-500">
              Image: JPG/PNG/WebP (5MB) • Video: MP4/WebM (50MB)
            </span>
          </div>

          <div
            hidden={isContactMode}
            className="space-y-4 rounded-xl border border-slate-100 bg-white p-4"
          >
            <div>
              <p className="text-[13px] font-semibold text-slate-800">
                Thought Bubble
              </p>
              <p className="mt-1 text-[12px] text-slate-500">
                Add a text or image bubble near the hero portrait.
              </p>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-slate-700">
                Bubble Type
              </label>
              <select
                value={heroThoughtType}
                onChange={(e) => {
                  const next = e.target.value as "none" | "text" | "image";
                  setHeroThoughtType(next);
                  setValue("hero_thought_type", next);
                }}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
              >
                <option value="none">None</option>
                <option value="text">Text</option>
                <option value="image">Image</option>
              </select>
            </div>

            {heroThoughtType === "text" && (
              <div>
                <label className="block text-[12.5px] font-medium text-slate-700">
                  Thought Text
                </label>
                <textarea
                  rows={2}
                  maxLength={160}
                  {...register("hero_thought_text", { maxLength: 160 })}
                  placeholder="Thinking..."
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
                />
              </div>
            )}

            {heroThoughtType === "image" && (
              <div>
                <label className="block text-[12.5px] font-medium text-slate-700">
                  Thought Image URL
                </label>
                <input
                  type="url"
                  value={heroThoughtImageUrl}
                  onChange={(e) => {
                    setHeroThoughtImageUrl(e.target.value);
                    setValue("hero_thought_image_url", e.target.value);
                  }}
                  placeholder="https://example.com/thought-image.jpg"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
                />
                <div className="mt-2">
                  <StorageUploader
                    folder="hero"
                    accept="image/jpeg,image/png,image/webp"
                    label="Upload Thought Image"
                    currentUrl={heroThoughtImageUrl}
                    onUploaded={(url) => {
                      setHeroThoughtImageUrl(url);
                      setValue("hero_thought_image_url", url);
                    }}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[12.5px] font-medium text-slate-700">
                Display Duration (seconds)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                step={1}
                {...register("hero_thought_duration", {
                  valueAsNumber: true,
                  min: 1,
                  max: 60,
                  required: true,
                })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
              />
            </div>
          </div>

          <FrameStyleControls
            title="Frame Style"
            shape={heroFrameStyle}
            shadow={heroShadowStyle}
            shadowColor={heroShadowColor}
            borderColor1={heroBorderColor1}
            borderColor2={heroBorderColor2}
            onChangeShape={(v) => {
              setHeroFrameStyle(v);
              setValue("hero_frame_style", v);
            }}
            onChangeShadow={(v) => {
              setHeroShadowStyle(v);
              setValue("hero_shadow_style", v);
            }}
            onChangeShadowColor={(v) => {
              setHeroShadowColor(v);
              setValue("hero_shadow_color", v);
            }}
            onChangeBorderColor1={(v) => {
              setHeroBorderColor1(v);
              setValue("hero_border_color_1", v);
            }}
            onChangeBorderColor2={(v) => {
              setHeroBorderColor2(v);
              setValue("hero_border_color_2", v);
            }}
          />

          {(() => {
            const previewUrl =
              heroMediaUrl && isValidHeroMediaUrl(heroMediaUrl)
                ? heroMediaUrl
                : avatarUrl;
            if (!previewUrl) return null;

            return (
              <div className="pt-2">
                <p className="mb-2 text-[12px] font-medium text-slate-600">
                  Live Frame Preview
                </p>
                <FrameStyle
                  shape={heroFrameStyle}
                  shadow={heroShadowStyle}
                  shadowColor={heroShadowColor}
                  borderColor1={heroBorderColor1}
                  borderColor2={heroBorderColor2}
                  className="mx-auto w-full max-w-[240px] aspect-square"
                >
                  {heroMediaUrl && heroMediaType === "video" ? (
                    (() => {
                      const embedUrl = getVideoEmbedUrl(previewUrl);
                      return embedUrl ? (
                        <iframe
                          src={embedUrl}
                          title="Hero video preview"
                          className="h-full w-full border-0"
                          allow="autoplay; encrypted-media; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          key={previewUrl}
                          src={previewUrl}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="h-full w-full object-cover"
                        />
                      );
                    })()
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={previewUrl}
                      alt="Hero media preview"
                      className="h-full w-full object-cover"
                    />
                  )}
                </FrameStyle>
              </div>
            );
          })()}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div hidden={isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Brand Name
            </label>
            <input
              {...register("brand_name", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Brand Subtitle
            </label>
            <input
              {...register("brand_subtitle", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Hero Title (Top)
            </label>
            <input
              {...register("hero_title_top", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Hero Title (Bottom)
            </label>
            <input
              {...register("hero_title_bottom", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Hero Highlight
            </label>
            <input
              {...register("hero_highlight", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Availability Text
            </label>
            <input
              {...register("availability_text", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div
            hidden={!isContactMode}
            className="border-t border-slate-100 pt-4 sm:col-span-2"
          >
            <h2 className="text-[15px] font-semibold text-slate-900">
              Contact Information
            </h2>
            <p className="mt-1 text-[12px] text-slate-500">
              These details appear in the public Contact section.
            </p>
          </div>
          <div hidden={!isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Contact Location
            </label>
            <input
              {...register("location_text", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={!isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Contact Address Details
            </label>
            <input
              {...register("location_subtitle")}
              placeholder="Street address, city"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={!isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Direct Email
            </label>
            <input
              type="email"
              {...register("direct_email", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={!isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Telegram Handle
            </label>
            <input
              {...register("telegram_handle", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={!isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Telegram URL
            </label>
            <input
              {...register("telegram_url", { required: true })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>
          <div hidden={isContactMode}>
            <label className="block text-[12.5px] font-medium text-slate-700">
              Status
            </label>
            <select
              {...register("status")}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div hidden={isContactMode}>
          <label className="block text-[12.5px] font-medium text-slate-700">
            Hero Bio
          </label>
          <textarea
            rows={3}
            {...register("hero_bio", { required: true })}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
          />
        </div>

        <input type="hidden" {...register("about_text", { required: true })} />

        <div
          hidden={isContactMode}
          className="rounded-xl border border-slate-100 bg-slate-50 p-4"
        >
          <p className="mb-2 text-[12.5px] font-medium text-slate-700">
            Resume PDF (Supabase Storage)
          </p>
          <StorageUploader
            folder="resumes"
            accept="application/pdf"
            label="Upload Resume PDF"
            currentUrl={resumeUrl}
            onUploaded={(url) => {
              setResumeUrl(url);
              setValue("resume_url", url);
            }}
          />
        </div>
        {isContactMode && (
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Contact Information"}</span>
          </button>
        )}
      </form>

      {cropFile && !isContactMode && (
        <AvatarCropModal
          file={cropFile}
          onCancel={() => setCropFile(null)}
          onUploaded={(url) => {
            setAvatarUrl(url);
            setValue("avatar_url", url);
            setCropFile(null);
            setSuccess("Photo cropped & uploaded. Click Save Profile to apply.");
          }}
        />
      )}
    </div>
  );
}
