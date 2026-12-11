import React from "react";
import { AboutMeManager } from "@/features/admin/components/AboutMeManager";
import { SectionFrameEditor } from "@/features/customization/components/SectionFrameEditor";
import { SectionIconEditor } from "@/features/customization/components/SectionIconEditor";
import { requireAuthorizedAdmin } from "@backend/admin/auth";
import { getPublicSectionIcons } from "@backend/services/customization/section-icons";

export const dynamic = "force-dynamic";

export default async function AdminAboutMePage() {
  await requireAuthorizedAdmin();
  const icons = await getPublicSectionIcons();

  return (
    <div className="space-y-6">
      <AboutMeManager />
      <SectionFrameEditor sectionKey="about" title="About Me Frame Style" />
      <div className="space-y-3">
        <h2 className="text-[16px] font-semibold text-slate-900">Section Icons</h2>
        <SectionIconEditor
          sectionKey="about-avatar"
          label="About Me avatar"
          initialUrl={icons["about-avatar"] ?? ""}
        />
        <SectionIconEditor
          sectionKey="about-language"
          label="Language Proficiency icon"
          initialUrl={icons["about-language"] ?? ""}
        />
      </div>
    </div>
  );
}
