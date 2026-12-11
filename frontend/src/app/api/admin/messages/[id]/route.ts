import { handleAdminDelete, handleAdminUpdate } from "@backend/admin/admin-crud";
import { messageUpdateSchema } from "@backend/validation/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminUpdate("contact_messages", id, messageUpdateSchema, request);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminDelete("contact_messages", id);
}
