import React from "react";
import { LanguagesManager } from "@/components/admin/LanguagesManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminLanguagesPage() {
  await requireAuthorizedAdmin();
  return <LanguagesManager />;
}
