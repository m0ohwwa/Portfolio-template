import React from "react";
import { AboutMeManager } from "@/components/admin/AboutMeManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminAboutMePage() {
  await requireAuthorizedAdmin();
  return (
    <div className="space-y-6">
      <AboutMeManager />
      <SectionFrameEditor sectionKey="about" title="About Me Frame Style" />
    </div>
  );
}
