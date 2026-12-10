export const APPEARANCE_STORAGE_KEY = "sovannita-appearance-settings";

export const APPEARANCE_DIRECTIONS = ["to right", "to bottom", "135deg"] as const;
export const APPEARANCE_BACKGROUND_SIZES = ["cover", "contain"] as const;
export const APPEARANCE_BACKGROUND_POSITIONS = ["center", "top", "bottom"] as const;

export type AppearanceDirection = (typeof APPEARANCE_DIRECTIONS)[number];
export type AppearanceBackgroundSize = (typeof APPEARANCE_BACKGROUND_SIZES)[number];
export type AppearanceBackgroundPosition = (typeof APPEARANCE_BACKGROUND_POSITIONS)[number];
export type AppearanceMode = "light" | "dark" | "system";
export type AppearanceBackgroundType = "color" | "gradient" | "image" | "video";

export type AppearanceBackgroundSettings = {
  type: AppearanceBackgroundType;
  enabled: boolean;
  color: string;
  color1: string;
  color2: string;
  direction: AppearanceDirection;
  imageUrl: string;
  videoUrl: string;
  videoFallbackUrl: string;
  size: AppearanceBackgroundSize;
  position: AppearanceBackgroundPosition;
  overlayColor: string;
  overlayOpacity: number;
  blur: number;
};

export type AppearanceSettings = {
  theme: {
    background: AppearanceBackgroundSettings;
  };
  mode: AppearanceMode;
};

export const DEFAULT_APPEARANCE_SETTINGS: AppearanceSettings = {
  theme: {
    background: {
      type: "color",
      enabled: true,
      color: "#ffffff",
      color1: "#dbeafe",
      color2: "#f3e8ff",
      direction: "to right",
      imageUrl: "",
      videoUrl: "",
      videoFallbackUrl: "",
      size: "cover",
      position: "center",
      overlayColor: "#0f172a",
      overlayOpacity: 35,
      blur: 0,
    },
  },
  mode: "light",
};

const APPEARANCE_CHANGE_EVENT = "sovannita-appearance-settings-change";
let currentAppearanceSettings: AppearanceSettings | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
}

export function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isAppearanceDirection(value: unknown): value is AppearanceDirection {
  return APPEARANCE_DIRECTIONS.some((direction) => direction === value);
}

function isBackgroundSize(value: unknown): value is AppearanceBackgroundSize {
  return APPEARANCE_BACKGROUND_SIZES.some((size) => size === value);
}

function isBackgroundPosition(
  value: unknown,
): value is AppearanceBackgroundPosition {
  return APPEARANCE_BACKGROUND_POSITIONS.some((pos) => pos === value);
}

export function parseAppearanceSettings(
  value: unknown,
): AppearanceSettings | null {
  if (!isRecord(value) || !isRecord(value.theme)) return null;
  if (!isRecord(value.theme.background)) return null;

  const bg = value.theme.background;
  if (
    bg.type !== "color" &&
    bg.type !== "gradient" &&
    bg.type !== "image" &&
    bg.type !== "video"
  ) {
    return null;
  }

  const defaults = DEFAULT_APPEARANCE_SETTINGS.theme.background;

  const color = isHexColor(bg.color) ? bg.color : defaults.color;
  const color1 = isHexColor(bg.color1) ? bg.color1 : defaults.color1;
  const color2 = isHexColor(bg.color2) ? bg.color2 : defaults.color2;
  const direction = isAppearanceDirection(bg.direction)
    ? bg.direction
    : defaults.direction;

  if (
    !isHexColor(bg.color) ||
    !isHexColor(bg.color1) ||
    !isHexColor(bg.color2) ||
    !isAppearanceDirection(bg.direction)
  ) {
    return null;
  }

  if (
    value.mode !== "light" &&
    value.mode !== "dark" &&
    value.mode !== "system"
  ) {
    return null;
  }

  const imageUrl = isValidHttpUrl(bg.imageUrl)
    ? (bg.imageUrl as string).trim()
    : defaults.imageUrl;
  const videoUrl = isValidHttpUrl(bg.videoUrl)
    ? (bg.videoUrl as string).trim()
    : defaults.videoUrl;
  const videoFallbackUrl = isValidHttpUrl(bg.videoFallbackUrl)
    ? (bg.videoFallbackUrl as string).trim()
    : defaults.videoFallbackUrl;

  const overlayOpacityRaw = Number(bg.overlayOpacity);
  const overlayOpacity =
    Number.isFinite(overlayOpacityRaw) &&
    overlayOpacityRaw >= 0 &&
    overlayOpacityRaw <= 100
      ? Math.round(overlayOpacityRaw)
      : defaults.overlayOpacity;

  const blurRaw = Number(bg.blur);
  const blur =
    Number.isFinite(blurRaw) && blurRaw >= 0 && blurRaw <= 24
      ? Math.round(blurRaw)
      : defaults.blur;

  return {
    theme: {
      background: {
        type: bg.type,
        enabled: typeof bg.enabled === "boolean" ? bg.enabled : defaults.enabled,
        color,
        color1,
        color2,
        direction,
        imageUrl,
        videoUrl,
        videoFallbackUrl,
        size: isBackgroundSize(bg.size) ? bg.size : defaults.size,
        position: isBackgroundPosition(bg.position)
          ? bg.position
          : defaults.position,
        overlayColor: isHexColor(bg.overlayColor)
          ? bg.overlayColor
          : defaults.overlayColor,
        overlayOpacity,
        blur,
      },
    },
    mode: value.mode,
  };
}

export function readAppearanceSettings(): AppearanceSettings {
  try {
    const stored = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!stored) return DEFAULT_APPEARANCE_SETTINGS;

    const parsed = parseAppearanceSettings(JSON.parse(stored) as unknown);
    if (parsed) return parsed;
  } catch (error) {
    console.error("Could not read appearance settings from localStorage.", error);
  }

  return DEFAULT_APPEARANCE_SETTINGS;
}

export function saveAppearanceSettings(settings: AppearanceSettings): void {
  try {
    window.localStorage.setItem(
      APPEARANCE_STORAGE_KEY,
      JSON.stringify(settings),
    );
    currentAppearanceSettings = settings;
    window.dispatchEvent(new Event(APPEARANCE_CHANGE_EVENT));
  } catch (error) {
    console.error("Could not save appearance settings to localStorage.", error);
    throw error;
  }
}

export function setActiveAppearanceSettings(settings: AppearanceSettings): void {
  currentAppearanceSettings = settings;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        APPEARANCE_STORAGE_KEY,
        JSON.stringify(settings),
      );
    } catch {
      // Ignore storage quota errors when syncing server settings.
    }
    window.dispatchEvent(new Event(APPEARANCE_CHANGE_EVENT));
  }
}

export function subscribeToAppearanceSettings(
  callback: () => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== APPEARANCE_STORAGE_KEY && event.key !== null) {
      return;
    }

    try {
      if (!event.newValue) {
        currentAppearanceSettings = DEFAULT_APPEARANCE_SETTINGS;
      } else {
        const parsed = parseAppearanceSettings(
          JSON.parse(event.newValue) as unknown,
        );
        currentAppearanceSettings = parsed ?? DEFAULT_APPEARANCE_SETTINGS;
      }
    } catch {
      currentAppearanceSettings = DEFAULT_APPEARANCE_SETTINGS;
    }
    callback();
  };

  window.addEventListener(APPEARANCE_CHANGE_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(APPEARANCE_CHANGE_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getAppearanceSettingsSnapshot(): string {
  if (typeof window !== "undefined" && !currentAppearanceSettings) {
    currentAppearanceSettings = readAppearanceSettings();
  }
  return JSON.stringify(
    currentAppearanceSettings ?? DEFAULT_APPEARANCE_SETTINGS,
  );
}

export function getServerAppearanceSettingsSnapshot(): string {
  return JSON.stringify(DEFAULT_APPEARANCE_SETTINGS);
}

export function getBackgroundCss(
  background: AppearanceBackgroundSettings,
): string {
  if (!background.enabled) {
    return DEFAULT_APPEARANCE_SETTINGS.theme.background.color;
  }
  if (background.type === "color") return background.color;
  if (background.type === "gradient") {
    return `linear-gradient(${background.direction}, ${background.color1}, ${background.color2})`;
  }
  return "transparent";
}

function getBackgroundThemeColor(
  background: AppearanceBackgroundSettings,
): string {
  if (!background.enabled || background.type === "image" || background.type === "video") {
    return DEFAULT_APPEARANCE_SETTINGS.theme.background.color;
  }
  if (background.type === "color") return background.color;

  return `#${[1, 3, 5]
    .map((offset) => {
      const first = Number.parseInt(
        background.color1.slice(offset, offset + 2),
        16,
      );
      const second = Number.parseInt(
        background.color2.slice(offset, offset + 2),
        16,
      );
      return Math.round((first + second) / 2)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
}

function getBackgroundLuminance(color: string): number {
  const channel = (offset: number) => {
    const value = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  };

  return (
    0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
  );
}

function getBackgroundTextContrast(
  background: AppearanceBackgroundSettings,
): "light" | "dark" {
  return getBackgroundLuminance(getBackgroundThemeColor(background)) < 0.179
    ? "light"
    : "dark";
}

export function getBackgroundTextColor(
  background: AppearanceBackgroundSettings,
): string {
  return getBackgroundTextContrast(background) === "light"
    ? "#ffffff"
    : "#000000";
}

export function hexToRgba(hex: string, opacityPercent: number): string {
  const safeHex = isHexColor(hex) ? hex : "#0f172a";
  const r = Number.parseInt(safeHex.slice(1, 3), 16);
  const g = Number.parseInt(safeHex.slice(3, 5), 16);
  const b = Number.parseInt(safeHex.slice(5, 7), 16);
  const alpha = Math.max(0, Math.min(100, opacityPercent)) / 100;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function applyAppearanceSettings(
  settings: AppearanceSettings,
  systemPrefersDark: boolean,
): void {
  const isDark =
    settings.mode === "dark" ||
    (settings.mode === "system" && systemPrefersDark);
  const root = document.documentElement;
  const bg = settings.theme.background;
  const isMediaBg =
    bg.enabled &&
    ((bg.type === "image" && Boolean(bg.imageUrl)) ||
      (bg.type === "video" && Boolean(bg.videoUrl)));

  root.dataset.theme = isDark ? "dark" : "light";
  root.dataset.textContrast = isMediaBg
    ? isDark
      ? "light"
      : "dark"
    : getBackgroundTextContrast(bg);

  const isCustomColorOrGradient =
    bg.enabled &&
    (bg.type === "gradient" ||
      (bg.type === "color" &&
        bg.color.toLowerCase() !==
          DEFAULT_APPEARANCE_SETTINGS.theme.background.color));

  root.dataset.customBackground = isCustomColorOrGradient ? "true" : "false";
  root.style.setProperty("--theme-color", getBackgroundThemeColor(bg));
  root.style.setProperty("--page-background", getBackgroundCss(bg));
}

export const APPEARANCE_INIT_SCRIPT = `
(() => {
  const root = document.documentElement;
  const storageKey = ${JSON.stringify(APPEARANCE_STORAGE_KEY)};
  const defaults = ${JSON.stringify(DEFAULT_APPEARANCE_SETTINGS)};

  let settings = defaults;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && parsed.theme && parsed.theme.background && ["light", "dark", "system"].includes(parsed.mode)) {
        settings = parsed;
      }
    }
  } catch {}

  const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
  const applySettings = () => {
    const isDark =
      settings.mode === "dark" ||
      (settings.mode === "system" && colorScheme.matches);
    const bg = settings.theme.background;
    root.dataset.theme = isDark ? "dark" : "light";
    if (!bg.enabled || bg.type === "image" || bg.type === "video") {
      root.dataset.customBackground = "false";
      root.style.setProperty("--page-background", bg.enabled && (bg.type === "image" || bg.type === "video") ? "transparent" : defaults.theme.background.color);
      return;
    }
    const pageBackground =
      bg.type === "color"
        ? bg.color
        : \`linear-gradient(\${bg.direction}, \${bg.color1}, \${bg.color2})\`;
    root.dataset.customBackground =
      bg.type === "gradient" ||
      (bg.type === "color" && bg.color.toLowerCase() !== defaults.theme.background.color)
        ? "true"
        : "false";
    root.style.setProperty("--page-background", pageBackground);
  };

  applySettings();
  colorScheme.addEventListener("change", applySettings);
})();
`;
