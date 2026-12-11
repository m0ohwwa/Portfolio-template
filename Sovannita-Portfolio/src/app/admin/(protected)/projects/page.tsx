import React from "react";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAuthorizedAdmin();
  return (
    <div className="space-y-6">
      <ProjectsManager />
      <SectionFrameEditor sectionKey="project" title="Projects Frame Style" />
    </div>
  );
}
