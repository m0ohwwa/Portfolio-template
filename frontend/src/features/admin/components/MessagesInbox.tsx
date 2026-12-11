"use client";

import React from "react";
import { Mail, MailOpen } from "lucide-react";
import { AlertBanner, ConfirmDeleteButton } from "@/features/admin/components/AdminUi";
import { useAdminResource } from "@/features/admin/hooks/use-admin-resource";

interface ContactMessageRow {
  id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export function MessagesInbox() {
  const { items, loading, error, success, updateItem, deleteItem } =
    useAdminResource<ContactMessageRow>("/api/admin/messages");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-semibold text-slate-900">
          Contact Messages Inbox
        </h1>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[12px] text-slate-600">
          {items.filter((m) => !m.is_read).length} Unread
        </span>
      </div>

      <AlertBanner error={error} success={success} />

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading messages...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-[14px] text-slate-500">
          No contact messages yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-2xl border p-5 ${
                msg.is_read
                  ? "border-slate-200 bg-white"
                  : "border-indigo-200 bg-indigo-50/30"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[16px] font-semibold text-slate-900">
                      {msg.subject || "(No subject)"}
                    </h2>
                    {!msg.is_read && (
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10.5px] font-medium text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[13px] text-slate-600">
                    From <strong>{msg.sender_name}</strong> ({msg.sender_email})
                  </p>
                  <p className="text-[11.5px] text-slate-400">
                    {new Date(msg.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateItem(msg.id, { is_read: !msg.is_read })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {msg.is_read ? (
                      <>
                        <Mail className="h-3.5 w-3.5" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>

                  <ConfirmDeleteButton
                    itemName={msg.sender_name}
                    onConfirm={async () => {
                      await deleteItem(msg.id);
                    }}
                  />
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap text-[14px] leading-relaxed text-slate-700">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
