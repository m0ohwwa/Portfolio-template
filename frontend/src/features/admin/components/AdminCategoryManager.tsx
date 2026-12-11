"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Pencil, Plus, X } from "lucide-react";
import {
  AlertBanner,
  ConfirmDeleteButton,
} from "@/features/admin/components/AdminUi";
import type {
  AdminCategory,
  AdminCategoryType,
} from "@/features/admin/hooks/use-admin-categories";

interface AdminCategoryManagerProps {
  type: AdminCategoryType;
  categories: AdminCategory[];
  onRefresh: () => Promise<boolean>;
  onCategoryCreated?: (category: AdminCategory) => void;
  compact?: boolean;
}

interface CategoryForm {
  slug: string;
  label: string;
  short_label: string;
  display_order: number;
}

const EMPTY_FORM: CategoryForm = {
  slug: "",
  label: "",
  short_label: "",
  display_order: 0,
};

const TYPE_LABELS: Record<AdminCategoryType, string> = {
  project: "Project",
  skill: "Skill",
  experience: "Experience",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminCategoryManager({
  type,
  categories,
  onRefresh,
  onCategoryCreated,
  compact = false,
}: AdminCategoryManagerProps) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
    setError(null);
    setSuccess(null);
  };

  const startEdit = (category: AdminCategory) => {
    setEditingId(category.id);
    setForm({
      slug: category.slug,
      label: category.label,
      short_label: category.short_label ?? "",
      display_order: category.display_order,
    });
    setFormOpen(true);
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(
        `/api/admin/categories/${type}${editingId ? `/${editingId}` : ""}`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: form.slug,
            label: form.label,
            display_order: Number(form.display_order) || 0,
            ...(type === "skill" ? { short_label: form.short_label } : {}),
          }),
        }
      );
      const json = (await response.json()) as {
        data?: AdminCategory;
        error?: string;
      };
      if (!response.ok) {
        setError(json.error ?? "Failed to save category.");
        return;
      }

      setFormOpen(false);
      setSuccess(`Category ${editingId ? "updated" : "created"} successfully.`);
      if (!editingId && json.data) onCategoryCreated?.(json.data);
      await onRefresh();
    } catch {
      setError("Network error while saving category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: AdminCategory) => {
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(
        `/api/admin/categories/${type}/${encodeURIComponent(category.id)}`,
        { method: "DELETE" }
      );
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(json.error ?? "Failed to delete category.");
        return;
      }

      if (editingId === category.id) {
        setEditingId(null);
        setFormOpen(false);
      }
      setSuccess("Category deleted successfully.");
      await onRefresh();
    } catch {
      setError("Network error while deleting category.");
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="rounded-lg border border-slate-200 px-3 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
      >
        {compact
          ? "Manage categories"
          : `${open ? "Hide" : "Manage"} ${TYPE_LABELS[type]} Categories`}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${type}-category-manager-title`}
              className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
            >
          <div className="flex items-center justify-between gap-3">
            <h2
              id={`${type}-category-manager-title`}
              className="text-[16px] font-semibold text-slate-900"
            >
              {TYPE_LABELS[type]} Categories
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={startCreate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#4338CA] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#3730A3] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Category
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close category manager"
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <AlertBanner error={error} success={success} />

          {formOpen && (
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 gap-3 rounded-xl border border-indigo-100 bg-slate-50 p-4 sm:grid-cols-2"
            >
              <div>
                <label className="block text-[12px] font-medium text-slate-700">
                  Category Name
                </label>
                <input
                  required
                  maxLength={80}
                  value={form.label}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      label: event.target.value,
                      slug: editingId
                        ? current.slug
                        : slugify(event.target.value),
                      short_label: editingId
                        ? current.short_label
                        : event.target.value.toUpperCase(),
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-700">
                  Slug
                </label>
                <input
                  required
                  maxLength={80}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={form.slug}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      slug: event.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>
              {type === "skill" && (
                <div>
                  <label className="block text-[12px] font-medium text-slate-700">
                    Short Label
                  </label>
                  <input
                    required
                    maxLength={40}
                    value={form.short_label}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        short_label: event.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px]"
                  />
                </div>
              )}
              <div>
                <label className="block text-[12px] font-medium text-slate-700">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.display_order}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      display_order: Number(event.target.value),
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>
              <div className="flex items-end gap-2 sm:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#4338CA] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : editingId ? "Update Category" : "Create Category"}
                </button>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  disabled={saving}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-[12px] font-medium text-slate-600 hover:bg-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 px-4 py-3"
              >
                <div>
                  <p className="text-[13px] font-medium text-slate-800">
                    {category.label}
                    {category.short_label && (
                      <span className="ml-2 text-[11px] font-normal text-slate-500">
                        {category.short_label}
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {category.slug} · Order {category.display_order}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(category)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <ConfirmDeleteButton
                    itemName={category.label}
                    onConfirm={() => handleDelete(category)}
                  />
                </div>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-center text-[13px] text-slate-500">
                No categories yet.
              </p>
            )}
          </div>
            </section>
          </div>,
          document.body
        )}
    </div>
  );
}
