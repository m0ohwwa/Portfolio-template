import { handleAdminCreate, handleAdminList } from "@backend/admin/admin-crud";
import { languageSchema } from "@backend/validation/admin";

export async function GET() {
  return handleAdminList("languages");
}

export async function POST(request: Request) {
  return handleAdminCreate("languages", languageSchema, request);
}
