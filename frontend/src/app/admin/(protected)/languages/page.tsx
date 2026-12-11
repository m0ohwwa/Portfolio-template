import React from "react";
import { LanguagesManager } from "@/features/admin/components/LanguagesManager";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminLanguagesPage() {
  await requireAuthorizedAdmin();
  return <LanguagesManager />;
}
