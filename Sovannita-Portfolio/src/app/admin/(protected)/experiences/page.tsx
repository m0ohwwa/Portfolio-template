import React from "react";
import { ExperiencesManager } from "@/components/admin/ExperiencesManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminExperiencesPage() {
  await requireAuthorizedAdmin();
  return (
    <div className="space-y-6">
      <ExperiencesManager />
      <SectionFrameEditor
        sectionKey="experience"
        title="Experience Frame Style"
      />
    </div>
  );
}
