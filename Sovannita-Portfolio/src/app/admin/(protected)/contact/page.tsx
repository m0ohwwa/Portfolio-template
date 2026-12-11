import React from "react";
import { ProfileManager } from "@/components/admin/ProfileManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { SectionIconEditor } from "@/components/admin/SectionIconEditor";
import { SocialLinksManager } from "@/components/admin/SocialLinksManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";
import { getPublicSectionIcons } from "@/lib/repositories/section-icons";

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
