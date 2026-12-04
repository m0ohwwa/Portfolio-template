"use client";

import { useState, useSyncExternalStore } from "react";
import { Save } from "lucide-react";
import { AlertBanner } from "@/components/admin/AdminUi";
import {
  APPEARANCE_DIRECTIONS,
  DEFAULT_APPEARANCE_SETTINGS,
  applyAppearanceSettings,
  getAppearanceSettingsSnapshot,
  getBackgroundCss,
  getBackgroundTextColor,
  getServerAppearanceSettingsSnapshot,
  parseAppearanceSettings,
  saveAppearanceSettings,
  subscribeToAppearanceSettings,
  updateAppearanceDraft,
  type AppearanceSettings,
} from "@/lib/appearance-settings";

export function AppearanceManager() {
  const settingsSnapshot = useSyncExternalStore(
    subscribeToAppearanceSettings,
    getAppearanceSettingsSnapshot,
    getServerAppearanceSettingsSnapshot,
  );
  const settings =
    parseAppearanceSettings(JSON.parse(settingsSnapshot) as unknown) ??
    DEFAULT_APPEARANCE_SETTINGS;
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const updateBackground = (
    updates: Partial<AppearanceSettings["theme"]["background"]>,
  ) => {
    updateAppearanceDraft({
      ...settings,
      theme: {
        background: {
          ...settings.theme.background,
          ...updates,
        },
      },
    });
    setSuccess(null);
    setError(null);
  };

  const save = (message: string) => {
    setError(null);
    setSuccess(null);
    try {
      saveAppearanceSettings(settings);
      setSuccess(message);
    } catch {
      setError("Could not save appearance settings to this browser.");
    }
  };

  const previewIsDark =
    settings.mode === "dark" ||
    (settings.mode === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold text-slate-900">Appearance</h1>
        <p className="mt-1 text-[13px] text-slate-500">
          Customize the public site background and color mode.
        </p>
      </div>
      <AlertBanner error={error} success={success} />

      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-[16px] font-semibold text-slate-900">Theme</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Choose a solid background color or a two-color gradient.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="background-type"
              className="block text-[13px] font-medium text-slate-700"
            >
              Background
            </label>
            <select
              id="background-type"
              value={settings.theme.background.type}
              onChange={(event) =>
                updateBackground({
                  type: event.target.value as "color" | "gradient",
                })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px] text-slate-900"
            >
              <option value="color">Color</option>
              <option value="gradient">Gradient</option>
            </select>
          </div>

          {settings.theme.background.type === "color" ? (
            <div>
              <label
                htmlFor="background-color"
                className="block text-[13px] font-medium text-slate-700"
              >
                Color
              </label>
              <input
                id="background-color"
                type="color"
                value={settings.theme.background.color}
                onChange={(event) =>
                  updateBackground({ color: event.target.value })
                }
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
                  value={settings.theme.background.color1}
                  onChange={(event) =>
                    updateBackground({ color1: event.target.value })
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
                  value={settings.theme.background.color2}
                  onChange={(event) =>
                    updateBackground({ color2: event.target.value })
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
                  value={settings.theme.background.direction}
                  onChange={(event) =>
                    updateBackground({
                      direction: event.target.value as
                        | (typeof APPEARANCE_DIRECTIONS)[number],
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

        <div>
          <p className="mb-2 text-[13px] font-medium text-slate-700">
            Live preview
          </p>
          <div
            className="flex min-h-36 items-center justify-center rounded-xl border border-slate-200 p-6 text-center transition-colors"
            style={{
              background: getBackgroundCss(settings.theme.background),
              color: getBackgroundTextColor(settings.theme.background),
            }}
          >
            <div>
              <p className="font-semibold">Portfolio background</p>
              <p className="mt-1 text-sm opacity-80">
                Preview of the selected background
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => save("Theme settings saved.")}
          className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#3730A3]"
        >
          <Save className="h-4 w-4" />
          Save Theme
        </button>
      </section>

      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-[16px] font-semibold text-slate-900">
            Dark / Light Mode
          </h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Choose a mode for the public site. System follows the visitor&apos;s
            device preference.
          </p>
        </div>

        <div>
          <label
            htmlFor="appearance-mode"
            className="block text-[13px] font-medium text-slate-700"
          >
            Mode
          </label>
          <select
            id="appearance-mode"
            value={settings.mode}
            onChange={(event) => {
              const nextSettings = {
                ...settings,
                mode: event.target.value as AppearanceSettings["mode"],
              };
              updateAppearanceDraft(nextSettings);
              applyAppearanceSettings(
                nextSettings,
                window.matchMedia("(prefers-color-scheme: dark)").matches,
              );
              setSuccess(null);
              setError(null);
            }}
            className="mt-1 w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px] text-slate-900"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>

        <div
          className="rounded-xl border p-5"
          style={{
            backgroundColor: previewIsDark ? "#0f172a" : "#f8fafc",
            borderColor: previewIsDark ? "#334155" : "#e2e8f0",
            color: previewIsDark ? "#ffffff" : "#000000",
          }}
        >
          <p className="font-semibold">
            {previewIsDark ? "Dark mode preview" : "Light mode preview"}
          </p>
          <p className="mt-1 text-[13px] opacity-75">
            {settings.mode === "system"
              ? "This preview follows your current device preference."
              : "This is how the public site will display in the selected mode."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => save("Mode settings saved.")}
          className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#3730A3]"
        >
          <Save className="h-4 w-4" />
          Save Mode
        </button>
      </section>
    </div>
  );
}
