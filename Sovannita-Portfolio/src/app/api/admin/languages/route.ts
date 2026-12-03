import { handleAdminCreate, handleAdminList } from "@/lib/api/admin-crud";
import { languageSchema } from "@/lib/validations/admin";

export async function GET() {
  return handleAdminList("languages");
}

export async function POST(request: Request) {
  return handleAdminCreate("languages", languageSchema, request);
}
