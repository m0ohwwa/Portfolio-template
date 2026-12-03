import React from "react";
import { MessagesInbox } from "@/components/admin/MessagesInbox";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAuthorizedAdmin();
  return <MessagesInbox />;
}
