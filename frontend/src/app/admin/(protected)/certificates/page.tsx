import React from "react";
import { CertificatesManager } from "@/features/admin/components/CertificatesManager";
import { SectionFrameEditor } from "@/features/customization/components/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  await requireAuthorizedAdmin();

  return (
    <div className="space-y-6">
      <CertificatesManager />
      <SectionFrameEditor
        sectionKey="certificates"
        title="Certificates Frame Style"
      />
    </div>
  );
}
