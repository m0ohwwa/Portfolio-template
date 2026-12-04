export const APPEARANCE_STORAGE_KEY = "sovannita-appearance-settings";

export const APPEARANCE_DIRECTIONS = ["to right", "to bottom", "135deg"] as const;

export type AppearanceDirection = (typeof APPEARANCE_DIRECTIONS)[number];
export type AppearanceMode = "light" | "dark" | "system";
export type AppearanceBackgroundType = "color" | "gradient";

export type AppearanceSettings = {
  theme: {
    background: {
      type: AppearanceBackgroundType;
      color: string;
      color1: string;
      color2: string;
      direction: AppearanceDirection;
    };
  };
  mode: AppearanceMode;
};

export const DEFAULT_APPEARANCE_SETTINGS: AppearanceSettings = {
  theme: {
    background: {
      type: "color",
      color: "#ffffff",
      color1: "#dbeafe",
      color2: "#f3e8ff",
      direction: "to right",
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

function isAppearanceDirection(
  value: unknown,
): value is AppearanceDirection {
  return APPEARANCE_DIRECTIONS.some((direction) => direction === value);
}

export function parseAppearanceSettings(
  value: unknown,
): AppearanceSettings | null {
  if (!isRecord(value) || !isRecord(value.theme)) return null;
  if (!isRecord(value.theme.background)) return null;

  const background = value.theme.background;
  if (background.type !== "color" && background.type !== "gradient") {
    return null;
  }
  if (
    !isHexColor(background.color) ||
    !isHexColor(background.color1) ||
    !isHexColor(background.color2) ||
    !isAppearanceDirection(background.direction)
  ) {
    return null;
  }
  if (value.mode !== "light" && value.mode !== "dark" && value.mode !== "system") {
    return null;
  }

  return {
    theme: {
      background: {
        type: background.type,
        color: background.color,
        color1: background.color1,
        color2: background.color2,
        direction: background.direction,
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

    console.error("Stored appearance settings are invalid; using defaults.");
  } catch (error) {
    console.error("Could not read appearance settings from localStorage.", error);
  }

  return DEFAULT_APPEARANCE_SETTINGS;
}

export function saveAppearanceSettings(settings: AppearanceSettings): void {
  // TODO: Replace localStorage with a settings API for cross-device persistence.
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

export function updateAppearanceDraft(settings: AppearanceSettings): void {
  currentAppearanceSettings = settings;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(APPEARANCE_CHANGE_EVENT));
  }
}

export function subscribeToAppearanceSettings(
  callback: () => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key !== APPEARANCE_STORAGE_KEY &&
      event.key !== null
    ) {
      return;
    }

    try {
      if (!event.newValue) {
        currentAppearanceSettings = DEFAULT_APPEARANCE_SETTINGS;
      } else {
        const parsed = parseAppearanceSettings(
          JSON.parse(event.newValue) as unknown,
        );
        if (!parsed) {
          throw new Error("Stored appearance settings have an invalid format.");
        }
        currentAppearanceSettings = parsed;
      }
    } catch (error) {
      console.error("Could not read updated appearance settings.", error);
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
  background: AppearanceSettings["theme"]["background"],
): string {
  return background.type === "color"
    ? background.color
    : `linear-gradient(${background.direction}, ${background.color1}, ${background.color2})`;
}

function getBackgroundThemeColor(
  background: AppearanceSettings["theme"]["background"],
): string {
  if (background.type === "color") return background.color;

  // Use the gradient midpoint to give shared surfaces a consistent theme color.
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
    const value =
      Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  };

  return (
    0.2126 * channel(1) +
    0.7152 * channel(3) +
    0.0722 * channel(5)
  );
}

function getBackgroundTextContrast(
  background: AppearanceSettings["theme"]["background"],
): "light" | "dark" {
  return getBackgroundLuminance(getBackgroundThemeColor(background)) < 0.179
    ? "light"
    : "dark";
}

export function getBackgroundTextColor(
  background: AppearanceSettings["theme"]["background"],
): string {
  return getBackgroundTextContrast(background) === "light"
    ? "#ffffff"
    : "#000000";
}

export function applyAppearanceSettings(
  settings: AppearanceSettings,
  systemPrefersDark: boolean,
): void {
  const isDark =
    settings.mode === "dark" ||
    (settings.mode === "system" && systemPrefersDark);
  const root = document.documentElement;

  root.dataset.theme = isDark ? "dark" : "light";
  root.dataset.textContrast = getBackgroundTextContrast(
    settings.theme.background,
  );
  root.dataset.customBackground =
    settings.theme.background.type === "gradient" ||
    settings.theme.background.color.toLowerCase() !==
      DEFAULT_APPEARANCE_SETTINGS.theme.background.color
      ? "true"
      : "false";
  root.style.setProperty(
    "--theme-color",
    getBackgroundThemeColor(settings.theme.background),
  );
  root.style.setProperty(
    "--page-background",
    getBackgroundCss(settings.theme.background),
  );
}

export const APPEARANCE_INIT_SCRIPT = `
(() => {
  const root = document.documentElement;
  const storageKey = ${JSON.stringify(APPEARANCE_STORAGE_KEY)};
  const defaults = ${JSON.stringify(DEFAULT_APPEARANCE_SETTINGS)};

  const isRecord = (value) =>
    typeof value === "object" && value !== null && !Array.isArray(value);
  const isColor = (value) =>
    typeof value === "string" && /^#[\\da-f]{6}$/i.test(value);
  const getThemeColor = (background) => {
    if (background.type === "color") return background.color;
    return \`#\${[1, 3, 5]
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
      .join("")}\`;
  };
  const getTextContrast = (background) => {
    const color = getThemeColor(background);
    const channel = (offset) => {
      const value = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
      return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
    };
    const luminance =
      0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
    return luminance < 0.179 ? "light" : "dark";
  };
  const isValid = (value) =>
    isRecord(value) &&
    isRecord(value.theme) &&
    isRecord(value.theme.background) &&
    (value.theme.background.type === "color" ||
      value.theme.background.type === "gradient") &&
    isColor(value.theme.background.color) &&
    isColor(value.theme.background.color1) &&
    isColor(value.theme.background.color2) &&
    ["to right", "to bottom", "135deg"].includes(
      value.theme.background.direction,
    ) &&
    ["light", "dark", "system"].includes(value.mode);

  let settings = defaults;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (isValid(parsed)) {
        settings = parsed;
      } else {
        console.error("Stored appearance settings are invalid; using defaults.");
      }
    }
  } catch (error) {
    console.error("Could not read appearance settings from localStorage.", error);
  }

  const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
  const applySettings = () => {
    const isDark =
      settings.mode === "dark" ||
      (settings.mode === "system" && colorScheme.matches);
    const background = settings.theme.background;
    const pageBackground =
      background.type === "color"
        ? background.color
        : \`linear-gradient(\${background.direction}, \${background.color1}, \${background.color2})\`;

    root.dataset.theme = isDark ? "dark" : "light";
    root.dataset.textContrast = getTextContrast(background);
    root.dataset.customBackground =
      background.type === "gradient" ||
      background.color.toLowerCase() !==
        defaults.theme.background.color.toLowerCase()
        ? "true"
        : "false";
    root.style.setProperty("--theme-color", getThemeColor(background));
    root.style.setProperty("--page-background", pageBackground);
  };

  applySettings();
  colorScheme.addEventListener("change", applySettings);
  window.addEventListener("storage", (event) => {
    if (event.key !== storageKey) return;

    try {
      if (!event.newValue) {
        settings = defaults;
      } else {
        const parsed = JSON.parse(event.newValue);
        if (!isValid(parsed)) {
          throw new Error("Stored appearance settings have an invalid format.");
        }
        settings = parsed;
      }
      applySettings();
    } catch (error) {
      console.error("Could not apply updated appearance settings.", error);
    }
  });
})();
`;
