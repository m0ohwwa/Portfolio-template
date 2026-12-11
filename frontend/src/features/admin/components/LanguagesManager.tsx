"use client";

import React, { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import {
  AlertBanner,
  ConfirmDeleteButton,
  StatusBadge,
} from "@/features/admin/components/AdminUi";
import { useAdminResource } from "@/features/admin/hooks/use-admin-resource";

interface LanguageRow {
  id: string;
  name: string;
  subtitle: string | null;
  badge_label: string;
  proficiency_label: string;
  percentage: number;
  description: string;
  display_order: number;
  status: "draft" | "published";
}

const EMPTY_FORM = {
  name: "",
  subtitle: "",
  badge_label: "",
  proficiency_label: "",
  percentage: 80,
  description: "",
  display_order: 0,
  status: "draft" as "draft" | "published",
};

export function LanguagesManager({ embedded = false }: { embedded?: boolean }) {
  const {
    items,
    loading,
    saving,
    error,
    success,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminResource<LanguageRow>("/api/admin/languages");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (row: LanguageRow) => {
    setEditingId(row.id);
    setForm({
      name: row.name,
      subtitle: row.subtitle ?? "",
      badge_label: row.badge_label,
      proficiency_label: row.proficiency_label,
      percentage: row.percentage,
      description: row.description,
      display_order: row.display_order,
      status: row.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      subtitle: form.subtitle || null,
    };
    const ok = editingId
      ? await updateItem(editingId, payload)
      : await createItem(payload);
    if (ok) setFormOpen(false);
  };

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        {embedded ? (
          <h2 className="text-[20px] font-semibold text-slate-900">Languages</h2>
        ) : (
          <h1 className="text-[22px] font-semibold text-slate-900">Languages</h1>
        )}
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Language</span>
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
              {editingId ? "Edit Language" : "New Language"}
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
                Language Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Badge Label (e.g. Mother Tongue)
              </label>
              <input
                required
                value={form.badge_label}
                onChange={(e) =>
                  setForm((f) => ({ ...f, badge_label: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Proficiency Label
              </label>
              <input
                required
                value={form.proficiency_label}
                onChange={(e) =>
                  setForm((f) => ({ ...f, proficiency_label: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Percentage (0-100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={form.percentage}
                onChange={(e) =>
                  setForm((f) => ({ ...f, percentage: Number(e.target.value) }))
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
              Description
            </label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#4338CA] px-5 py-2 text-[13.5px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : editingId ? "Update Language" : "Create Language"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading languages...</p>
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
                    {item.name} ({item.percentage}%)
                  </h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-0.5 text-[13px] text-slate-500">
                  {item.badge_label} • {item.proficiency_label}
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
                  itemName={item.name}
                  onConfirm={async () => {
                    await deleteItem(item.id);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
