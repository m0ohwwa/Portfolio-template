import { handleAdminCreate, handleAdminList } from "@backend/admin/admin-crud";
import { educationSchema } from "@backend/validation/admin";

export async function GET() {
  return handleAdminList("education");
}

export async function POST(request: Request) {
  return handleAdminCreate("education", educationSchema, request);
}
