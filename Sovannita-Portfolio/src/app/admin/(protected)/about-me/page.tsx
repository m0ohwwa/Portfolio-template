import React from "react";
import { AboutMeManager } from "@/components/admin/AboutMeManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminAboutMePage() {
  await requireAuthorizedAdmin();
  return <AboutMeManager />;
}
