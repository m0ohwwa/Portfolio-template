import { handleAdminDelete, handleAdminUpdate } from "@/lib/api/admin-crud";
import { experienceSchema } from "@/lib/validations/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminUpdate("experiences", id, experienceSchema, request);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminDelete("experiences", id);
}
