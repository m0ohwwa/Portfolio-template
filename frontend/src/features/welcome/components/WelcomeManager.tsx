"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { AlertBanner } from "@/features/admin/components/AdminUi";
import { isValidHttpUrl } from "@/shared/lib/urls";
import {
  DEFAULT_WELCOME_SETTINGS,
  parseWelcomeSettings,
  type WelcomeBackgroundType,
  type WelcomeButtonStyle,
  type WelcomeSettings,
  type WelcomeTextAlign,
} from "@/features/welcome/settings";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export function WelcomeManager() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSettings, setSavedSettings] = useState<WelcomeSettings>(
    DEFAULT_WELCOME_SETTINGS,
  );
  const [draft, setDraft] = useState<WelcomeSettings>(DEFAULT_WELCOME_SETTINGS);
  const [uploadingKind, setUploadingKind] = useState<"image" | "video" | null>(
    null,
  );
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/admin/welcome", { cache: "no-store" });
        const json = (await res.json()) as { data?: unknown };
        if (!active) return;
        if (res.ok && json.data) {
          const parsed =
            parseWelcomeSettings(json.data) ?? DEFAULT_WELCOME_SETTINGS;
          setSavedSettings(parsed);
          setDraft(parsed);
        }
      } catch {
        // Keep defaults on network error
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const hasUnsavedChanges =
    JSON.stringify(draft) !== JSON.stringify(savedSettings);

  const updateDraft = (updates: Partial<WelcomeSettings>) => {
    setDraft((prev) => ({ ...prev, ...updates }));
    setError(null);
    setSuccess(null);
  };

  const uploadMedia = (file: File, kind: "image" | "video") => {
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
    formData.append("folder", "welcome");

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
          updateDraft({ backgroundType: "image", imageUrl: json.url });
          setSuccess("Background image uploaded. Click Save Changes to apply.");
        } else {
          updateDraft({ backgroundType: "video", videoUrl: json.url });
          setSuccess("Background video uploaded. Click Save Changes to apply.");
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

    if (!draft.heading.trim()) {
      setError("Welcome heading is required.");
      return;
    }
    if (!draft.buttonText.trim()) {
      setError("Enter button text is required.");
      return;
    }
    if (!isValidHttpUrl(draft.imageUrl)) {
      setError("Image URL must be a valid http:// or https:// URL.");
      return;
    }
    if (!isValidHttpUrl(draft.videoUrl)) {
      setError("Video URL must be a valid http:// or https:// URL.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/welcome", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const json = (await res.json()) as { data?: unknown; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to save welcome page settings.");
        return;
      }

      const saved = parseWelcomeSettings(json.data) ?? draft;
      setSavedSettings(saved);
      setDraft(saved);
      setSuccess("Welcome Page settings saved and published.");
      router.refresh();
    } catch {
      setError("Network error saving welcome page settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p className="text-[14px] text-slate-500">
        Loading Welcome Page settings...
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold text-slate-900">
            Welcome Page
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Configure the full-screen Welcome Intro screen shown when visitors
            first open your portfolio.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700">
          <input
            type="checkbox"
            checked={draft.enabled}
            onChange={(e) => updateDraft({ enabled: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-[#4338CA] focus:ring-[#4338CA]"
          />
          <span>Enable Welcome Intro</span>
        </label>
      </div>

      <AlertBanner error={error} success={success} />

      {uploadingKind && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
          <div className="flex items-center justify-between text-[12.5px] font-medium text-indigo-800">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading {uploadingKind}...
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

      {/* Background Media */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <label
            htmlFor="welcome-bg-type"
            className="block text-[13px] font-medium text-slate-700"
          >
            Background Type
          </label>
          <select
            id="welcome-bg-type"
            value={draft.backgroundType}
            onChange={(e) =>
              updateDraft({
                backgroundType: e.target.value as WelcomeBackgroundType,
              })
            }
            className="mt-1 w-full max-w-xs rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px] text-slate-900"
          >
            <option value="none">Default Dark Gradient</option>
            <option value="image">Background Image</option>
            <option value="video">Background Video</option>
          </select>
        </div>

        {draft.backgroundType === "image" && (
          <div className="space-y-4 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-indigo-600" />
              <h2 className="text-[15px] font-semibold text-slate-900">
                Background Image
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100">
                <Upload className="h-4 w-4 text-indigo-600" />
                <span>{draft.imageUrl ? "Replace Image" : "Upload Image"}</span>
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

              {draft.imageUrl && (
                <button
                  type="button"
                  onClick={() => updateDraft({ imageUrl: "" })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[13px] font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Remove</span>
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="welcome-image-url"
                className="block text-[12.5px] font-medium text-slate-700"
              >
                Or Paste External Image URL
              </label>
              <input
                id="welcome-image-url"
                type="url"
                value={draft.imageUrl}
                onChange={(e) => updateDraft({ imageUrl: e.target.value })}
                placeholder="https://example.com/welcome-bg.jpg"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
              />
            </div>
          </div>
        )}

        {draft.backgroundType === "video" && (
          <div className="space-y-4 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-indigo-600" />
              <h2 className="text-[15px] font-semibold text-slate-900">
                Background Video
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100">
                <Upload className="h-4 w-4 text-indigo-600" />
                <span>{draft.videoUrl ? "Replace Video" : "Upload Video"}</span>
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

              {draft.videoUrl && (
                <button
                  type="button"
                  onClick={() => updateDraft({ videoUrl: "" })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[13px] font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Remove</span>
                </button>
              )}
              <span className="text-[12px] text-slate-500">
                MP4, WebM (max 50MB • Autoplay muted by default)
              </span>
            </div>

            <div>
              <label
                htmlFor="welcome-video-url"
                className="block text-[12.5px] font-medium text-slate-700"
              >
                Or Paste External Video URL
              </label>
              <input
                id="welcome-video-url"
                type="url"
                value={draft.videoUrl}
                onChange={(e) => updateDraft({ videoUrl: e.target.value })}
                placeholder="https://example.com/welcome-bg.mp4"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.showSoundToggle}
                  onChange={(e) =>
                    updateDraft({ showSoundToggle: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#4338CA]"
                />
                <span>Show Sound Toggle Button</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.showPlayPause}
                  onChange={(e) =>
                    updateDraft({ showPlayPause: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#4338CA]"
                />
                <span>Show Play / Pause Button</span>
              </label>
            </div>
          </div>
        )}
      </section>

      {/* Editable Content */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-[16px] font-semibold text-slate-900">
          Editable Content & Styling
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="welcome-heading"
              className="block text-[12.5px] font-medium text-slate-700"
            >
              Welcome Heading
            </label>
            <input
              id="welcome-heading"
              type="text"
              value={draft.heading}
              onChange={(e) => updateDraft({ heading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="welcome-description"
              className="block text-[12.5px] font-medium text-slate-700"
            >
              Welcome Description
            </label>
            <textarea
              id="welcome-description"
              rows={2}
              value={draft.description}
              onChange={(e) => updateDraft({ description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>

          <div>
            <label
              htmlFor="welcome-button-text"
              className="block text-[12.5px] font-medium text-slate-700"
            >
              Enter Button Text
            </label>
            <input
              id="welcome-button-text"
              type="text"
              value={draft.buttonText}
              onChange={(e) => updateDraft({ buttonText: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-[14px]"
            />
          </div>

          <div>
            <label
              htmlFor="welcome-text-color"
              className="block text-[12.5px] font-medium text-slate-700"
            >
              Text Color
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="welcome-text-color"
                type="color"
                value={draft.textColor}
                onChange={(e) => updateDraft({ textColor: e.target.value })}
                className="h-10 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
              />
              <input
                type="text"
                value={draft.textColor}
                onChange={(e) => updateDraft({ textColor: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-[13px]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="welcome-button-style"
              className="block text-[12.5px] font-medium text-slate-700"
            >
              Button Style
            </label>
            <select
              id="welcome-button-style"
              value={draft.buttonStyle}
              onChange={(e) =>
                updateDraft({
                  buttonStyle: e.target.value as WelcomeButtonStyle,
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
            >
              <option value="solid">Solid Indigo</option>
              <option value="outline">Outline</option>
              <option value="glass">Glass</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="welcome-text-align"
              className="block text-[12.5px] font-medium text-slate-700"
            >
              Text Alignment
            </label>
            <select
              id="welcome-text-align"
              value={draft.textAlign}
              onChange={(e) =>
                updateDraft({ textAlign: e.target.value as WelcomeTextAlign })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[14px]"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
        </div>
      </section>

      {/* Live Preview */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-slate-900">
            Live Preview
          </h2>
          {hasUnsavedChanges && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11.5px] font-medium text-amber-700">
              Unsaved changes
            </span>
          )}
        </div>

        <div className="relative flex min-h-72 flex-col justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-950 px-8 py-10">
          {draft.backgroundType === "image" && draft.imageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={draft.imageUrl}
              alt="Welcome preview"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          {draft.backgroundType === "video" && draft.videoUrl && (
            <video
              key={draft.videoUrl}
              src={draft.videoUrl}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/45 to-slate-950/75" />

          <div
            className={`relative z-10 flex flex-col gap-3 ${
              draft.textAlign === "left"
                ? "items-start text-left"
                : draft.textAlign === "right"
                  ? "items-end text-right"
                  : "items-center text-center"
            }`}
            style={{ color: draft.textColor }}
          >
            <h3
              data-welcome-text="true"
              className="font-serif text-[28px] font-bold leading-tight"
              style={{ color: draft.textColor }}
            >
              {draft.heading || "Welcome to My Portfolio"}
            </h3>
            {draft.description && (
              <p
                data-welcome-text="true"
                className="max-w-lg text-[14px] opacity-90"
                style={{ color: draft.textColor }}
              >
                {draft.description}
              </p>
            )}
            <span
              className={`mt-2 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-semibold ${
                draft.buttonStyle === "solid"
                  ? "bg-[#4338CA] text-white"
                  : draft.buttonStyle === "outline"
                    ? "border-2 border-current bg-transparent"
                    : "border border-white/30 bg-white/15 text-white backdrop-blur-md"
              }`}
            >
              <span>{draft.buttonText || "Enter Portfolio"}</span>
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_WELCOME_SETTINGS);
              setError(null);
              setSuccess(
                "Reset to default in preview. Click Save Changes to apply.",
              );
            }}
            disabled={saving || uploadingKind !== null}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset to Default</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setDraft(savedSettings);
                setError(null);
                setSuccess("Changes reverted to last saved settings.");
              }}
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
