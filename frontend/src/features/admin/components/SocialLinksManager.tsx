"use client";

import React, { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import {
  AlertBanner,
  ConfirmDeleteButton,
  StatusBadge,
} from "@/features/admin/components/AdminUi";
import { useAdminResource } from "@/features/admin/hooks/use-admin-resource";
import type { SocialLink } from "@/features/portfolio/types/portfolio";

interface SocialLinkRow {
  id: string;
  platform: SocialLink["platform"];
  label: string;
  url: string;
  placement: "hero" | "contact" | "both";
  display_order: number;
  status: "draft" | "published";
}

const SOCIAL_PLATFORMS: Array<{
  value: SocialLinkRow["platform"];
  label: string;
}> = [
  { value: "github", label: "GitHub" },
  { value: "spotify", label: "Spotify" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "telegram", label: "Telegram" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube" },
  { value: "x", label: "X" },
  { value: "tiktok", label: "TikTok" },
  { value: "discord", label: "Discord" },
  { value: "threads", label: "Threads" },
  { value: "snapchat", label: "Snapchat" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "pinterest", label: "Pinterest" },
  { value: "phone", label: "Phone Number" },
];

const EMPTY_FORM = {
  platform: "github" as SocialLinkRow["platform"],
  label: "",
  url: "",
  placement: "both" as SocialLinkRow["placement"],
  display_order: 0,
  status: "draft" as "draft" | "published",
};

export function SocialLinksManager() {
  const {
    items,
    loading,
    saving,
    error,
    success,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminResource<SocialLinkRow>("/api/admin/social-links");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (row: SocialLinkRow) => {
    setEditingId(row.id);
    setForm({
      platform: row.platform,
      label: row.label,
      url: row.url,
      placement: row.placement,
      display_order: row.display_order,
      status: row.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = editingId
      ? await updateItem(editingId, form)
      : await createItem(form);
    if (ok) setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold text-slate-900">
            Social Links
          </h1>
          <p className="mt-1 text-[12px] text-slate-500">
            Edit the profile links shown in the Contact section.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Social Link</span>
        </button>
      </div>

      <AlertBanner error={error} success={success} />

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-slate-900">
              {editingId ? "Edit Social Link" : "New Social Link"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Platform
              </label>
              <select
                value={form.platform}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    platform: e.target.value as SocialLinkRow["platform"],
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              >
                {SOCIAL_PLATFORMS.map((platform) => (
                  <option key={platform.value} value={platform.value}>
                    {platform.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Display Label
              </label>
              <input
                required
                value={form.label}
                onChange={(e) =>
                  setForm((f) => ({ ...f, label: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                {form.platform === "phone" ? "Phone Link" : "URL"}
              </label>
              <input
                type={form.platform === "phone" ? "text" : "url"}
                required
                value={form.url}
                placeholder={
                  form.platform === "phone"
                    ? "tel:+85512345678"
                    : "https://example.com/profile"
                }
                onChange={(e) =>
                  setForm((f) => ({ ...f, url: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
              {form.platform === "phone" && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Use tel: followed by the number and country code.
                </p>
              )}
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Placement
              </label>
              <select
                value={form.placement}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    placement: e.target.value as SocialLinkRow["placement"],
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              >
                <option value="hero">Hero Only</option>
                <option value="contact">Contact Only</option>
                <option value="both">Both Hero &amp; Contact</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    status: e.target.value as "draft" | "published",
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#4338CA] px-5 py-2 text-[13.5px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : editingId ? "Update Link" : "Create Link"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading social links...</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-semibold text-slate-900">
                    {item.label}
                  </h3>
                  <StatusBadge status={item.status} />
                  <span className="theme-tag rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                    {item.placement}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-slate-500">{item.url}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton
                  itemName={item.label}
                  onConfirm={async () => {
                    await deleteItem(item.id);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
