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
  useAdminResource,
} from "@/features/admin/hooks/use-admin-resource";

interface CertificateRow {
  id: string;
  title: string;
  issuer: string;
  completion_label: string;
  description: string;
  tags: string[];
  icon_url: string | null;
  display_order: number;
  status: "draft" | "published";
}

interface CertificateForm {
  title: string;
  issuer: string;
  completion_label: string;
  description: string;
  tags_text: string;
  icon_url: string;
  display_order: number;
  status: "draft" | "published";
}

const EMPTY_FORM: CertificateForm = {
  title: "",
  issuer: "",
  completion_label: "",
  description: "",
  tags_text: "",
  icon_url: "",
  display_order: 0,
  status: "draft",
};

export function CertificatesManager() {
  const {
    items,
    loading,
    saving,
    error,
    success,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminResource<CertificateRow>("/api/admin/certificates");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CertificateForm>(EMPTY_FORM);
  const [validationError, setValidationError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setValidationError(null);
    setFormOpen(true);
  };

  const openEdit = (row: CertificateRow) => {
    setEditingId(row.id);
    setForm({
      title: row.title,
      issuer: row.issuer,
      completion_label: row.completion_label,
      description: row.description,
      tags_text: (row.tags ?? []).join(", "),
      icon_url: row.icon_url ?? "",
      display_order: row.display_order,
      status: row.status,
    });
    setValidationError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setValidationError(null);
  };

  // Validate values that are not fully enforced by browser-native controls.
  const validateForm = () => {
    const requiredFields: Array<[string, string, number]> = [
      ["Certificate title", form.title, 200],
      ["Issuer", form.issuer, 150],
      ["Completion status", form.completion_label, 80],
      ["Description", form.description, 1000],
    ];

    for (const [label, value, maxLength] of requiredFields) {
      const trimmed = value.trim();
      if (!trimmed) return `${label} is required.`;
      if (trimmed.length > maxLength) {
        return `${label} must be ${maxLength} characters or fewer.`;
      }
    }

    if (
      !Number.isInteger(form.display_order) ||
      form.display_order < 0
    ) {
      return "Display order must be a non-negative whole number.";
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationMessage = validateForm();
    if (validationMessage) {
      setValidationError(validationMessage);
      return;
    }

    // Keep this payload aligned with the certificate database fields.
    const payload = {
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      completion_label: form.completion_label.trim(),
      description: form.description.trim(),
      tags: splitComma(form.tags_text),
      icon_url: form.icon_url.trim(),
      display_order: Number(form.display_order),
      status: form.status,
    };

    const ok = editingId
      ? await updateItem(editingId, payload)
      : await createItem(payload);
    if (ok) closeForm();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-semibold text-slate-900">
          Certificates
        </h1>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Certificate</span>
        </button>
      </div>

      <AlertBanner
        error={validationError ?? error}
        success={success}
      />

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-slate-900">
              {editingId ? "Edit Certificate" : "New Certificate"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="rounded p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Title
              </label>
              <input
                required
                maxLength={200}
                value={form.title}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    title: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Issuer
              </label>
              <input
                required
                maxLength={150}
                value={form.issuer}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    issuer: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Completion Label
              </label>
              <input
                required
                maxLength={80}
                value={form.completion_label}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    completion_label: e.target.value,
                  }))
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
                  setForm((current) => ({
                    ...current,
                    tags_text: e.target.value,
                  }))
                }
                placeholder="Web Development, React"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={form.display_order}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    display_order: Number(e.target.value),
                  }))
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
                  setForm((current) => ({
                    ...current,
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
              rows={4}
              required
              maxLength={1000}
              value={form.description}
              onChange={(e) =>
                setForm((current) => ({
                  ...current,
                  description: e.target.value,
                }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700">
              Certificate Icon URL
            </label>
            <input
              type="url"
              maxLength={500}
              value={form.icon_url}
              onChange={(e) =>
                setForm((current) => ({
                  ...current,
                  icon_url: e.target.value,
                }))
              }
              placeholder="https://..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
            <div className="mt-2">
              <StorageUploader
                folder="icons"
                accept="image/jpeg,image/png,image/webp"
                label="Upload Certificate Icon"
                currentUrl={form.icon_url}
                onUploaded={(url) =>
                  setForm((current) => ({ ...current, icon_url: url }))
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#4338CA] px-5 py-2 text-[13.5px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Certificate"
                : "Create Certificate"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading certificates...</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-5 text-[14px] text-slate-500">
          No certificates yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[16px] font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-1 text-[13px] text-slate-500">
                  {item.issuer} • {item.completion_label}
                </p>
                {(item.tags ?? []).length > 0 && (
                  <p className="mt-1 text-[12px] text-slate-400">
                    {(item.tags ?? []).join(", ")}
                  </p>
                )}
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
                  itemName={item.title}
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