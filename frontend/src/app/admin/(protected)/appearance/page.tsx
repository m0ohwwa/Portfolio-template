import { AppearanceManager } from "@/features/appearance/components/AppearanceManager";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminAppearancePage() {
  await requireAuthorizedAdmin();
  return <AppearanceManager />;
}
