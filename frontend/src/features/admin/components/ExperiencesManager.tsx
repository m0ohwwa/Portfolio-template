"use client";

import React, { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import {
  AlertBanner,
  ConfirmDeleteButton,
  StatusBadge,
} from "@/features/admin/components/AdminUi";
import { AdminCategoryManager } from "@/features/admin/components/AdminCategoryManager";
import { useAdminCategories } from "@/features/admin/hooks/use-admin-categories";
import {
  splitComma,
  splitLines,
  useAdminResource,
} from "@/features/admin/hooks/use-admin-resource";

interface ExperienceRow {
  id: string;
  experience_category_id: string;
  role_title: string;
  company_name: string;
  location: string;
  date_range: string;
  responsibilities: string[];
  skills_used: string[];
  is_loading_card: boolean;
  display_order: number;
  status: "draft" | "published";
}

const EMPTY_FORM = {
  experience_category_id: "",
  role_title: "",
  company_name: "",
  location: "",
  date_range: "",
  responsibilities_text: "",
  skills_text: "",
  is_loading_card: false,
  display_order: 0,
  status: "draft" as "draft" | "published",
};

export function ExperiencesManager() {
  const {
    items,
    loading,
    saving,
    error,
    success,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminResource<ExperienceRow>("/api/admin/experiences");

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
    refresh: refreshCategories,
  } = useAdminCategories("experience");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      experience_category_id: categories[0]?.id ?? "",
    });
    setFormOpen(true);
  };

  const openEdit = (row: ExperienceRow) => {
    setEditingId(row.id);
    setForm({
      experience_category_id: row.experience_category_id,
      role_title: row.role_title,
      company_name: row.company_name,
      location: row.location ?? "",
      date_range: row.date_range,
      responsibilities_text: (row.responsibilities ?? []).join("\n"),
      skills_text: (row.skills_used ?? []).join(", "),
      is_loading_card: row.is_loading_card,
      display_order: row.display_order,
      status: row.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      experience_category_id: form.experience_category_id,
      role_title: form.role_title,
      company_name: form.company_name,
      location: form.location,
      date_range: form.date_range,
      responsibilities: splitLines(form.responsibilities_text),
      skills_used: splitComma(form.skills_text),
      is_loading_card: form.is_loading_card,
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
        <h1 className="text-[22px] font-semibold text-slate-900">
          Experiences
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <AdminCategoryManager
            type="experience"
            categories={categories}
            onRefresh={refreshCategories}
          />
          <button
            type="button"
            onClick={openCreate}
            disabled={categoriesLoading || categories.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Experience</span>
          </button>
        </div>
      </div>

      <AlertBanner error={error ?? categoriesError} success={success} />

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-slate-900">
              {editingId ? "Edit Experience" : "New Experience"}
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
                Category
              </label>
              <select
                required
                value={form.experience_category_id}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    experience_category_id: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
              <div className="mt-2">
                <AdminCategoryManager
                  type="experience"
                  categories={categories}
                  onRefresh={refreshCategories}
                  onCategoryCreated={(category) =>
                    setForm((current) => ({
                      ...current,
                      experience_category_id: category.id,
                    }))
                  }
                  compact
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Role Title
              </label>
              <input
                required
                value={form.role_title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, role_title: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Company Name
              </label>
              <input
                required
                value={form.company_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, company_name: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Location
              </label>
              <input
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Date Range
              </label>
              <input
                required
                value={form.date_range}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date_range: e.target.value }))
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
              Responsibilities (one per line)
            </label>
            <textarea
              rows={3}
              value={form.responsibilities_text}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  responsibilities_text: e.target.value,
                }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700">
              Skills Used (comma separated)
            </label>
            <input
              value={form.skills_text}
              onChange={(e) =>
                setForm((f) => ({ ...f, skills_text: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#4338CA] px-5 py-2 text-[13.5px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : editingId ? "Update Experience" : "Create Experience"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading experiences...</p>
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
                    {item.role_title}
                  </h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-0.5 text-[13px] text-slate-500">
                  {categories.find(
                    (category) => category.id === item.experience_category_id
                  )?.label ?? "Uncategorized"}{" "}
                  · {item.company_name} · {item.date_range}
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
                  itemName={item.role_title}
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
