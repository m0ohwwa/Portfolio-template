import React from "react";
import { MessagesInbox } from "@/features/admin/components/MessagesInbox";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAuthorizedAdmin();
  return <MessagesInbox />;
}
