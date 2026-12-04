"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  APPEARANCE_STORAGE_KEY,
  applyAppearanceSettings,
  readAppearanceSettings,
} from "@/lib/appearance-settings";

export function AppearanceRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname === "/admin" || pathname.startsWith("/admin/")) {
      return;
    }

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    let settings = readAppearanceSettings();
    const apply = () =>
      applyAppearanceSettings(settings, colorScheme.matches);
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== APPEARANCE_STORAGE_KEY && event.key !== null) return;
      settings = readAppearanceSettings();
      apply();
    };

    apply();
    colorScheme.addEventListener("change", apply);
    window.addEventListener("storage", handleStorage);

    return () => {
      colorScheme.removeEventListener("change", apply);
      window.removeEventListener("storage", handleStorage);
    };
  }, [pathname]);

  return null;
}
