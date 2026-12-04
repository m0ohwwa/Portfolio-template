"use client";

import { useCallback, useEffect, useState } from "react";

export type AdminCategoryType = "project" | "skill" | "experience";

export interface AdminCategory {
  id: string;
  slug: string;
  label: string;
  short_label?: string;
  display_order: number;
}

interface CategoriesResponse {
  projectCategories?: AdminCategory[];
  skillCategories?: AdminCategory[];
  experienceCategories?: AdminCategory[];
  error?: string;
}

export function useAdminCategories(type: AdminCategoryType) {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/admin/categories", { cache: "no-store" })
      .then(async (response) => {
        const json = (await response.json()) as CategoriesResponse;
        if (!active) return;
        if (!response.ok) {
          setError(json.error ?? "Failed to load categories.");
          return;
        }

        const categoryList =
          type === "project"
            ? json.projectCategories
            : type === "skill"
              ? json.skillCategories
              : json.experienceCategories;
        setCategories(categoryList ?? []);
      })
      .catch(() => {
        if (active) setError("Network error while loading categories.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [type]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/categories", {
        cache: "no-store",
      });
      const json = (await response.json()) as CategoriesResponse;
      if (!response.ok) {
        setError(json.error ?? "Failed to load categories.");
        return false;
      }

      const categoryList =
        type === "project"
          ? json.projectCategories
          : type === "skill"
            ? json.skillCategories
            : json.experienceCategories;
      setCategories(categoryList ?? []);
      return true;
    } catch {
      setError("Network error while loading categories.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [type]);

  return { categories, loading, error, refresh };
}
