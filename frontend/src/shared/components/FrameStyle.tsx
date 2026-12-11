import React from "react";
import { hexToRgba } from "@/shared/lib/color";
import type { HeroFrameStyle, HeroShadowStyle } from "@/shared/lib/hero-media";

export interface FrameStyleProps {
  shape?: HeroFrameStyle;
  shadow?: HeroShadowStyle;
  shadowColor?: string;
  borderColor1?: string;
  borderColor2?: string;
  className?: string;
  innerClassName?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

const SHADOW_PRESETS: Record<HeroShadowStyle, string | undefined> = {
  none: undefined,
  soft: "0 10px 30px var(--frame-shadow-color)",
  medium: "0 16px 40px var(--frame-shadow-color)",
  large: "0 24px 60px var(--frame-shadow-color)",
  glow: "0 0 36px var(--frame-shadow-color)",
};

const SHADOW_ALPHA: Record<HeroShadowStyle, number> = {
  none: 0,
  soft: 12,
  medium: 22,
  large: 32,
  glow: 45,
};

export function FrameStyle({
  shape = "rounded",
  shadow = "soft",
  shadowColor = "#4F46E5",
  borderColor1 = "#22D3EE",
  borderColor2 = "#A855F7",
  className = "",
  innerClassName = "",
  ariaLabel,
  children,
}: FrameStyleProps) {
  let outerRadius = "rounded-[28px]";
  let innerRadius = "rounded-[28px]";
  let paddingClass = "";
  const outerStyle: React.CSSProperties & Record<string, string> = {};

  switch (shape) {
    case "solid":
      outerRadius = "rounded-[28px]";
      innerRadius = "rounded-[24px]";
      paddingClass = "p-[4px]";
      outerStyle.backgroundColor = borderColor1;
      break;
    case "gradient":
      outerRadius = "rounded-[28px]";
      innerRadius = "rounded-[24px]";
      paddingClass = "p-[4px]";
      outerStyle.background = `linear-gradient(135deg, ${borderColor1} 0%, ${borderColor2} 100%)`;
      break;
    case "circle":
      outerRadius = "rounded-full";
      innerRadius = "rounded-full";
      break;
    case "square":
      outerRadius = "rounded-none";
      innerRadius = "rounded-none";
      break;
    case "polaroid":
      outerRadius = "rounded-[14px]";
      innerRadius = "rounded-[8px]";
      paddingClass = "bg-white p-3 pb-10";
      break;
    case "none":
    case "rounded":
    default:
      break;
  }

  const shadowCss = SHADOW_PRESETS[shadow];
  if (shadowCss) {
    outerStyle["--frame-shadow-color"] = hexToRgba(
      shadowColor,
      SHADOW_ALPHA[shadow],
    );
    outerStyle.boxShadow = shadowCss;
  }

  return (
    <div
      className={`overflow-hidden ${outerRadius} ${paddingClass} ${className}`}
      style={outerStyle}
      aria-label={ariaLabel}
    >
      <div
        className={`flex h-full w-full items-center justify-center overflow-hidden ${innerRadius} ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
