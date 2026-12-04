"use client";

import { useCallback, useEffect, useState } from "react";

export function useAdminResource<T extends { id: string }>(endpoint: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(endpoint, { cache: "no-store" });
      const json = (await res.json()) as { data?: T[]; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load records.");
        return;
      }
      setItems(json.data ?? []);
    } catch {
      setError("Network error while loading records.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    let active = true;
    fetch(endpoint, { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as { data?: T[]; error?: string };
        if (!active) return;
        if (!res.ok) {
          setError(json.error ?? "Failed to load records.");
          return;
        }
        setItems(json.data ?? []);
      })
      .catch(() => {
        if (active) setError("Network error while loading records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint]);

  const createItem = async (payload: Record<string, unknown>) => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { data?: T; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to create record.");
        return false;
      }
      setSuccess("Created successfully.");
      await refresh();
      return true;
    } catch {
      setError("Network error while creating record.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const updateItem = async (id: string, payload: Record<string, unknown>) => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`${endpoint}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { data?: T; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to update record.");
        return false;
      }
      setSuccess("Updated successfully.");
      await refresh();
      return true;
    } catch {
      setError("Network error while updating record.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (id: string) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`${endpoint}/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to delete record.");
        return false;
      }
      setSuccess("Deleted successfully.");
      await refresh();
      return true;
    } catch {
      setError("Network error while deleting record.");
      return false;
    }
  };

  return {
    items,
    loading,
    saving,
    error,
    success,
    setError,
    setSuccess,
    refresh,
    createItem,
    updateItem,
    deleteItem,
  };
}

export function splitLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function splitComma(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
