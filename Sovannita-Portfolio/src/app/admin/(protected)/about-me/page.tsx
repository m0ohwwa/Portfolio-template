import React from "react";
import { AboutMeManager } from "@/components/admin/AboutMeManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { SectionIconEditor } from "@/components/admin/SectionIconEditor";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";
import { getPublicSectionIcons } from "@/lib/repositories/section-icons";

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
