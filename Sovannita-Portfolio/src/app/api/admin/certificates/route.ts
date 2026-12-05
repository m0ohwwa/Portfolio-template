import { handleAdminCreate, handleAdminList } from "@/lib/api/admin-crud";
import { certificateSchema } from "@/lib/validations/admin";

export async function GET() {
  return handleAdminList("certificates");
}

export async function POST(request: Request) {
  return handleAdminCreate("certificates", certificateSchema, request);
}
