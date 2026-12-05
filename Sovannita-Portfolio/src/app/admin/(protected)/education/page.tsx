import React from "react";
import { EducationManager } from "@/components/admin/EducationManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminEducationPage() {
  await requireAuthorizedAdmin();
  return <EducationManager />;
}
