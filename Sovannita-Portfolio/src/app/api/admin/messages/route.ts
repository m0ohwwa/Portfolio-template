import { handleAdminList } from "@/lib/api/admin-crud";

export async function GET() {
  return handleAdminList("contact_messages", "created_at", false);
}
