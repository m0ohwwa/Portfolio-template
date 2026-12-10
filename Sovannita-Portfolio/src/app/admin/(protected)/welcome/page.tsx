import { WelcomeManager } from "@/components/admin/WelcomeManager";
import { requireAuthorizedAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminWelcomePage() {
  await requireAuthorizedAdmin();
  return <WelcomeManager />;
}
