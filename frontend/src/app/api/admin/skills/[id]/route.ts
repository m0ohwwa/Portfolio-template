import { handleAdminDelete, handleAdminUpdate } from "@backend/admin/admin-crud";
import { skillSchema } from "@backend/validation/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminUpdate("skills", id, skillSchema, request);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminDelete("skills", id);
}
