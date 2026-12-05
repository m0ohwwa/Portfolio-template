import { handleAdminCreate, handleAdminList } from "@/lib/api/admin-crud";
import { skillSchema } from "@/lib/validations/admin";

export async function GET() {
  return handleAdminList("skills");
}

export async function POST(request: Request) {
  return handleAdminCreate("skills", skillSchema, request);
}
