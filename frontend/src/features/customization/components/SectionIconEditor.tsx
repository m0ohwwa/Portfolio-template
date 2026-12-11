"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { AlertBanner, StorageUploader } from "@/features/admin/components/AdminUi";

interface SectionIconEditorProps {
  sectionKey: string;
  label: string;
  initialUrl?: string;
}

export function SectionIconEditor({
  sectionKey,
  label,
  initialUrl = "",
}: SectionIconEditorProps) {
  const router = useRouter();
  const [iconUrl, setIconUrl] = useState(initialUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/section-icons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section_key: sectionKey, icon_url: iconUrl.trim() }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to save icon.");
        return;
      }
      setSuccess("Icon saved.");
      router.refresh();
    } catch {
      setError("Network error saving icon.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <AlertBanner error={error} success={success} />

      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
          {iconUrl.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={iconUrl.trim()} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-[10px] text-slate-400">Default</span>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <label
            htmlFor={`icon-${sectionKey}`}
            className="block text-[13px] font-medium text-slate-700"
          >
            {label}
          </label>
          <input
            id={`icon-${sectionKey}`}
            type="url"
            value={iconUrl}
            onChange={(e) => setIconUrl(e.target.value)}
            placeholder="https://... (leave empty to use the default icon)"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px]"
          />
          <div className="mt-2">
            <StorageUploader
              folder="icons"
              accept="image/jpeg,image/png,image/webp"
              label="Upload Icon"
              currentUrl={iconUrl}
              onUploaded={(url) => setIconUrl(url)}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? "Saving..." : "Save Icon"}</span>
        </button>
      </div>
    </div>
  );
}
