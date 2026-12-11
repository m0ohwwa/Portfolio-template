import React from "react";
import { SocialLinksManager } from "@/features/admin/components/SocialLinksManager";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminSocialLinksPage() {
  await requireAuthorizedAdmin();
  return <SocialLinksManager />;
}
