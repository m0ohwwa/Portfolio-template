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
import { useAdminResource } from "@/features/admin/hooks/use-admin-resource";

interface SkillRow {
  id: string;
  category_id: string;
  name: string;
  description: string;
  percentage: number;
  proficiency_level: "Proficient" | "Intermediate" | "Learning";
  dot_color: string;
  bar_color: string;
  has_left_accent: boolean;
  display_order: number;
  status: "draft" | "published";
}

const EMPTY_FORM = {
  category_id: "",
  name: "",
  description: "",
  percentage: 80,
  proficiency_level: "Proficient" as "Proficient" | "Intermediate" | "Learning",
  dot_color: "#4F46E5",
  bar_color: "linear-gradient(90deg, #4F46E5 0%, #06B6D4 100%)",
  has_left_accent: false,
  display_order: 0,
  status: "draft" as "draft" | "published",
};

export function SkillsManager() {
  const {
    items,
    loading,
    saving,
    error,
    success,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminResource<SkillRow>("/api/admin/skills");

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
    refresh: refreshCategories,
  } = useAdminCategories("skill");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id ?? "" });
    setFormOpen(true);
  };

  const openEdit = (row: SkillRow) => {
    setEditingId(row.id);
    setForm({
      category_id: row.category_id,
      name: row.name,
      description: row.description,
      percentage: row.percentage,
      proficiency_level: row.proficiency_level,
      dot_color: row.dot_color,
      bar_color: row.bar_color,
      has_left_accent: row.has_left_accent,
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
        <h1 className="text-[22px] font-semibold text-slate-900">Skills</h1>
        <div className="flex flex-wrap items-center gap-2">
          <AdminCategoryManager
            type="skill"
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
            <span>Add Skill</span>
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
              {editingId ? "Edit Skill" : "New Skill"}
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
                value={form.category_id}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category_id: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <div className="mt-2">
                <AdminCategoryManager
                  type="skill"
                  categories={categories}
                  onRefresh={refreshCategories}
                  onCategoryCreated={(category) =>
                    setForm((current) => ({
                      ...current,
                      category_id: category.id,
                    }))
                  }
                  compact
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Skill Name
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
                Proficiency Level
              </label>
              <select
                value={form.proficiency_level}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    proficiency_level: e.target.value as
                      | "Proficient"
                      | "Intermediate"
                      | "Learning",
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              >
                <option value="Proficient">Proficient</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Learning">Learning</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Dot Color (Hex)
              </label>
              <input
                value={form.dot_color}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dot_color: e.target.value }))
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
            <input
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
            {saving ? "Saving..." : editingId ? "Update Skill" : "Create Skill"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading skills...</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.dot_color }}
                  />
                  <h3 className="text-[15.5px] font-semibold text-slate-900">
                    {item.name} ({item.percentage}%)
                  </h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-1 text-[13px] text-slate-500">
                  {item.description}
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
    </div>
  );
}
