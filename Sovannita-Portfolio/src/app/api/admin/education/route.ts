import { handleAdminCreate, handleAdminList } from "@/lib/api/admin-crud";
import { educationSchema } from "@/lib/validations/admin";

export async function GET() {
  return handleAdminList("education");
}

export async function POST(request: Request) {
  return handleAdminCreate("education", educationSchema, request);
}
