import React from "react";
import { SocialLinksManager } from "@/components/admin/SocialLinksManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminSocialLinksPage() {
  await requireAuthorizedAdmin();
  return <SocialLinksManager />;
}
