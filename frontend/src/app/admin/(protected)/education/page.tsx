import React from "react";
import { EducationManager } from "@/features/admin/components/EducationManager";
import { SectionFrameEditor } from "@/features/customization/components/SectionFrameEditor";
import { SectionIconEditor } from "@/features/customization/components/SectionIconEditor";
import { requireAuthorizedAdmin } from "@backend/admin/auth";
import { getPublicSectionIcons } from "@backend/services/customization/section-icons";

export const dynamic = "force-dynamic";

export default async function AdminEducationPage() {
  await requireAuthorizedAdmin();
  const icons = await getPublicSectionIcons();

  return (
    <div className="space-y-6">
      <EducationManager />
      <SectionFrameEditor
        sectionKey="education"
        title="Education Frame Style"
      />
      <div className="space-y-3">
        <h2 className="text-[16px] font-semibold text-slate-900">Header Icon</h2>
        <SectionIconEditor
          sectionKey="education-header"
          label="Education header icon"
          initialUrl={icons["education-header"] ?? ""}
        />
        <SectionIconEditor
          sectionKey="certificate-header"
          label="Certificates header icon"
          initialUrl={icons["certificate-header"] ?? ""}
        />
      </div>
    </div>
  );
}
