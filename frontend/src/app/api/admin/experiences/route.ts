import { handleAdminCreate, handleAdminList } from "@backend/admin/admin-crud";
import { experienceSchema } from "@backend/validation/admin";

export async function GET() {
  return handleAdminList("experiences");
}

export async function POST(request: Request) {
  return handleAdminCreate("experiences", experienceSchema, request);
}
