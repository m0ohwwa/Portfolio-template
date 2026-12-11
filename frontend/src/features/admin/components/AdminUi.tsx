"use client";

import React, { useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";

export function StatusBadge({ status }: { status: "draft" | "published" }) {
  return status === "published" ? (
    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
      Published
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
      Draft
    </span>
  );
}

export function AlertBanner({
  error,
  success,
}: {
  error?: string | null;
  success?: string | null;
}) {
  if (!error && !success) return null;

  return (
    <div className="space-y-2">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] text-rose-800"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800"
        >
          {success}
        </div>
      )}
    </div>
  );
}

export function ConfirmDeleteButton({
  itemName,
  onConfirm,
  disabled,
}: {
  itemName: string;
  onConfirm: () => Promise<void>;
  disabled?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (confirming) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[12px]">
        <span className="text-rose-800">Delete?</span>
        <button
          type="button"
          disabled={deleting}
          onClick={async () => {
            setDeleting(true);
            try {
              await onConfirm();
            } finally {
              setDeleting(false);
              setConfirming(false);
            }
          }}
          className="rounded bg-rose-600 px-2 py-0.5 font-medium text-white hover:bg-rose-700 cursor-pointer"
        >
          {deleting ? "..." : "Yes"}
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={() => setConfirming(false)}
          className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          No
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setConfirming(true)}
      aria-label={`Delete ${itemName}`}
      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[12px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
    >
      <Trash2 className="h-3.5 w-3.5" />
      <span>Delete</span>
    </button>
  );
}

export function StorageUploader({
  folder,
  accept,
  label,
  currentUrl,
  onUploaded,
}: {
  folder: "avatars" | "resumes" | "projects" | "icons" | "hero";
  accept: string;
  label: string;
  currentUrl?: string | null;
  onUploaded: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setUploadError(json.error ?? "Upload failed.");
        return;
      }
      onUploaded(json.url);
    } catch {
      setUploadError("Network error during upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer">
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
        ) : (
          <Upload className="h-4 w-4 text-indigo-600" />
        )}
        <span>{uploading ? "Uploading..." : label}</span>
        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
      </label>
      {currentUrl && (
        <p className="truncate text-[12px] text-slate-500">
          Current: <span className="text-indigo-600">{currentUrl}</span>
        </p>
      )}
      {uploadError && (
        <p className="text-[12px] text-rose-600">{uploadError}</p>
      )}
    </div>
  );
}
