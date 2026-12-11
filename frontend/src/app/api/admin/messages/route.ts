import { handleAdminList } from "@backend/admin/admin-crud";

export async function GET() {
  return handleAdminList("contact_messages", "created_at", false);
}
