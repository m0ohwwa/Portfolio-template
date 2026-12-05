import { AppearanceManager } from "@/components/admin/AppearanceManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminAppearancePage() {
  await requireAuthorizedAdmin();
  return <AppearanceManager />;
}
