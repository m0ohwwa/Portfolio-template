"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Image as ImageIcon,
  Loader2,
  Palette,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { AlertBanner } from "@/features/admin/components/AdminUi";
import {
  APPEARANCE_BACKGROUND_POSITIONS,
  APPEARANCE_BACKGROUND_SIZES,
  APPEARANCE_DIRECTIONS,
  DEFAULT_APPEARANCE_SETTINGS,
  getBackgroundCss,
  getBackgroundTextColor,
  parseAppearanceSettings,
  readAppearanceSettings,
  saveAppearanceSettings,
  type AppearanceBackgroundPosition,
  type AppearanceBackgroundSettings,
  type AppearanceBackgroundSize,
  type AppearanceBackgroundType,
  type AppearanceDirection,
  type AppearanceMode,
  type AppearanceSettings,
} from "@/features/appearance/settings";
import { hexToRgba } from "@/shared/lib/color";
import { isValidHttpUrl } from "@/shared/lib/urls";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

type UploadKind = "image" | "video" | "fallback";

const POSITION_CLASS: Record<AppearanceBackgroundPosition, string> = {
  center: "object-center",
  top: "object-top",
  bottom: "object-bottom",
};

export function AppearanceManager() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSettings, setSavedSettings] = useState<AppearanceSettings>(
    DEFAULT_APPEARANCE_SETTINGS,
  );
  const [draft, setDraft] = useState<AppearanceSettings>(
    DEFAULT_APPEARANCE_SETTINGS,
  );
  const [uploadingKind, setUploadingKind] = useState<UploadKind | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewVideoError, setPreviewVideoError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const res = await fetch("/api/admin/appearance", { cache: "no-store" });
        const json = (await res.json()) as {
          data?: unknown;
          error?: string;
        };

        if (!active) return;

        if (res.ok && json.data) {
          const parsed =
            parseAppearanceSettings(json.data) ?? DEFAULT_APPEARANCE_SETTINGS;
          setSavedSettings(parsed);
          setDraft(parsed);
          saveAppearanceSettings(parsed);
        } else {
          const local = readAppearanceSettings();
          setSavedSettings(local);
          setDraft(local);
        }
      } catch {
        if (!active) return;
        const local = readAppearanceSettings();
        setSavedSettings(local);
        setDraft(local);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const bg = draft.theme.background;
  const hasUnsavedChanges =
    JSON.stringify(draft) !== JSON.stringify(savedSettings);

  const updateBackground = (
    updates: Partial<AppearanceBackgroundSettings>,
  ) => {
    setDraft((prev) => ({
      ...prev,
      theme: {
        background: {
          ...prev.theme.background,
          ...updates,
        },
      },
    }));
    setError(null);
    setSuccess(null);
  };

  const uploadMedia = (file: File, kind: UploadKind) => {
    const isVideo = kind === "video";
    const allowed = isVideo ? VIDEO_TYPES : IMAGE_TYPES;
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;

    if (!allowed.includes(file.type)) {
      setError(
        isVideo
          ? "Unsupported video format. Allowed: MP4, WebM."
          : "Unsupported image format. Allowed: JPG, PNG, WebP.",
      );
      return;
    }

    if (file.size > maxBytes) {
      setError(
        isVideo
          ? "Video exceeds the 50MB maximum size limit."
          : "Image exceeds the 5MB maximum size limit.",
      );
      return;
    }

    setError(null);
    setSuccess(null);
    setUploadingKind(kind);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "appearance");

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setUploadProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploadingKind(null);
      setUploadProgress(0);

      try {
        const json = JSON.parse(xhr.responseText) as {
          url?: string;
          error?: string;
        };
        if (xhr.status < 200 || xhr.status >= 300 || !json.url) {
          setError(json.error ?? "Upload failed.");
          return;
        }

        if (kind === "image") {
          updateBackground({ type: "image", imageUrl: json.url });
          setSuccess("Image uploaded. Click Save Changes to apply.");
        } else if (kind === "video") {
          setPreviewVideoError(false);
          updateBackground({ type: "video", videoUrl: json.url });
          setSuccess("Video uploaded. Click Save Changes to apply.");
        } else {
          updateBackground({ videoFallbackUrl: json.url });
          setSuccess("Fallback image uploaded. Click Save Changes to apply.");
        }
      } catch {
        setError("Unexpected response from upload server.");
      }
    };

    xhr.onerror = () => {
      setUploadingKind(null);
      setUploadProgress(0);
      setError("Network error during upload.");
    };

    xhr.send(formData);
  };

  const handleSave = async () => {
    setError(null);
    setSuccess(null);

    if (!isValidHttpUrl(bg.imageUrl)) {
      setError("Image URL must be a valid http:// or https:// URL.");
      return;
    }
    if (!isValidHttpUrl(bg.videoUrl)) {
      setError("Video URL must be a valid http:// or https:// URL.");
      return;
    }
    if (!isValidHttpUrl(bg.videoFallbackUrl)) {
      setError("Fallback image URL must be a valid http:// or https:// URL.");
      return;
    }
    if (bg.enabled && bg.type === "image" && !bg.imageUrl.trim()) {
      setError("Please upload an image or paste an image URL first.");
      return;
    }
    if (bg.enabled && bg.type === "video" && !bg.videoUrl.trim()) {
      setError("Please upload a video or paste a video URL first.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/appearance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const json = (await res.json()) as { data?: unknown; error?: string };

      if (!res.ok) {
        setError(json.error ?? "Failed to save appearance settings.");
        return;
      }

      const saved = parseAppearanceSettings(json.data) ?? draft;
      setSavedSettings(saved);
      setDraft(saved);
      saveAppearanceSettings(saved);
      setSuccess("Appearance settings saved and applied.");
      router.refresh();
    } catch {
      setError("Network error saving appearance settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(savedSettings);
    setPreviewVideoError(false);
    setError(null);
    setSuccess("Changes reverted to last saved settings.");
  };

  const handleResetDefault = () => {
    setDraft(DEFAULT_APPEARANCE_SETTINGS);
    setPreviewVideoError(false);
    setError(null);
    setSuccess("Reset to default in preview. Click Save Changes to apply.");
  };

  if (loading) {
    return (
      <p className="text-[14px] text-slate-500">Loading appearance settings...</p>
    );
  }

  const isDarkPreview =
    draft.mode === "dark" ||
    (draft.mode === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const previewSizeClass =
    bg.size === "contain" ? "object-contain" : "object-cover";
  const previewPosClass = POSITION_CLASS[bg.position] ?? "object-center";
  const previewBlurStyle =
    bg.blur > 0
      ? {
          filter: `blur(${bg.blur}px)`,
          transform: bg.size === "cover" ? "scale(1.04)" : undefined,
        }
      : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold text-slate-900">
            Appearance
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Customize your public portfolio wallpaper, video background, overlay,
            and color mode.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700">
          <input
            type="checkbox"
            checked={bg.enabled}
            onChange={(e) => updateBackground({ enabled: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-[#4338CA] focus:ring-[#4338CA]"
          />
          <span>Enable Background</span>
        </label>
      </div>

      <AlertBanner error={error} success={success} />

      {uploadingKind && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
          <div className="flex items-center justify-between text-[12.5px] font-medium text-indigo-800">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading {uploadingKind === "video" ? "video" : "image"}...
            </span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-indigo-100">
            <div
              className="h-full rounded-full bg-[#4338CA] transition-all duration-150"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Background Type & Mode */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="background-type"
              className="block text-[13px] font-medium text-slate-700"
            >
              Background Type
            </label>
            <select
              id="background-type"
              value={bg.type}
              onChange={(e) => {
                setPreviewVideoError(false);
                updateBackground({
                  type: e.target.value as AppearanceBackgroundType,
                });
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px] text-slate-900"
            >
              <option value="image">Image Wallpaper</option>
              <option value="video">Video Background</option>
              <option value="color">Solid Color</option>
              <option value="gradient">Gradient</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="appearance-mode"
              className="block text-[13px] font-medium text-slate-700"
            >
              Color Mode
            </label>
            <select
              id="appearance-mode"
              value={draft.mode}
              onChange={(e) => {
                setDraft((prev) => ({
                  ...prev,
                  mode: e.target.value as AppearanceMode,
                }));
                setError(null);
                setSuccess(null);
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px] text-slate-900"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>

        {/* Image Wallpaper Controls */}
        {bg.type === "image" && (
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-indigo-600" />
              <h2 className="text-[15px] font-semibold text-slate-900">
                Background Wallpaper (Image)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100">
                <Upload className="h-4 w-4 text-indigo-600" />
                <span>{bg.imageUrl ? "Replace Image" : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingKind !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadMedia(file, "image");
                    e.target.value = "";
                  }}
                />
              </label>

              {bg.imageUrl && (
                <button
                  type="button"
                  onClick={() => updateBackground({ imageUrl: "" })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[13px] font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Remove Wallpaper</span>
                </button>
              )}
              <span className="text-[12px] text-slate-500">
                JPG, PNG, WebP (max 5MB)
              </span>
            </div>

            <div>
              <label
                htmlFor="image-url"
                className="block text-[12.5px] font-medium text-slate-700"
              >
                Or Paste External Image URL
              </label>
              <input
                id="image-url"
                type="url"
                value={bg.imageUrl}
                onChange={(e) => updateBackground({ imageUrl: e.target.value })}
                placeholder="https://example.com/wallpaper.jpg"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
              />
            </div>
          </div>
        )}

        {/* Video Wallpaper Controls */}
        {bg.type === "video" && (
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-indigo-600" />
              <h2 className="text-[15px] font-semibold text-slate-900">
                Video Background Wallpaper
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100">
                <Upload className="h-4 w-4 text-indigo-600" />
                <span>{bg.videoUrl ? "Replace Video" : "Upload Video"}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  disabled={uploadingKind !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadMedia(file, "video");
                    e.target.value = "";
                  }}
                />
              </label>

              {bg.videoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewVideoError(false);
                    updateBackground({ videoUrl: "" });
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[13px] font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Remove Video</span>
                </button>
              )}
              <span className="text-[12px] text-slate-500">
                MP4, WebM (max 50MB • Autoplay, Muted, Loop, PlaysInline)
              </span>
            </div>

            <div>
              <label
                htmlFor="video-url"
                className="block text-[12.5px] font-medium text-slate-700"
              >
                Or Paste External Video URL
              </label>
              <input
                id="video-url"
                type="url"
                value={bg.videoUrl}
                onChange={(e) => {
                  setPreviewVideoError(false);
                  updateBackground({ videoUrl: e.target.value });
                }}
                placeholder="https://example.com/background.mp4"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
              />
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12.5px] font-medium text-slate-700">
                  Fallback Image (shown if video fails to load)
                </p>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5 text-indigo-600" />
                    <span>Upload Fallback</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingKind !== null}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadMedia(file, "fallback");
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {bg.videoFallbackUrl && (
                    <button
                      type="button"
                      onClick={() => updateBackground({ videoFallbackUrl: "" })}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] text-rose-600 hover:bg-rose-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>
              <input
                type="url"
                value={bg.videoFallbackUrl}
                onChange={(e) =>
                  updateBackground({ videoFallbackUrl: e.target.value })
                }
                placeholder="https://example.com/fallback.jpg"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13.5px]"
              />
            </div>
          </div>
        )}

        {/* Solid Color / Gradient Controls */}
        {(bg.type === "color" || bg.type === "gradient") && (
          <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
            {bg.type === "color" ? (
              <div>
                <label
                  htmlFor="background-color"
                  className="block text-[13px] font-medium text-slate-700"
                >
                  Background Color
                </label>
                <input
                  id="background-color"
                  type="color"
                  value={bg.color}
                  onChange={(e) => updateBackground({ color: e.target.value })}
                  className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                />
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="gradient-color-1"
                    className="block text-[13px] font-medium text-slate-700"
                  >
                    Color 1
                  </label>
                  <input
                    id="gradient-color-1"
                    type="color"
                    value={bg.color1}
                    onChange={(e) =>
                      updateBackground({ color1: e.target.value })
                    }
                    className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gradient-color-2"
                    className="block text-[13px] font-medium text-slate-700"
                  >
                    Color 2
                  </label>
                  <input
                    id="gradient-color-2"
                    type="color"
                    value={bg.color2}
                    onChange={(e) =>
                      updateBackground({ color2: e.target.value })
                    }
                    className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gradient-direction"
                    className="block text-[13px] font-medium text-slate-700"
                  >
                    Direction
                  </label>
                  <select
                    id="gradient-direction"
                    value={bg.direction}
                    onChange={(e) =>
                      updateBackground({
                        direction: e.target.value as AppearanceDirection,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px] text-slate-900"
                  >
                    {APPEARANCE_DIRECTIONS.map((direction) => (
                      <option key={direction} value={direction}>
                        {direction}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
        )}

        {/* Wallpaper & Overlay Settings (Image / Video) */}
        {(bg.type === "image" || bg.type === "video") && (
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-indigo-600" />
              <h2 className="text-[15px] font-semibold text-slate-900">
                Display & Overlay Settings
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="bg-size"
                  className="block text-[12.5px] font-medium text-slate-700"
                >
                  Background Size
                </label>
                <select
                  id="bg-size"
                  value={bg.size}
                  onChange={(e) =>
                    updateBackground({
                      size: e.target.value as AppearanceBackgroundSize,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px]"
                >
                  {APPEARANCE_BACKGROUND_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s === "cover" ? "Cover" : "Contain"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="bg-position"
                  className="block text-[12.5px] font-medium text-slate-700"
                >
                  Background Position
                </label>
                <select
                  id="bg-position"
                  value={bg.position}
                  onChange={(e) =>
                    updateBackground({
                      position: e.target.value as AppearanceBackgroundPosition,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px]"
                >
                  {APPEARANCE_BACKGROUND_POSITIONS.map((p) => (
                    <option key={p} value={p}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="overlay-color"
                  className="block text-[12.5px] font-medium text-slate-700"
                >
                  Overlay Color
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    id="overlay-color"
                    type="color"
                    value={bg.overlayColor}
                    onChange={(e) =>
                      updateBackground({ overlayColor: e.target.value })
                    }
                    className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                  />
                  <input
                    type="text"
                    value={bg.overlayColor}
                    onChange={(e) =>
                      updateBackground({ overlayColor: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px] font-mono"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="overlay-opacity"
                  className="block text-[12.5px] font-medium text-slate-700"
                >
                  Overlay Opacity ({bg.overlayOpacity}%)
                </label>
                <input
                  id="overlay-opacity"
                  type="range"
                  min={0}
                  max={100}
                  value={bg.overlayOpacity}
                  onChange={(e) =>
                    updateBackground({
                      overlayOpacity: Number(e.target.value),
                    })
                  }
                  className="mt-2.5 w-full accent-[#4338CA]"
                />
              </div>

              <div>
                <label
                  htmlFor="bg-blur"
                  className="block text-[12.5px] font-medium text-slate-700"
                >
                  Background Blur ({bg.blur}px)
                </label>
                <input
                  id="bg-blur"
                  type="range"
                  min={0}
                  max={24}
                  value={bg.blur}
                  onChange={(e) =>
                    updateBackground({ blur: Number(e.target.value) })
                  }
                  className="mt-2.5 w-full accent-[#4338CA]"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Live Preview */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold text-slate-900">
              Live Preview
            </h2>
            <p className="text-[12.5px] text-slate-500">
              Changes preview here in real time and apply to the public site
              only after clicking Save Changes.
            </p>
          </div>
          {hasUnsavedChanges && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11.5px] font-medium text-amber-700">
              Unsaved changes
            </span>
          )}
        </div>

        <div
          className="relative flex min-h-60 items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-6"
          style={{
            background:
              !bg.enabled || bg.type === "color" || bg.type === "gradient"
                ? getBackgroundCss(bg)
                : isDarkPreview
                  ? "#0f172a"
                  : "#f8fafc",
          }}
        >
          {bg.enabled && bg.type === "image" && bg.imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={bg.imageUrl}
              alt="Wallpaper preview"
              className={`absolute inset-0 h-full w-full ${previewSizeClass} ${previewPosClass}`}
              style={previewBlurStyle}
            />
          )}

          {bg.enabled &&
            bg.type === "video" &&
            bg.videoUrl &&
            !previewVideoError && (
              <video
                key={bg.videoUrl}
                src={bg.videoUrl}
                poster={bg.videoFallbackUrl || undefined}
                autoPlay
                muted
                loop
                playsInline
                onError={() => setPreviewVideoError(true)}
                className={`absolute inset-0 h-full w-full ${previewSizeClass} ${previewPosClass}`}
                style={previewBlurStyle}
              />
            )}

          {bg.enabled &&
            bg.type === "video" &&
            previewVideoError &&
            bg.videoFallbackUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={bg.videoFallbackUrl}
                alt="Video fallback preview"
                className={`absolute inset-0 h-full w-full ${previewSizeClass} ${previewPosClass}`}
                style={previewBlurStyle}
              />
            )}

          {bg.enabled && (bg.type === "image" || bg.type === "video") && (
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: hexToRgba(bg.overlayColor, bg.overlayOpacity),
              }}
            />
          )}

          <div
            className="relative z-10 max-w-md rounded-xl border px-6 py-5 text-center shadow-sm backdrop-blur-xs"
            style={{
              backgroundColor:
                bg.enabled && (bg.type === "color" || bg.type === "gradient")
                  ? "transparent"
                  : isDarkPreview
                    ? "rgba(15, 23, 42, 0.78)"
                    : "rgba(255, 255, 255, 0.86)",
              borderColor: isDarkPreview
                ? "rgba(148, 163, 184, 0.3)"
                : "rgba(226, 232, 240, 0.9)",
              color:
                bg.enabled && (bg.type === "color" || bg.type === "gradient")
                  ? getBackgroundTextColor(bg)
                  : isDarkPreview
                    ? "#f8fafc"
                    : "#0f172a",
            }}
          >
            <p className="text-[15px] font-semibold">Portfolio Live Preview</p>
            <p className="mt-1 text-[13px] opacity-80">
              {!bg.enabled
                ? "Custom background is currently disabled."
                : bg.type === "image"
                  ? bg.imageUrl
                    ? `Image wallpaper (${bg.size}, ${bg.position})`
                    : "Upload or paste an image URL to preview"
                  : bg.type === "video"
                    ? bg.videoUrl
                      ? previewVideoError
                        ? "Video failed to load (showing fallback if set)"
                        : `Video background (${bg.size}, ${bg.position})`
                      : "Upload or paste a video URL to preview"
                    : `Theme: ${bg.type} (${draft.mode} mode)`}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleResetDefault}
            disabled={saving || uploadingKind !== null}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset to Default</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCancel}
              disabled={!hasUnsavedChanges || saving || uploadingKind !== null}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <span>Cancel</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploadingKind !== null}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#4338CA] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
