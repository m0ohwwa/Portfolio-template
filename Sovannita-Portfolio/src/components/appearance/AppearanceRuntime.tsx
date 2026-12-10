"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  applyAppearanceSettings,
  DEFAULT_APPEARANCE_SETTINGS,
  getAppearanceSettingsSnapshot,
  hexToRgba,
  parseAppearanceSettings,
  setActiveAppearanceSettings,
  subscribeToAppearanceSettings,
  type AppearanceSettings,
} from "@/lib/appearance-settings";

interface AppearanceRuntimeProps {
  initialSettings?: AppearanceSettings;
}

const OBJECT_POSITION_CLASS = {
  center: "object-center",
  top: "object-top",
  bottom: "object-bottom",
} as const;

export function AppearanceRuntime({
  initialSettings,
}: AppearanceRuntimeProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;
  const [settings, setSettings] = useState<AppearanceSettings>(
    initialSettings ?? DEFAULT_APPEARANCE_SETTINGS,
  );
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (initialSettings) {
      setActiveAppearanceSettings(initialSettings);
    }
  }, [initialSettings]);

  useEffect(() => {
    if (!pathname) return;

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const readCurrentSettings = () =>
      parseAppearanceSettings(
        JSON.parse(getAppearanceSettingsSnapshot()) as unknown,
      ) ?? DEFAULT_APPEARANCE_SETTINGS;

    const syncAndApply = () => {
      const next = readCurrentSettings();
      setSettings(next);
      setVideoFailed(false);
      if (isAdminRoute) {
        document.documentElement.dataset.theme = "light";
        document.documentElement.dataset.customBackground = "false";
        document.documentElement.removeAttribute("data-text-contrast");
        document.documentElement.style.removeProperty("--page-background");
        return;
      }
      applyAppearanceSettings(next, colorScheme.matches);
    };

    const unsubscribe = subscribeToAppearanceSettings(syncAndApply);
    syncAndApply();
    colorScheme.addEventListener("change", syncAndApply);

    return () => {
      colorScheme.removeEventListener("change", syncAndApply);
      unsubscribe();
    };
  }, [pathname, isAdminRoute]);

  if (isAdminRoute) return null;

  const bg = settings.theme.background;
  if (!bg.enabled) return null;

  const isImage = bg.type === "image" && Boolean(bg.imageUrl);
  const isVideo = bg.type === "video" && Boolean(bg.videoUrl);
  if (!isImage && !isVideo) return null;

  const sizeClass = bg.size === "contain" ? "object-contain" : "object-cover";
  const posClass = OBJECT_POSITION_CLASS[bg.position] ?? "object-center";
  const blurStyle =
    bg.blur > 0
      ? {
          filter: `blur(${bg.blur}px)`,
          transform: bg.size === "cover" ? "scale(1.04)" : undefined,
        }
      : undefined;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {isImage && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={bg.imageUrl}
          alt=""
          className={`h-full w-full ${sizeClass} ${posClass}`}
          style={blurStyle}
        />
      )}

      {isVideo && !videoFailed && (
        <video
          key={bg.videoUrl}
          src={bg.videoUrl}
          poster={bg.videoFallbackUrl || undefined}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
          className={`h-full w-full ${sizeClass} ${posClass}`}
          style={blurStyle}
        />
      )}

      {isVideo && videoFailed && bg.videoFallbackUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={bg.videoFallbackUrl}
          alt=""
          className={`h-full w-full ${sizeClass} ${posClass}`}
          style={blurStyle}
        />
      )}

      <div
        className="absolute inset-0"
        style={{
          backgroundColor: hexToRgba(bg.overlayColor, bg.overlayOpacity),
        }}
      />
    </div>
  );
}
