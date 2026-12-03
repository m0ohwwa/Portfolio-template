import React from "react";
import { ProfileManager } from "@/components/admin/ProfileManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  await requireAuthorizedAdmin();
  return <ProfileManager />;
}
