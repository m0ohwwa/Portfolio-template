import React from "react";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAuthorizedAdmin();
  return <ProjectsManager />;
}
