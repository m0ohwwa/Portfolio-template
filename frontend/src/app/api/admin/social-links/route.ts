import { handleAdminCreate, handleAdminList } from "@backend/admin/admin-crud";
import { socialLinkSchema } from "@backend/validation/admin";

export async function GET() {
  return handleAdminList("social_links");
}

export async function POST(request: Request) {
  return handleAdminCreate("social_links", socialLinkSchema, request);
}
