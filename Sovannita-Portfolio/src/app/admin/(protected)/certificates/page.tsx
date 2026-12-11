import React from "react";
import { CertificatesManager } from "@/components/admin/CertificatesManager";
import { SectionFrameEditor } from "@/components/admin/SectionFrameEditor";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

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
