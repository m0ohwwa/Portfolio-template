import React from "react";
import { CertificatesManager } from "@/components/admin/CertificatesManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  await requireAuthorizedAdmin();
  return <CertificatesManager />;
}
