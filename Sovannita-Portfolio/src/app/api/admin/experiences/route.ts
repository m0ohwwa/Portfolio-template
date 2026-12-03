import { handleAdminCreate, handleAdminList } from "@/lib/api/admin-crud";
import { experienceSchema } from "@/lib/validations/admin";

export async function GET() {
  return handleAdminList("experiences");
}

export async function POST(request: Request) {
  return handleAdminCreate("experiences", experienceSchema, request);
}
