import React from "react";
import { ProfileManager } from "@/components/admin/ProfileManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminContactPage() {
  await requireAuthorizedAdmin();

  return <ProfileManager mode="contact" />;
}
