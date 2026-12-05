import React from "react";
import { ExperiencesManager } from "@/components/admin/ExperiencesManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminExperiencesPage() {
  await requireAuthorizedAdmin();
  return <ExperiencesManager />;
}
