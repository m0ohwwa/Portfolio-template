"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  applyAppearanceSettings,
  DEFAULT_APPEARANCE_SETTINGS,
  getAppearanceSettingsSnapshot,
  parseAppearanceSettings,
  subscribeToAppearanceSettings,
} from "@/lib/appearance-settings";

export function AppearanceRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const readCurrentSettings = () =>
      parseAppearanceSettings(
        JSON.parse(getAppearanceSettingsSnapshot()) as unknown,
      ) ?? DEFAULT_APPEARANCE_SETTINGS;
    let settings = readCurrentSettings();
    const apply = () =>
      applyAppearanceSettings(settings, colorScheme.matches);
    const unsubscribe = subscribeToAppearanceSettings(() => {
      settings = readCurrentSettings();
      apply();
    });

    apply();
    colorScheme.addEventListener("change", apply);

    return () => {
      colorScheme.removeEventListener("change", apply);
      unsubscribe();
    };
  }, [pathname]);

  return null;
}
