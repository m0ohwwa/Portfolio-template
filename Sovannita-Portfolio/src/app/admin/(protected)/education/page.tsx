import React from "react";
import { EducationManager } from "@/components/admin/EducationManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { SectionIconEditor } from "@/components/admin/SectionIconEditor";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";
import { getPublicSectionIcons } from "@/lib/repositories/section-icons";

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
        <h2 className="text-[16px] font-semibold text-slate-900">Section Icons</h2>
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
        <SectionIconEditor
          sectionKey="certificate-item"
          label="Certificate card icon (all cards)"
          initialUrl={icons["certificate-item"] ?? ""}
        />
      </div>
    </div>
  );
}
