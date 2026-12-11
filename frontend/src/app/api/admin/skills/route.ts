import { handleAdminCreate, handleAdminList } from "@backend/admin/admin-crud";
import { skillSchema } from "@backend/validation/admin";

export async function GET() {
  return handleAdminList("skills");
}

export async function POST(request: Request) {
  return handleAdminCreate("skills", skillSchema, request);
}
