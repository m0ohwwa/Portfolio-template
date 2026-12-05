"use client";

import React, { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import {
  AlertBanner,
  ConfirmDeleteButton,
  StatusBadge,
} from "@/components/admin/AdminUi";
import { splitComma, useAdminResource } from "@/lib/api/use-admin-resource";

interface CertificateRow {
  id: string;
  title: string;
  issuer: string;
  completion_label: string;
  description: string;
  tags: string[];
  display_order: number;
  status: "draft" | "published";
}

const EMPTY_FORM = {
  title: "",
  issuer: "",
  completion_label: "Completed",
  description: "",
  tags_text: "",
  display_order: 0,
  status: "draft" as "draft" | "published",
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
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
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
      display_order: row.display_order,
      status: row.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      issuer: form.issuer,
      completion_label: form.completion_label,
      description: form.description,
      tags: splitComma(form.tags_text),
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
          Certificates &amp; Credentials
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

      <AlertBanner error={error} success={success} />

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
              onClick={() => setFormOpen(false)}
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
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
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
                value={form.issuer}
                onChange={(e) =>
                  setForm((f) => ({ ...f, issuer: e.target.value }))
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
              Description
            </label>
            <textarea
              rows={3}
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
            {saving ? "Saving..." : editingId ? "Update Certificate" : "Create Certificate"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading certificates...</p>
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
                    {item.title}
                  </h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-0.5 text-[13px] text-slate-500">
                  {item.issuer} • {item.completion_label}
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
