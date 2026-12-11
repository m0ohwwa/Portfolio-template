import { WelcomeManager } from "@/features/welcome/components/WelcomeManager";
import { requireAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

export default async function AdminWelcomePage() {
  await requireAuthorizedAdmin();
  return <WelcomeManager />;
}
