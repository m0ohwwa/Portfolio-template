"use client";

import { useEffect } from "react";
import { handleGlobalArrowKeyNavigation } from "@/lib/ui/keyboard-nav";

export function GlobalArrowKeyNavigation() {
  useEffect(() => {
    document.addEventListener("keydown", handleGlobalArrowKeyNavigation);
    return () =>
      document.removeEventListener("keydown", handleGlobalArrowKeyNavigation);
  }, []);

  return null;
}
