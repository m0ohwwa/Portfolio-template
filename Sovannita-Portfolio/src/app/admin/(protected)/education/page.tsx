import React from "react";
import { EducationManager } from "@/components/admin/EducationManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminEducationPage() {
  await requireAuthorizedAdmin();
  return (
    <div className="space-y-6">
      <EducationManager />
      <SectionFrameEditor
        sectionKey="education"
        title="Education Frame Style"
      />
    </div>
  );
}
