"use client";

import React, { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import {
  AlertBanner,
  ConfirmDeleteButton,
  StatusBadge,
  StorageUploader,
} from "@/features/admin/components/AdminUi";
import {
  splitComma,
  splitLines,
  useAdminResource,
} from "@/features/admin/hooks/use-admin-resource";

interface EducationRow {
  id: string;
  institution: string;
  degree: string;
  period_label: string;
  status_text: string;
  focus_title: string;
  focus_points: string[];
  tags_title: string;
  tags: string[];
  icon_url: string | null;
  display_order: number;
  status: "draft" | "published";
}

const EMPTY_FORM = {
  institution: "",
  degree: "",
  period_label: "",
  status_text: "",
  focus_title: "ACADEMIC FOCUS AREAS:",
  focus_text: "",
  tags_title: "Key Coursework:",
  tags_text: "",
  icon_url: "",
  display_order: 0,
  status: "draft" as "draft" | "published",
};

export function EducationManager() {
  const {
    items,
    loading,
    saving,
    error,
    success,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminResource<EducationRow>("/api/admin/education");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (row: EducationRow) => {
    setEditingId(row.id);
    setForm({
      institution: row.institution,
      degree: row.degree,
      period_label: row.period_label,
      status_text: row.status_text,
      focus_title: row.focus_title,
      focus_text: (row.focus_points ?? []).join("\n"),
      tags_title: row.tags_title,
      tags_text: (row.tags ?? []).join(", "),
      icon_url: row.icon_url ?? "",
      display_order: row.display_order,
      status: row.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      institution: form.institution,
      degree: form.degree,
      period_label: form.period_label,
      status_text: form.status_text,
      focus_title: form.focus_title,
      focus_points: splitLines(form.focus_text),
      tags_title: form.tags_title,
      tags: splitComma(form.tags_text),
      icon_url: form.icon_url.trim() || null,
      display_order: Number(form.display_order) || 0,
      status: form.status,
    };
    const ok = editingId
      ? await updateItem(editingId, payload)
      : await createItem(payload);
    if (ok) setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-semibold text-slate-900">Education</h1>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Education</span>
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
              {editingId ? "Edit Education" : "New Education"}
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
                Institution
              </label>
              <input
                required
                value={form.institution}
                onChange={(e) =>
                  setForm((f) => ({ ...f, institution: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Degree
              </label>
              <input
                required
                value={form.degree}
                onChange={(e) =>
                  setForm((f) => ({ ...f, degree: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Period Label
              </label>
              <input
                required
                value={form.period_label}
                onChange={(e) =>
                  setForm((f) => ({ ...f, period_label: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Status Text
              </label>
              <input
                required
                value={form.status_text}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status_text: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Tags (comma separated)
              </label>
              <input
                value={form.tags_text}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tags_text: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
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

          <div>
            <label className="block text-[12px] font-medium text-slate-700">
              Focus Points (one per line)
            </label>
            <textarea
              rows={3}
              value={form.focus_text}
              onChange={(e) =>
                setForm((f) => ({ ...f, focus_text: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700">
              School Icon URL
            </label>
            <input
              type="url"
              maxLength={500}
              value={form.icon_url}
              onChange={(e) =>
                setForm((f) => ({ ...f, icon_url: e.target.value }))
              }
              placeholder="https://..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
            <div className="mt-2">
              <StorageUploader
                folder="icons"
                accept="image/jpeg,image/png,image/webp"
                label="Upload School Icon"
                currentUrl={form.icon_url}
                onUploaded={(url) =>
                  setForm((f) => ({ ...f, icon_url: url }))
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#4338CA] px-5 py-2 text-[13.5px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : editingId ? "Update Education" : "Create Education"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading education...</p>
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
                    {item.institution}
                  </h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-0.5 text-[13px] text-slate-500">
                  {item.degree} • {item.period_label}
                </p>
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
                  itemName={item.institution}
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
