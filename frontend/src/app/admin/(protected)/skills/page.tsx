import React from "react";
import { SkillsManager } from "@/features/admin/components/SkillsManager";
import { SectionFrameEditor } from "@/features/customization/components/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  await requireAuthorizedAdmin();
  return (
    <div className="space-y-6">
      <SkillsManager />
      <SectionFrameEditor sectionKey="skill" title="Stack / Skills Frame Style" />
    </div>
  );
}
