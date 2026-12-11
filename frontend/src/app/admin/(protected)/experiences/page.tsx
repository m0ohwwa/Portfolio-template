import React from "react";
import { ExperiencesManager } from "@/features/admin/components/ExperiencesManager";
import { SectionFrameEditor } from "@/features/customization/components/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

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
