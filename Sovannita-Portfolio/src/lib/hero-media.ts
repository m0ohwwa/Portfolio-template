import type React from "react";
import { hexToRgba } from "@/lib/appearance-settings";

export type HeroFrameStyle =
  | "none"
  | "solid"
  | "gradient"
  | "circle"
  | "rounded"
  | "square"
  | "polaroid";

export type HeroShadowStyle = "none" | "soft" | "medium" | "large" | "glow";

export function getHeroFrameStyles({
  frameStyle = "rounded",
  shadowStyle = "soft",
  shadowColor = "#4F46E5",
  borderColor1 = "#22D3EE",
  borderColor2 = "#A855F7",
}: {
  frameStyle?: HeroFrameStyle;
  shadowStyle?: HeroShadowStyle;
  shadowColor?: string;
  borderColor1?: string;
  borderColor2?: string;
}): {
  outerClassName: string;
  outerStyle: React.CSSProperties;
  innerClassName: string;
} {
  let outerClassName = "w-full max-w-[430px] aspect-square overflow-hidden";
  let innerClassName =
    "flex h-full w-full items-center justify-center overflow-hidden";
  const outerStyle: React.CSSProperties = {};

  switch (frameStyle) {
    case "solid":
      outerClassName += " rounded-[28px] p-[4px]";
      innerClassName += " rounded-[24px]";
      outerStyle.backgroundColor = borderColor1;
      break;
    case "gradient":
      outerClassName += " rounded-[28px] p-[4px]";
      innerClassName += " rounded-[24px]";
      outerStyle.background = `linear-gradient(135deg, ${borderColor1} 0%, ${borderColor2} 100%)`;
      break;
    case "circle":
      outerClassName += " rounded-full";
      innerClassName += " rounded-full";
      break;
    case "square":
      outerClassName += " rounded-none";
      innerClassName += " rounded-none";
      break;
    case "polaroid":
      outerClassName += " rounded-[14px] bg-white p-3 pb-10";
      innerClassName += " rounded-[8px]";
      break;
    case "none":
    case "rounded":
    default:
      outerClassName += " rounded-[28px]";
      innerClassName += " rounded-[28px]";
      break;
  }

  switch (shadowStyle) {
    case "soft":
      outerStyle.boxShadow = `0 10px 30px ${hexToRgba(shadowColor, 10)}`;
      break;
    case "medium":
      outerStyle.boxShadow = `0 16px 40px ${hexToRgba(shadowColor, 20)}`;
      break;
    case "large":
      outerStyle.boxShadow = `0 24px 60px ${hexToRgba(shadowColor, 30)}`;
      break;
    case "glow":
      outerStyle.boxShadow = `0 0 36px ${hexToRgba(shadowColor, 45)}`;
      break;
    case "none":
    default:
      break;
  }

  return { outerClassName, outerStyle, innerClassName };
}

export function getVideoEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl.trim());
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtube.com" || host === "m.youtube.com") {
      const videoId = url.searchParams.get("v");
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&playsinline=1`;
      }
      const parts = url.pathname.split("/").filter(Boolean);
      if ((parts[0] === "embed" || parts[0] === "shorts") && parts[1]) {
        return `https://www.youtube.com/embed/${parts[1]}?autoplay=1&mute=1&loop=1&playlist=${parts[1]}&playsinline=1`;
      }
    }

    if (host === "youtu.be") {
      const videoId = url.pathname.split("/").filter(Boolean)[0];
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&playsinline=1`;
      }
    }

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const parts = url.pathname.split("/").filter(Boolean);
      const videoId = parts.find((p) => /^\d+$/.test(p));
      if (videoId) {
        return `https://player.vimeo.com/video/${videoId}?autoplay=1&muted=1&loop=1&playsinline=1`;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function isValidHeroMediaUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
