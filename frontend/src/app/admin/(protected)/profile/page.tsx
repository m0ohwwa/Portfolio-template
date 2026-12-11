import React from "react";
import { ProfileManager } from "@/features/admin/components/ProfileManager";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  await requireAuthorizedAdmin();
  return <ProfileManager />;
}
