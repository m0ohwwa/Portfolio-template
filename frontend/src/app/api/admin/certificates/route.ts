import { handleAdminCreate, handleAdminList } from "@backend/admin/admin-crud";
import { certificateSchema } from "@backend/validation/admin";

export async function GET() {
  return handleAdminList("certificates");
}

export async function POST(request: Request) {
  return handleAdminCreate("certificates", certificateSchema, request);
}
