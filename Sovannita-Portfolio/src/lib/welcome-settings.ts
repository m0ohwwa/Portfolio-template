import { isValidHttpUrl } from "@/lib/appearance-settings";

export type WelcomeBackgroundType = "none" | "image" | "video";
export type WelcomeButtonStyle = "solid" | "outline" | "glass";
export type WelcomeTextAlign = "left" | "center" | "right";

export type WelcomeSettings = {
  enabled: boolean;
  backgroundType: WelcomeBackgroundType;
  imageUrl: string;
  videoUrl: string;
  heading: string;
  description: string;
  buttonText: string;
  textColor: string;
  buttonStyle: WelcomeButtonStyle;
  textAlign: WelcomeTextAlign;
  showSoundToggle: boolean;
  showPlayPause: boolean;
};

export const DEFAULT_WELCOME_SETTINGS: WelcomeSettings = {
  enabled: true,
  backgroundType: "none",
  imageUrl: "",
  videoUrl: "",
  heading: "Welcome to My Portfolio",
  description: "Code is like humor. When you have to explain it, it's bad.",
  buttonText: "Enter Portfolio",
  textColor: "#ffffff",
  buttonStyle: "solid",
  textAlign: "center",
  showSoundToggle: true,
  showPlayPause: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
}

export function parseWelcomeSettings(value: unknown): WelcomeSettings | null {
  if (!isRecord(value)) return null;

  const d = DEFAULT_WELCOME_SETTINGS;
  const backgroundType =
    value.backgroundType === "image" ||
    value.backgroundType === "video" ||
    value.backgroundType === "none"
      ? value.backgroundType
      : d.backgroundType;

  const buttonStyle =
    value.buttonStyle === "solid" ||
    value.buttonStyle === "outline" ||
    value.buttonStyle === "glass"
      ? value.buttonStyle
      : d.buttonStyle;

  const textAlign =
    value.textAlign === "left" ||
    value.textAlign === "center" ||
    value.textAlign === "right"
      ? value.textAlign
      : d.textAlign;

  return {
    enabled: typeof value.enabled === "boolean" ? value.enabled : d.enabled,
    backgroundType,
    imageUrl: isValidHttpUrl(value.imageUrl)
      ? (value.imageUrl as string).trim()
      : d.imageUrl,
    videoUrl: isValidHttpUrl(value.videoUrl)
      ? (value.videoUrl as string).trim()
      : d.videoUrl,
    heading:
      typeof value.heading === "string" && value.heading.trim()
        ? value.heading.trim()
        : d.heading,
    description:
      typeof value.description === "string"
        ? value.description.trim()
        : d.description,
    buttonText:
      typeof value.buttonText === "string" && value.buttonText.trim()
        ? value.buttonText.trim()
        : d.buttonText,
    textColor: isHexColor(value.textColor) ? value.textColor : d.textColor,
    buttonStyle,
    textAlign,
    showSoundToggle:
      typeof value.showSoundToggle === "boolean"
        ? value.showSoundToggle
        : d.showSoundToggle,
    showPlayPause:
      typeof value.showPlayPause === "boolean"
        ? value.showPlayPause
        : d.showPlayPause,
  };
}
