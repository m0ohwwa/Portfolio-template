import React from "react";
import { ProfileManager } from "@/components/admin/ProfileManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { SocialLinksManager } from "@/components/admin/SocialLinksManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminContactPage() {
  await requireAuthorizedAdmin();

  return (
    <div className="space-y-8">
      <ProfileManager mode="contact" />
      <SocialLinksManager />
      <SectionFrameEditor sectionKey="contact" title="Contact Frame Style" />
    </div>
  );
}
