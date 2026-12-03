import { handleAdminCreate, handleAdminList } from "@/lib/api/admin-crud";
import { socialLinkSchema } from "@/lib/validations/admin";

export async function GET() {
  return handleAdminList("social_links");
}

export async function POST(request: Request) {
  return handleAdminCreate("social_links", socialLinkSchema, request);
}
