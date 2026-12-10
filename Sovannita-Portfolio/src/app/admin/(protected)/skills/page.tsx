import React from "react";
import { SkillsManager } from "@/components/admin/SkillsManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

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
