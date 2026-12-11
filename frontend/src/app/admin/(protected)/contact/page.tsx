import React from "react";
import { ProfileManager } from "@/features/admin/components/ProfileManager";
import { SectionFrameEditor } from "@/features/customization/components/SectionFrameEditor";
import { SectionIconEditor } from "@/features/customization/components/SectionIconEditor";
import { SocialLinksManager } from "@/features/admin/components/SocialLinksManager";
import { requireAuthorizedAdmin } from "@backend/admin/auth";
import { getPublicSectionIcons } from "@backend/services/customization/section-icons";

export const dynamic = "force-dynamic";

export default async function AdminContactPage() {
  await requireAuthorizedAdmin();
  const icons = await getPublicSectionIcons();

  return (
    <div className="space-y-8">
      <ProfileManager mode="contact" />
      <SocialLinksManager />
      <SectionFrameEditor sectionKey="contact" title="Contact Frame Style" />
      <div className="space-y-3">
        <h2 className="text-[16px] font-semibold text-slate-900">Section Icons</h2>
        <SectionIconEditor
          sectionKey="contact-email"
          label="Direct Email icon"
          initialUrl={icons["contact-email"] ?? ""}
        />
        <SectionIconEditor
          sectionKey="contact-telegram"
          label="Telegram icon"
          initialUrl={icons["contact-telegram"] ?? ""}
        />
        <SectionIconEditor
          sectionKey="contact-location"
          label="Location icon"
          initialUrl={icons["contact-location"] ?? ""}
        />
      </div>
    </div>
  );
}
