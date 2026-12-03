import React from "react";
import { SkillsManager } from "@/components/admin/SkillsManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  await requireAuthorizedAdmin();
  return <SkillsManager />;
}
